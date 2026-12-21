
using Habilia.Authorization;
using Habilia.Data;
using Habilia.DTOs;
using Habilia.Exceptions;
using Habilia.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Habilia.Controllers;

[ApiController]
[Route("api/usuarios")]
[Authorize]

public class UsuariosController(AppDbContext db) : ControllerBase
{
    private readonly AppDbContext _db = db;

    // Dados do próprio usuário logado
    [HttpGet("me")]
    public async Task<IActionResult> Eu()
    {
        if (!long.TryParse(User.Identity?.Name, out var id)) return Unauthorized();
        var usuario = await _db.Usuarios.AsNoTracking().Include(u => u.Movimentacoes)
            .SingleOrDefaultAsync(u => u.Id == id);
        return usuario is null ? Unauthorized() : Ok(UsuarioDto.De(usuario));
    }

    // Somente administradores
    [HttpGet]
    [Authorize(Policy = Politicas.Admin)]
    public async Task<IActionResult> Listar() =>
        Ok(await _db.Usuarios.AsNoTracking()
            .Select(u => new { u.Id, u.Nome, u.Email, Papel = u.Papel.ToString(), u.CriadoEm })
            .ToListAsync());

    [HttpDelete("me")]
    public async Task<IActionResult> ExcluirConta()
    {
        if (!long.TryParse(User.Identity?.Name, out var id)) return Unauthorized();

        var usuario = await _db.Usuarios.FindAsync(id)
            ?? throw new NotFoundException("Usuário não encontrado.");

        usuario.Nome = "Usuário removido";
        usuario.Email = $"removido-{usuario.Id}@anon.local";
        usuario.SenhaHash = "CONTA_EXCLUIDA";
        usuario.Descricao = null;
        usuario.Foto = null; // ou FotoTipo = null, conforme seu modelo
        usuario.Capa = null; // ou CapaTipo = null
        usuario.Suspenso = true;
        usuario.MotivoSuspensao = "Conta excluída a pedido do titular (LGPD).";
        usuario.SuspensoEm = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return NoContent();
    }


}
