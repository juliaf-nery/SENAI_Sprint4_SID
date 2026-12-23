namespace Habilia.Models;

public enum StatusTroca { SOLICITADA, ACEITA, RECUSADA, CANCELADA, CONCLUIDA }
public enum TipoTroca { COM_CREDITO, SEM_CREDITO }

public class Troca
{
    public long Id { get; set; }
    public long AtividadeId { get; set; }
    public string Titulo { get; set; } = "";
    public long AprendizId { get; set; }
    public long ProfessorId { get; set; }
    public int Horas { get; set; }
    public TipoTroca Tipo { get; set; } = TipoTroca.COM_CREDITO;
    public StatusTroca Status { get; set; } = StatusTroca.SOLICITADA;
    public DateTime? DataHora { get; set; }
    public bool ConfirmaAprendiz { get; set; }
    public bool ConfirmaProfessor { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}

public class Avaliacao
{
    public long Id { get; set; }
    public long TrocaId { get; set; }
    public long AvaliadorId { get; set; }
    public long AvaliadoId { get; set; }
    public int Nota { get; set; }
    public string? Comentario { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
    public bool Oculta { get; set; }
    public string? MotivoOcultacao { get; set; }

}
