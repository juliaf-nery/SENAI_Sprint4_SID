namespace Habilia.Models;

public enum StatusQualificacao { DECLARADO, PENDENTE, VERIFICADO, REJEITADO }

public class Qualificacao
{
    public long Id { get; set; }
    public long UsuarioId { get; set; }
    public string Titulo { get; set; } = "";
    public string Instituicao { get; set; } = "";
    public DateOnly? Validade { get; set; }
    public StatusQualificacao Status { get; set; }
    public string? Motivo { get; set; }
    public byte[]? Arquivo { get; set; }
    public string? TipoArquivo { get; set; }
    // Registradas a partir do painel administrativo; qualificações antigas ficam sem data
    public DateTime? EnviadoEm { get; set; }
    public DateTime? AnalisadoEm { get; set; }
    public long? AnalisadoPorAdminId { get; set; }
}
