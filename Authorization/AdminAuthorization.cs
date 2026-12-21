using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Habilia.Data;
using Habilia.Models;

namespace Habilia.Authorization;

/// <summary>Nomes das políticas de autorização da aplicação.</summary>
public static class Politicas
{
    public const string Admin = "Admin";
}

public class AdminRequirement : IAuthorizationRequirement { }

/// <summary>
/// Libera a rota somente para administradores. O papel chega no token, mas aqui ele também é
/// conferido no banco: quem foi rebaixado ou removido perde o acesso imediatamente, sem esperar
/// o token expirar (8 h). A consulta só acontece em rotas administrativas.
/// </summary>
public class AdminHandler(AppDbContext db) : AuthorizationHandler<AdminRequirement>
{
    protected override async Task HandleRequirementAsync(AuthorizationHandlerContext contexto, AdminRequirement requisito)
    {
        if (!contexto.User.IsInRole(nameof(Papel.ADMIN)) ||
            !long.TryParse(contexto.User.Identity?.Name, out var id)) return;

        if (await db.Usuarios.AsNoTracking().AnyAsync(u => u.Id == id && u.Papel == Papel.ADMIN))
            contexto.Succeed(requisito);

        if (await db.Usuarios.AsNoTracking().AnyAsync(u => u.Id == id && u.Papel == Papel.ADMIN && !u.Suspenso))
            contexto.Succeed(requisito);
    }
}
