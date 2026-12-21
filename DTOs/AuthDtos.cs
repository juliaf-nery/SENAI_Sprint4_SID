using System.ComponentModel.DataAnnotations;

using Habilia.Models;

namespace Habilia.DTOs;

public class CadastroDto
{
    [Required, StringLength(100)]
    public string Nome { get; set; } = "";

    [Required, EmailAddress, StringLength(254)]
    public string Email { get; set; } = "";

    [Required, StringLength(100, MinimumLength = 6)]
    public string Senha { get; set; } = "";

    // Ids do catálogo (GET /api/categorias). A validação (mínimo de uma em cada lista) é feita em HabilidadesPerfilService.
    public List<long> Ensina { get; set; } = new();
    public List<long> Aprende { get; set; } = new();
}

public class LoginDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = "";

    [Required]
    public string Senha { get; set; } = "";
}

// Respostas: nunca incluem a senha nem o hash
public record MovimentacaoDto(int Valor, string Descricao, bool Promocional, DateTime CriadoEm);

public record PreferenciasDto([StringLength(20)] string? Tema, bool NotifEmail, bool NotifLembrete);

public record UsuarioDto(
    long Id, string Nome, string Email, string Papel, int Saldo, List<MovimentacaoDto> Movimentacoes,
    bool TemFoto = false, string Tema = "", bool NotifEmail = true, bool NotifLembrete = true, bool TemCapa = false,
    string? Descricao = null)
{
    public static UsuarioDto De(Usuario u) => new(
        u.Id, u.Nome, u.Email, u.Papel.ToString(),
        u.Movimentacoes.Sum(m => m.Valor),
        u.Movimentacoes.OrderBy(m => m.Id)
            .Select(m => new MovimentacaoDto(m.Valor, m.Descricao, m.Promocional,
                DateTime.SpecifyKind(m.CriadoEm, DateTimeKind.Utc)))
            .ToList(),
        u.Foto is { Length: > 0 },
        u.Tema,
        u.NotifEmail,
        u.NotifLembrete,
        u.Capa is { Length: > 0 },
        u.Descricao);
}
