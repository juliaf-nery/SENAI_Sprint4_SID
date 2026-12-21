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
        StatusCode(201, new { (await servico.SolicitarAsync(Eu, dto.AtividadeId)).Id });

    [HttpGet("trocas")]
    public async Task<IActionResult> Minhas() => Ok(await db.Trocas.AsNoTracking()
        .Where(t => t.AprendizId == Eu || t.ProfessorId == Eu).OrderByDescending(t => t.Id)
        .Select(t => new { t.Id, t.AtividadeId, t.Titulo, t.Horas, Status = t.Status.ToString(), t.DataHora, t.CriadoEm,
            Papel = t.AprendizId == Eu ? "APRENDIZ" : "PROFESSOR", t.ConfirmaAprendiz, t.ConfirmaProfessor,
            ComId = t.AprendizId == Eu ? t.ProfessorId : t.AprendizId,
            Com = db.Usuarios.Where(u => u.Id == (t.AprendizId == Eu ? t.ProfessorId : t.AprendizId)).Select(u => u.Nome).First(),
            ComTemFoto = db.Usuarios.Where(u => u.Id == (t.AprendizId == Eu ? t.ProfessorId : t.AprendizId)).Select(u => u.Foto != null).First(),
            Categoria = db.Atividades.Where(a => a.Id == t.AtividadeId).Select(a => a.Categoria).FirstOrDefault(),
            Modalidade = db.Atividades.Where(a => a.Id == t.AtividadeId).Select(a => a.Modalidade.ToString()).FirstOrDefault(),
            JaAvaliada = db.Avaliacoes.Any(av => av.TrocaId == t.Id && av.AvaliadorId == Eu),
            MinhaAvaliacao = db.Avaliacoes.Where(av => av.TrocaId == t.Id && av.AvaliadorId == Eu)
                .Select(av => new { av.Nota, av.Comentario, av.CriadoEm }).FirstOrDefault() }).ToListAsync());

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
        var lista = await q.OrderByDescending(a => a.Id).Take(20).Select(a => new { a.Nota, a.Comentario, a.CriadoEm }).ToListAsync();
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
