using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Habilia.Data;
using Habilia.DTOs;
using Habilia.Exceptions;
using Habilia.Models;

namespace Habilia.Controllers;

public class UploadCapaDto
{
    public IFormFile Capa { get; set; } = null!;
}

[ApiController, Route("api/atividades"), Authorize]
public class AtividadesController(AppDbContext db) : ControllerBase
{
    private long Eu => long.Parse(User.Identity!.Name!);

    // Catálogo: pesquisa por texto e filtro por categoria
    [HttpGet, AllowAnonymous]
    public async Task<IActionResult> Listar(string? busca, string? categoria)
    {
        var q = db.Atividades.AsNoTracking().Where(a => a.Ativa);
        if (!string.IsNullOrWhiteSpace(busca))
            q = q.Where(a => a.Titulo.Contains(busca) || a.Descricao.Contains(busca) || a.Categoria.Contains(busca)
                || db.Usuarios.Any(u => u.Id == a.UsuarioId && u.Nome.Contains(busca)));
        if (!string.IsNullOrWhiteSpace(categoria))
            q = q.Where(a => a.Categoria == categoria);

        var eu = long.TryParse(User.Identity?.Name, out var x) ? x : 0;
        q = q.Where(a => a.Visibilidade != "PRIVADA" || a.UsuarioId == eu);

        return Ok(await q.OrderByDescending(a => a.Id).Take(100).Select(a => new
        {
            a.Id,
            a.UsuarioId,
            a.Titulo,
            a.Descricao,
            a.Categoria,
            a.Modalidade,
            a.DuracaoHoras,
            Minha = a.UsuarioId == eu,
            TemCapa = a.Capa != null && a.Capa.Length > 0,
            a.Atividade1,
            a.Atividade2,
            a.Atividade3,
            a.Visibilidade,
            // Contato não é exposto na listagem pública
            Professor = db.Usuarios.Where(u => u.Id == a.UsuarioId).Select(u => u.Nome).First(),
            ProfessorQualificacoesVerificadas = db.Qualificacoes.Count(ql => ql.UsuarioId == a.UsuarioId && ql.Status == StatusQualificacao.VERIFICADO)
        }).ToListAsync());
    }

    [HttpGet("{id:long}"), AllowAnonymous]
    public async Task<IActionResult> Detalhar(long id)
    {
        var eu = long.TryParse(User.Identity?.Name, out var x) ? x : 0;

        var a = await db.Atividades.AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == id && x.Ativa)
            ?? throw new NotFoundException("Atividade não encontrada.");

        if (a.Visibilidade == "PRIVADA" && a.UsuarioId != eu)
            throw new NotFoundException("Atividade não encontrada.");

        var podeVerContato = eu > 0 && (
            a.UsuarioId == eu ||
            await db.Trocas.AnyAsync(t =>
                t.AtividadeId == a.Id &&
                (t.AprendizId == eu || t.ProfessorId == eu) &&
                (t.Status == StatusTroca.SOLICITADA || t.Status == StatusTroca.ACEITA || t.Status == StatusTroca.CONCLUIDA)));

