using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Habilia.Data;
using Habilia.DTOs;
using Habilia.Models;
using Habilia.Services;

namespace Habilia.Controllers;

[ApiController, Route("api"), Authorize]
public class TrocasController(TrocaService servico, AppDbContext db) : ControllerBase
{
    private long Eu => long.Parse(User.Identity!.Name!);

    [HttpPost("trocas")]
    public async Task<IActionResult> Solicitar(SolicitacaoDto dto) =>
        StatusCode(201, new { (await servico.SolicitarAsync(Eu, dto.AtividadeId, dto.SemCredito || string.Equals(dto.Tipo, "DIRETA", StringComparison.OrdinalIgnoreCase))).Id });

    private static string NormSkill(string? s)
    {
        if (string.IsNullOrWhiteSpace(s)) return "";
        var norm = s.Trim().Normalize(System.Text.NormalizationForm.FormD);
        var sb = new System.Text.StringBuilder(norm.Length);
        foreach (var ch in norm)
            if (System.Globalization.CharUnicodeInfo.GetUnicodeCategory(ch) != System.Globalization.UnicodeCategory.NonSpacingMark)
                sb.Append(ch);
        return sb.ToString().Normalize(System.Text.NormalizationForm.FormC).ToLowerInvariant();
    }

    [HttpGet("trocas")]
    public async Task<IActionResult> Minhas()
    {
        var lista = await db.Trocas.AsNoTracking()
            .Where(t => t.AprendizId == Eu || t.ProfessorId == Eu).OrderByDescending(t => t.Id)
            .Select(t => new { t.Id, t.AtividadeId, t.Titulo, t.Horas, t.AprendizId, t.ProfessorId,
                Tipo = t.Tipo.ToString(), Status = t.Status.ToString(), t.DataHora, t.CriadoEm,
                Papel = t.AprendizId == Eu ? "APRENDIZ" : "PROFESSOR", t.ConfirmaAprendiz, t.ConfirmaProfessor,
                ComId = t.AprendizId == Eu ? t.ProfessorId : t.AprendizId,
                Com = db.Usuarios.Where(u => u.Id == (t.AprendizId == Eu ? t.ProfessorId : t.AprendizId)).Select(u => u.Nome).First(),
                ComTemFoto = db.Usuarios.Where(u => u.Id == (t.AprendizId == Eu ? t.ProfessorId : t.AprendizId)).Select(u => u.Foto != null).First(),
                Categoria = db.Atividades.Where(a => a.Id == t.AtividadeId).Select(a => a.Categoria).FirstOrDefault(),
                Modalidade = db.Atividades.Where(a => a.Id == t.AtividadeId).Select(a => a.Modalidade.ToString()).FirstOrDefault(),
                JaAvaliada = db.Avaliacoes.Any(av => av.TrocaId == t.Id && av.AvaliadorId == Eu),
                MinhaAvaliacao = db.Avaliacoes.Where(av => av.TrocaId == t.Id && av.AvaliadorId == Eu)
                    .Select(av => new { av.Nota, av.Comentario, av.CriadoEm }).FirstOrDefault() }).ToListAsync();

        var userIds = lista.SelectMany(x => new[] { x.AprendizId, x.ProfessorId }).Distinct().ToList();
        var habs = await db.Habilidades.AsNoTracking()
            .Where(h => userIds.Contains(h.UsuarioId))
            .Select(h => new { h.UsuarioId, h.CatalogoId, h.Nome, h.Tipo })
            .ToListAsync();

        var habsPorUsuario = habs.GroupBy(h => h.UsuarioId).ToDictionary(g => g.Key, g => g.ToList());

        bool MatchSkill(long? catA, string? nomeA, long? catB, string? nomeB) =>
            (catA != null && catB != null && catA == catB) ||
            (!string.IsNullOrWhiteSpace(nomeA) && NormSkill(nomeA) == NormSkill(nomeB));

        var resultado = lista.Select(t =>
        {
            var habAprendiz = habsPorUsuario.GetValueOrDefault(t.AprendizId) ?? [];
            var habProfessor = habsPorUsuario.GetValueOrDefault(t.ProfessorId) ?? [];

            var apEnsina = habAprendiz.Where(h => h.Tipo == TipoHabilidade.OFERECIDA).ToList();
            var apAprende = habAprendiz.Where(h => h.Tipo == TipoHabilidade.DESEJADA).ToList();
            var prEnsina = habProfessor.Where(h => h.Tipo == TipoHabilidade.OFERECIDA).ToList();
            var prAprende = habProfessor.Where(h => h.Tipo == TipoHabilidade.DESEJADA).ToList();

            var aprendizOferece = apEnsina
                .Where(ae => prAprende.Any(pa => MatchSkill(ae.CatalogoId, ae.Nome, pa.CatalogoId, pa.Nome)))
                .Select(ae => ae.Nome).Distinct().ToList();

            var professorOferece = prEnsina
                .Where(pe => apAprende.Any(aa => MatchSkill(pe.CatalogoId, pe.Nome, aa.CatalogoId, aa.Nome)))
                .Select(pe => pe.Nome).Distinct().ToList();

            return new
            {
                t.Id, t.AtividadeId, t.Titulo, t.Horas, t.Tipo, t.Status, t.DataHora, t.CriadoEm,
                t.Papel, t.ConfirmaAprendiz, t.ConfirmaProfessor,
                t.ComId, t.Com, t.ComTemFoto, t.Categoria, t.Modalidade,
                t.JaAvaliada, t.MinhaAvaliacao,
                AprendizOferece = aprendizOferece,
                ProfessorOferece = professorOferece
            };
        });

        return Ok(resultado);
    }

