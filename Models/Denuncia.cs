namespace Habilia.Models;

public enum StatusDenuncia { ABERTA, EM_ANALISE, PROCEDENTE, IMPROCEDENTE }

public class Denuncia
{
    public long Id { get; set; }
    public long DenuncianteId { get; set; }
    public long? AvaliacaoId { get; set; }
    public long? UsuarioDenunciadoId { get; set; }
    public string Motivo { get; set; } = "";
    public string? Descricao { get; set; }
    public StatusDenuncia Status { get; set; } = StatusDenuncia.ABERTA;
    public string? ResolucaoAdmin { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
