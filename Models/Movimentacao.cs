namespace Habilia.Models;

public class Movimentacao
{
    public const string BonusBoasVindas = "BONUS_BOAS_VINDAS";

    public long Id { get; set; }
    public long UsuarioId { get; set; }
    public int Valor { get; set; }
    public string Descricao { get; set; } = "";
    public bool Promocional { get; set; }
    // Impede repetir uma movimentação única (o MySQL aceita vários valores nulos)
    public string? ChaveUnica { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
