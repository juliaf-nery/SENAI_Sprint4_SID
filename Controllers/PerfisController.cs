using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Habilia.Data;
using Habilia.DTOs;
using Habilia.Exceptions;
using Habilia.Models;
using Habilia.Services;

namespace Habilia.Controllers;

public class UploadFotoDto
{
    public IFormFile Foto { get; set; } = null!;
}

public class UploadCapaPerfilDto
{
    public IFormFile Capa { get; set; } = null!;
}

[ApiController, Route("api"), Authorize]
public class PerfisController(AppDbContext db, HabilidadesPerfilService habilidadesPerfil) : ControllerBase
{
    private long Eu => long.Parse(User.Identity!.Name!);

    // Diretório público de usuários (Pessoas): busca e filtros no servidor, sem e-mail nem dados privados
    [HttpGet("perfis")]
    public async Task<IActionResult> Listar(
        [FromQuery] string? busca = null,
        [FromQuery] string? categoria = null,
        [FromQuery] string? tipo = null,
        [FromQuery] bool verificado = false)
    {
        var q = db.Usuarios.AsNoTracking()
            .Where(u => u.Id != Eu && u.Papel == Papel.USUARIO && !u.Suspenso);

        if (!string.IsNullOrWhiteSpace(busca))
        {
            var termo = busca.Trim();
            q = q.Where(u =>
                u.Nome.Contains(termo) ||
                (u.Descricao != null && u.Descricao.Contains(termo)) ||
                db.Habilidades.Any(h => h.UsuarioId == u.Id && h.Nome.Contains(termo)));
        }

        if (!string.IsNullOrWhiteSpace(categoria))
        {
            var cat = categoria.Trim();
            var tipoFiltro = tipo?.Trim().ToUpperInvariant();
            if (tipoFiltro == "ENSINA" || tipoFiltro == "OFERECIDA")
            {
                q = q.Where(u => db.Habilidades.Any(h => h.UsuarioId == u.Id && h.Tipo == TipoHabilidade.OFERECIDA &&
                    db.CatalogoHabilidades.Any(c => c.Id == h.CatalogoId &&
                        db.Categorias.Any(ct => ct.Id == c.CategoriaId && ct.Nome == cat))));
            }
            else if (tipoFiltro == "APRENDE" || tipoFiltro == "DESEJADA")
            {
                q = q.Where(u => db.Habilidades.Any(h => h.UsuarioId == u.Id && h.Tipo == TipoHabilidade.DESEJADA &&
                    db.CatalogoHabilidades.Any(c => c.Id == h.CatalogoId &&
                        db.Categorias.Any(ct => ct.Id == c.CategoriaId && ct.Nome == cat))));
            }
            else
            {
                q = q.Where(u => db.Habilidades.Any(h => h.UsuarioId == u.Id && h.Tipo == TipoHabilidade.OFERECIDA &&
                    db.CatalogoHabilidades.Any(c => c.Id == h.CatalogoId &&
                        db.Categorias.Any(ct => ct.Id == c.CategoriaId && ct.Nome == cat))));
            }
        }
        else if (!string.IsNullOrWhiteSpace(tipo))
        {
            var tipoFiltro = tipo.Trim().ToUpperInvariant();
            if (tipoFiltro == "ENSINA" || tipoFiltro == "OFERECIDA")
                q = q.Where(u => db.Habilidades.Any(h => h.UsuarioId == u.Id && h.Tipo == TipoHabilidade.OFERECIDA));
            else if (tipoFiltro == "APRENDE" || tipoFiltro == "DESEJADA")
                q = q.Where(u => db.Habilidades.Any(h => h.UsuarioId == u.Id && h.Tipo == TipoHabilidade.DESEJADA));
        }

        if (verificado)
        {
            q = q.Where(u => db.Qualificacoes.Any(ql => ql.UsuarioId == u.Id && ql.Status == StatusQualificacao.VERIFICADO));
        }

        var usuarios = await q.OrderBy(u => u.Nome)
            .Select(u => new
            {
                u.Id,
                u.Nome,
                u.Descricao,
                TemFoto = u.Foto != null && u.Foto.Length > 0,
                TemCapa = u.Capa != null && u.Capa.Length > 0
            })
            .ToListAsync();

        var ids = usuarios.Select(u => u.Id).ToList();

        var todasHabs = await db.Habilidades.AsNoTracking()
            .Where(h => ids.Contains(h.UsuarioId))
            .OrderBy(h => h.Id)
            .Select(h => new { h.UsuarioId, h.Id, h.Nome, h.Tipo, h.CatalogoId })
            .ToListAsync();

        var catIds = todasHabs.Where(h => h.CatalogoId.HasValue).Select(h => h.CatalogoId!.Value).Distinct().ToList();
        var catMap = await db.CatalogoHabilidades.AsNoTracking()
            .Where(c => catIds.Contains(c.Id))
            .Join(db.Categorias.AsNoTracking(), c => c.CategoriaId, ct => ct.Id, (c, ct) => new { c.Id, Categoria = ct.Nome })
            .ToDictionaryAsync(x => x.Id, x => x.Categoria);

        var todasQuals = await db.Qualificacoes.AsNoTracking()
            .Where(ql => ids.Contains(ql.UsuarioId) && ql.Status == StatusQualificacao.VERIFICADO)
            .Select(ql => new { ql.UsuarioId, ql.Id, ql.Titulo, ql.Instituicao, ql.Validade })
            .ToListAsync();

        var resultado = usuarios.Select(u => new
        {
            u.Id,
            u.Nome,
            u.Descricao,
            u.TemFoto,
            u.TemCapa,
            ensina = todasHabs.Where(h => h.UsuarioId == u.Id && h.Tipo == TipoHabilidade.OFERECIDA)
                .Select(h => new { h.Id, h.Nome, categoria = h.CatalogoId.HasValue && catMap.TryGetValue(h.CatalogoId.Value, out var c) ? c : null }).ToList(),
            aprende = todasHabs.Where(h => h.UsuarioId == u.Id && h.Tipo == TipoHabilidade.DESEJADA)
                .Select(h => new { h.Id, h.Nome, categoria = h.CatalogoId.HasValue && catMap.TryGetValue(h.CatalogoId.Value, out var c) ? c : null }).ToList(),
            qualificacoesVerificadas = todasQuals.Where(ql => ql.UsuarioId == u.Id)
                .Select(ql => new { ql.Id, ql.Titulo, ql.Instituicao, ql.Validade }).ToList()
        });

        return Ok(resultado);
    }

