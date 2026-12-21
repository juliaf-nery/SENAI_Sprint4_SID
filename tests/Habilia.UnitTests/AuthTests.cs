using Habilia.Models;
using Microsoft.AspNetCore.Identity;
using Xunit;

namespace Habilia.UnitTests;

public class AuthTests
{
    [Fact]
    public void Senha_DeveSerArmazenadaComHash_ENaoEmTextoPlano()
    {
        var hasher = new PasswordHasher<Usuario>();
        var usuario = new Usuario { Nome = "Teste", Email = "teste@habilia.local" };
        var senhaOriginal = "SenhaForte@2026";

        usuario.SenhaHash = hasher.HashPassword(usuario, senhaOriginal);

        Assert.NotEqual(senhaOriginal, usuario.SenhaHash);
        Assert.Equal(PasswordVerificationResult.Success,
            hasher.VerifyHashedPassword(usuario, usuario.SenhaHash, senhaOriginal));
        Assert.Equal(PasswordVerificationResult.Failed,
            hasher.VerifyHashedPassword(usuario, usuario.SenhaHash, "SenhaErrada"));
    }
}
