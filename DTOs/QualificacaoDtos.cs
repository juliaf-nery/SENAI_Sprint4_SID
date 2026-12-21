using System.ComponentModel.DataAnnotations;

namespace Habilia.DTOs;

public class QualificacaoDto
{
    [Required, StringLength(100)] public string Titulo { get; set; } = "";
    [Required, StringLength(100)] public string Instituicao { get; set; } = "";
    public string? Validade { get; set; }
    public IFormFile? Certificado { get; set; }
}

public record AnaliseDto(bool Aprovar, [StringLength(200)] string? Motivo);

public record QualificacaoResposta(long Id, long UsuarioId, string Titulo, string Instituicao,
    DateOnly? Validade, string Situacao, string? Motivo, bool TemArquivo, string? UsuarioNome = null,
    DateTime? EnviadoEm = null, DateTime? AnalisadoEm = null, string? AnalisadoPorAdminNome = null,
    string? TipoArquivo = null);
