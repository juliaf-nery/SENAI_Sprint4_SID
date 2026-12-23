using System.ComponentModel.DataAnnotations;

namespace Habilia.DTOs;

public record SolicitacaoDto([Range(1, long.MaxValue)] long AtividadeId, bool SemCredito = false, string? Tipo = null);
public record AceiteDto(DateTime DataHora);
public record AvaliacaoDto([Range(1, 5)] int Nota, [StringLength(300)] string? Comentario);