    [HttpPut("trocas/{id:long}/aceitar")]
    public async Task<IActionResult> Aceitar(long id, AceiteDto dto) { await servico.AceitarAsync(id, Eu, dto.DataHora.ToUniversalTime()); return NoContent(); }

    [HttpPut("trocas/{id:long}/recusar")]
    public async Task<IActionResult> Recusar(long id) { await servico.RecusarAsync(id, Eu); return NoContent(); }

    [HttpPut("trocas/{id:long}/cancelar")]
    public async Task<IActionResult> Cancelar(long id) { await servico.CancelarAsync(id, Eu); return NoContent(); }

    [HttpPut("trocas/{id:long}/concluir")]
    public async Task<IActionResult> Concluir(long id) { await servico.ConcluirAsync(id, Eu); return NoContent(); }

    [HttpPost("trocas/{id:long}/avaliacao")]
    public async Task<IActionResult> Avaliar(long id, AvaliacaoDto dto) { await servico.AvaliarAsync(id, Eu, dto.Nota, dto.Comentario); return StatusCode(201); }

    [HttpGet("perfis/{id:long}/avaliacoes")]
    public async Task<IActionResult> Reputacao(long id)
    {
        var q = db.Avaliacoes.AsNoTracking().Where(a => a.AvaliadoId == id);
        var total = await q.CountAsync();
        var media = total == 0 ? 0 : Math.Round(await q.AverageAsync(a => (double)a.Nota), 1);
        var listaRaw = await q.OrderByDescending(a => a.Id).Take(20).ToListAsync();
        var ids = listaRaw.Select(a => a.AvaliadorId).Distinct().ToList();
        var nomes = await db.Usuarios.AsNoTracking()
            .Where(u => ids.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.Nome);
        var lista = listaRaw.Select(a => new {
            nota = a.Nota,
            comentario = a.Comentario,
            criadoEm = a.CriadoEm,
            avaliadorId = a.AvaliadorId,
            avaliadorNome = nomes.TryGetValue(a.AvaliadorId, out var n) && !string.IsNullOrWhiteSpace(n) ? n : "Usuário"
        }).ToList();
        return Ok(new { media, total, avaliacoes = lista });
    }

    [HttpGet("carteira")]
    public async Task<IActionResult> Carteira()
    {
        var movs = await db.Movimentacoes.AsNoTracking().Where(m => m.UsuarioId == Eu).OrderByDescending(m => m.Id)
            .Select(m => new { m.Id, m.Valor, m.Descricao, m.Promocional, m.CriadoEm }).ToListAsync();
        var abertas = db.Trocas.Where(t => t.Status == StatusTroca.SOLICITADA || t.Status == StatusTroca.ACEITA);
        return Ok(new
        {
            saldo = movs.Sum(m => m.Valor),
            pendenteParaUsar = await abertas.Where(t => t.AprendizId == Eu).SumAsync(t => (int?)t.Horas) ?? 0,
            pendenteParaReceber = await abertas.Where(t => t.ProfessorId == Eu).SumAsync(t => (int?)t.Horas) ?? 0,
            movimentacoes = movs
        });
    }
}
