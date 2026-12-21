namespace Habilia.Models;

public enum Papel { USUARIO, ADMIN }

public class Usuario
{
    public long Id { get; set; }
    public string Nome { get; set; } = "";
    public string? Descricao { get; set; }
    public string Email { get; set; } = "";
    public string SenhaHash { get; set; } = "";
    public Papel Papel { get; set; } = Papel.USUARIO;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
    public bool Suspenso { get; set; } = false;
    public string? MotivoSuspensao { get; set; }
    public DateTime? SuspensoEm { get; set; }
    public long? SuspensoPorAdminId { get; set; }
    // Foto de perfil e preferências do usuário persistidas no servidor
    public byte[]? Foto { get; set; }
    public string? FotoTipo { get; set; }
    public byte[]? Capa { get; set; }
    public string? CapaTipo { get; set; }
    public string Tema { get; set; } = "";
    public bool NotifEmail { get; set; } = true;
    public bool NotifLembrete { get; set; } = true;
    public List<Movimentacao> Movimentacoes { get; set; } = new();
}
