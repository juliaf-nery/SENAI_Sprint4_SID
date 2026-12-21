using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Habilia.Data;
using Habilia.DTOs;
using Habilia.Exceptions;
using Habilia.Models;

namespace Habilia.Services;

public class AuthService(AppDbContext db, IConfiguration config, HabilidadesPerfilService habilidades)
{
    private readonly PasswordHasher<Usuario> _hasher = new();

    public async Task<object> CadastrarAsync(CadastroDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        if (await db.Usuarios.AnyAsync(u => u.Email == email))
            throw new ConflictException("Este e-mail já está cadastrado.");

        // Habilidades escolhidas são conferidas no catálogo antes de criar a conta
        var escolhas = await habilidades.ValidarCadastroAsync(dto.Ensina, dto.Aprende);

        var usuario = new Usuario { Nome = dto.Nome.Trim(), Email = email };
        usuario.SenhaHash = _hasher.HashPassword(usuario, dto.Senha);
        usuario.Movimentacoes.Add(new Movimentacao
        {
            Valor = 2, Descricao = "Bônus de boas-vindas", Promocional = true,
            ChaveUnica = Movimentacao.BonusBoasVindas
        });
        db.Usuarios.Add(usuario);

        // Conta, bônus e habilidades são gravados juntos: ou tudo, ou nada
        await using var tx = await db.Database.BeginTransactionAsync();
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateException)
        {
            db.ChangeTracker.Clear();
            if (await db.Usuarios.AnyAsync(u => u.Email == email))
                throw new ConflictException("Este e-mail já está cadastrado.");
            throw;
        }
        db.Habilidades.AddRange(escolhas.Select(e => new Habilidade
        {
            UsuarioId = usuario.Id, Nome = e.Item.Nome, CatalogoId = e.Item.Id, Tipo = e.Tipo
        }));
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return Sessao(usuario);
    }

    public async Task<object> LoginAsync(LoginDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        var u = await db.Usuarios.Include(x => x.Movimentacoes).SingleOrDefaultAsync(x => x.Email == email);
        if (u is null || _hasher.VerifyHashedPassword(u, u.SenhaHash, dto.Senha) == PasswordVerificationResult.Failed)
            throw new NaoAutorizadoException("E-mail ou senha incorretos.");
        if (u.Suspenso)
            throw new NaoAutorizadoException(string.IsNullOrWhiteSpace(u.MotivoSuspensao)
                ? "Sua conta está suspensa. Entre em contato com a administração."
                : $"Sua conta está suspensa. Motivo: {u.MotivoSuspensao}");
        return Sessao(u);
    }

    private object Sessao(Usuario u)
    {
        var chave = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Chave"]!));
        var token = new JwtSecurityToken("Habilia", "Habilia",
            [new Claim("sub", u.Id.ToString()), new Claim("role", u.Papel.ToString())],
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: new SigningCredentials(chave, SecurityAlgorithms.HmacSha256));
        return new { token = new JwtSecurityTokenHandler().WriteToken(token), usuario = UsuarioDto.De(u) };
    }
}