    // Perfil visível a outros usuários: sem e-mail nem dados pessoais
    [HttpGet("perfis/{id:long}")]
    public async Task<IActionResult> Ver(long id)
    {
        var u = await db.Usuarios.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id)
            ?? throw new NotFoundException("Perfil não encontrado.");
        var habilidades = await db.Habilidades.Where(h => h.UsuarioId == id)
            .OrderBy(h => h.Id)
            .Select(h => new { h.Id, h.Nome, h.Tipo }).ToListAsync();
        var qualificacoesVerificadas = await db.Qualificacoes.AsNoTracking()
            .Where(q => q.UsuarioId == id && q.Status == StatusQualificacao.VERIFICADO)
            .Select(q => new { q.Id, q.Titulo, q.Instituicao, q.Validade })
            .ToListAsync();
        return Ok(new { u.Id, u.Nome, u.Descricao, TemFoto = u.Foto != null && u.Foto.Length > 0, TemCapa = u.Capa != null && u.Capa.Length > 0, habilidades, qualificacoesVerificadas });
    }

    [HttpPut("perfil")]
    public async Task<IActionResult> Editar(PerfilDto dto)
    {
        var u = await db.Usuarios.FindAsync(Eu) ?? throw new NotFoundException("Perfil não encontrado.");
        u.Nome = dto.Nome.Trim();
        u.Descricao = dto.Descricao?.Trim();
        await db.SaveChangesAsync();
        return NoContent();
    }

    // Habilidades do próprio usuário, com o id do catálogo (usado pela tela de edição do perfil)
    [HttpGet("perfil/habilidades")]
    public async Task<IActionResult> MinhasHabilidades() => Ok(await habilidadesPerfil.ListarAsync(Eu));

    // Substitui "quero ensinar" e "quero aprender" de uma vez; as duas listas são independentes
    [HttpPut("perfil/habilidades")]
    public async Task<IActionResult> SalvarHabilidades(HabilidadesPerfilDto dto)
    {
        await habilidadesPerfil.SubstituirAsync(Eu, dto.Ensina, dto.Aprende);
        return NoContent();
    }

    [HttpPost("habilidades")]
    public async Task<IActionResult> Adicionar(HabilidadeDto dto)
    {
        var nome = dto.Nome.Trim();
        // Só habilidades do catálogo oficial; o nome gravado é o do catálogo
        var item = await db.CatalogoHabilidades.AsNoTracking().SingleOrDefaultAsync(c => c.Nome == nome && c.Ativa)
            ?? throw new BusinessException("Escolha uma habilidade do catálogo.");
        if (await db.Habilidades.AnyAsync(h => h.UsuarioId == Eu && h.CatalogoId == item.Id && h.Tipo == dto.Tipo))
            throw new ConflictException("Habilidade já cadastrada.");
        var h = new Habilidade { UsuarioId = Eu, Nome = item.Nome, CatalogoId = item.Id, Tipo = dto.Tipo };
        db.Habilidades.Add(h);
        await db.SaveChangesAsync();
        return StatusCode(201, new { h.Id });
    }

    [HttpDelete("habilidades/{id:long}")]
    public async Task<IActionResult> Remover(long id)
    {
        var apagadas = await db.Habilidades.Where(h => h.Id == id && h.UsuarioId == Eu).ExecuteDeleteAsync();
        return apagadas == 0 ? NotFound() : NoContent();
    }

    // Foto de perfil pública (acessível por usuários autenticados)
    [HttpGet("perfis/{id:long}/foto"), AllowAnonymous]
    public async Task<IActionResult> Foto(long id)
    {
        var u = await db.Usuarios.AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new { x.Foto, x.FotoTipo })
            .SingleOrDefaultAsync();
        if (u?.Foto is not { Length: > 0 } bytes) return NotFound();
        return File(bytes, u.FotoTipo ?? "image/png");
    }

    // Atualiza a foto de perfil do próprio usuário (PNG, JPG ou WebP, até 1 MB)
    [HttpPut("perfil/foto")]
    public async Task<IActionResult> SalvarFoto([FromForm] UploadFotoDto dto)
    {
        var foto = dto.Foto;
        if (foto is null || foto.Length is 0 or > 1_000_000)
            throw new BusinessException("Use uma imagem de até 1 MB.");
        using var ms = new MemoryStream();
        await foto.CopyToAsync(ms);
        var bytes = ms.ToArray();
        var tipo = bytes switch
        {
            [0x89, 0x50, 0x4E, 0x47, ..] => "image/png",
            [0xFF, 0xD8, 0xFF, ..] => "image/jpeg",
            [0x52, 0x49, 0x46, 0x46, _, _, _, _, 0x57, 0x45, 0x42, 0x50, ..] => "image/webp",
            _ => throw new BusinessException("Envie uma imagem PNG, JPG ou WebP válida.")
        };
        var u = await db.Usuarios.FindAsync(Eu) ?? throw new NotFoundException("Perfil não encontrado.");
        u.Foto = bytes;
        u.FotoTipo = tipo;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("perfil/foto")]
    public async Task<IActionResult> RemoverFoto()
    {
        var u = await db.Usuarios.FindAsync(Eu) ?? throw new NotFoundException("Perfil não encontrado.");
        u.Foto = null;
        u.FotoTipo = null;
        await db.SaveChangesAsync();
        return NoContent();
    }

    // Atualiza tema e preferências de notificação do próprio usuário
    [HttpPut("perfil/preferencias")]
    public async Task<IActionResult> SalvarPreferencias(PreferenciasDto dto)
    {
        var tema = (dto.Tema ?? "").Trim().ToLowerInvariant();
        if (tema is not ("" or "light" or "dark"))
            throw new BusinessException("Tema inválido. Use '', 'light' ou 'dark'.");
        var u = await db.Usuarios.FindAsync(Eu) ?? throw new NotFoundException("Perfil não encontrado.");
        u.Tema = tema;
        u.NotifEmail = dto.NotifEmail;
        u.NotifLembrete = dto.NotifLembrete;
        await db.SaveChangesAsync();
        return NoContent();
    }

    // Imagem de capa do perfil (acessível por usuários autenticados)
    [HttpGet("perfis/{id:long}/capa")]
    public async Task<IActionResult> Capa(long id)
    {
        var u = await db.Usuarios.AsNoTracking()
            .Where(x => x.Id == id)
            .Select(x => new { x.Capa, x.CapaTipo })
            .SingleOrDefaultAsync();
        if (u?.Capa is not { Length: > 0 } bytes) return NotFound();
        return File(bytes, u.CapaTipo ?? "image/jpeg");
    }

    // Atualiza a imagem de capa do próprio usuário (PNG, JPG ou WebP, até 2 MB)
    [HttpPut("perfil/capa")]
    public async Task<IActionResult> SalvarCapa([FromForm] UploadCapaPerfilDto dto)
    {
        var capa = dto.Capa;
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
        var u = await db.Usuarios.FindAsync(Eu) ?? throw new NotFoundException("Perfil não encontrado.");
        u.Capa = bytes;
        u.CapaTipo = tipo;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("perfil/capa")]
    public async Task<IActionResult> RemoverCapa()
    {
        var u = await db.Usuarios.FindAsync(Eu) ?? throw new NotFoundException("Perfil não encontrado.");
        u.Capa = null;
        u.CapaTipo = null;
        await db.SaveChangesAsync();
        return NoContent();
    }
}