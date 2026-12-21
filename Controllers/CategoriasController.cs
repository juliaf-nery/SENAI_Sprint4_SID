using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Habilia.Data;
using Habilia.Exceptions;

namespace Habilia.Controllers;

// Público: a lista é necessária já na tela de cadastro, antes do login.
[ApiController, Route("api/categorias"), AllowAnonymous]
public class CategoriasController(AppDbContext db) : ControllerBase
{
    // Categorias com suas habilidades; "busca" filtra pelo nome da habilidade
    [HttpGet]
    public async Task<IActionResult> Listar(string? busca)
    {
        var b = busca?.Trim() ?? "";
        return Ok(await db.Categorias.AsNoTracking()
            .Where(c => c.Habilidades.Any(h => h.Ativa && h.Nome.Contains(b)))
            .OrderBy(c => c.Ordem)
            .Select(c => new
            {
                c.Id, c.Nome,
                Habilidades = c.Habilidades.Where(h => h.Ativa && h.Nome.Contains(b))
                    .OrderBy(h => h.Nome).Select(h => new
                    {
                        h.Id,
                        h.Nome,
                        Classificacao = h.Classificacao.ToString(),
                        h.DocumentosAceitos,
                        h.ValidadeMeses,
                        Info = Habilia.Services.ClassificacaoHabilidadeHelper.Descrever(h.Classificacao)
                    }).ToList()
            }).ToListAsync());
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> Detalhar(long id) =>
        Ok(await db.Categorias.AsNoTracking().Where(c => c.Id == id)
            .Select(c => new
            {
                c.Id, c.Nome,
                Habilidades = c.Habilidades.Where(h => h.Ativa).OrderBy(h => h.Nome).Select(h => new
                {
                    h.Id,
                    h.Nome,
                    Classificacao = h.Classificacao.ToString(),
                    h.DocumentosAceitos,
                    h.ValidadeMeses,
                    Info = Habilia.Services.ClassificacaoHabilidadeHelper.Descrever(h.Classificacao)
                }).ToList()
            }).SingleOrDefaultAsync() ?? throw new NotFoundException("Categoria não encontrada."));
}