        return Ok(new
        {
            a.Id,
            a.UsuarioId,
            a.Titulo,
            a.Descricao,
            a.Categoria,
            a.Modalidade,
            a.DuracaoHoras,
            Minha = a.UsuarioId == eu,
            TemCapa = a.Capa != null && a.Capa.Length > 0,
            Contato = podeVerContato ? a.Contato : null,
            a.Atividade1,
            a.Atividade2,
            a.Atividade3,
            a.Visibilidade
        });
    }

    [HttpPost]
    public async Task<IActionResult> Publicar(AtividadeDto dto)
    {
        await ValidarClassificacaoHabilidadeAsync(dto);
        var a = new Atividade { UsuarioId = Eu };
        Preencher(a, dto);
        db.Atividades.Add(a);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Detalhar), new { id = a.Id }, a);
    }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Editar(long id, AtividadeDto dto)
    {
        await ValidarClassificacaoHabilidadeAsync(dto);
        Preencher(await Minha(id), dto);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task ValidarClassificacaoHabilidadeAsync(AtividadeDto dto)
    {
        var tituloNorm = dto.Titulo.Trim();
        var hab = await db.CatalogoHabilidades.AsNoTracking()
            .FirstOrDefaultAsync(h => h.Ativa && (h.Nome == tituloNorm || tituloNorm.Contains(h.Nome)));
        if (hab is null) return;

        if (hab.Classificacao == ClassificacaoVerificacao.OBRIGATORIA)
            throw new BusinessException("Esta atividade exige qualificação ou habilitação específica. Como a verificação documental ainda não está disponível nesta versão, a publicação está temporariamente bloqueada.");
        if (hab.Classificacao == ClassificacaoVerificacao.NAO_PERMITIDA)
            throw new BusinessException("Esta habilidade não é permitida para oferta na plataforma.");
    }

    // Exclusão lógica: preserva o histórico para trocas futuras
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Excluir(long id)
    {
        (await Minha(id)).Ativa = false;
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<Atividade> Minha(long id) =>
        await db.Atividades.SingleOrDefaultAsync(a => a.Id == id && a.UsuarioId == Eu && a.Ativa)
        ?? throw new NotFoundException("Atividade não encontrada.");

    // Capa da atividade (pública para usuários autenticados ou visitantes)
    [HttpGet("{id:long}/capa"), AllowAnonymous]
    public async Task<IActionResult> Capa(long id)
    {
        var a = await db.Atividades.AsNoTracking()
            .Where(x => x.Id == id && x.Ativa)
            .Select(x => new { x.Capa, x.CapaTipo })
            .SingleOrDefaultAsync();
        if (a?.Capa is not { Length: > 0 } bytes) return NotFound();
        return File(bytes, a.CapaTipo ?? "image/jpeg");
    }

    // Atualiza a capa da atividade (apenas o criador pode alterar; PNG, JPG ou WebP até 2 MB)
    [HttpPut("{id:long}/capa")]
    public async Task<IActionResult> SalvarCapa(long id, [FromForm] UploadCapaDto dto)
    {
        var capa = dto.Capa;
        var a = await Minha(id);
        if (capa is null || capa.Length is 0 or > 2_000_000)
            throw new BusinessException("Use uma imagem de capa de até 2 MB.");
        using var ms = new MemoryStream();
        await capa.CopyToAsync(ms);
        var bytes = ms.ToArray();
        var tipo = bytes switch
        {
            [0x89, 0x50, 0x4E, 0x47, ..] => "image/png",
            [0xFF, 0xD8, 0xFF, ..] => "image/jpeg",
            [0x52, 0x49, 0x46, 0x46, _, _, _, _, 0x57, 0x45, 0x42, 0x50, ..] => "image/webp",
            _ => throw new BusinessException("Envie uma imagem PNG, JPG ou WebP válida.")
        };
        a.Capa = bytes;
        a.CapaTipo = tipo;
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static void Preencher(Atividade a, AtividadeDto d)
    {
        a.Titulo = d.Titulo.Trim();
        a.Descricao = d.Descricao.Trim();
        a.Categoria = d.Categoria.Trim();
        a.Modalidade = d.Modalidade;
        a.DuracaoHoras = d.DuracaoHoras;
        a.Contato = string.IsNullOrWhiteSpace(d.Contato) ? null : d.Contato.Trim();
        a.Atividade1 = string.IsNullOrWhiteSpace(d.Atividade1) ? null : d.Atividade1.Trim();
        a.Atividade2 = string.IsNullOrWhiteSpace(d.Atividade2) ? null : d.Atividade2.Trim();
        a.Atividade3 = string.IsNullOrWhiteSpace(d.Atividade3) ? null : d.Atividade3.Trim();
        a.Visibilidade = string.Equals(d.Visibilidade?.Trim(), "PRIVADA", StringComparison.OrdinalIgnoreCase)
            ? "PRIVADA"
            : "PUBLICA";
    }
}
