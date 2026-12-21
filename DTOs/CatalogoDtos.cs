using System.ComponentModel.DataAnnotations;
using Habilia.Models;

namespace Habilia.DTOs;

public record PerfilDto([Required, StringLength(100)] string Nome, [StringLength(500)] string? Descricao);
public record HabilidadeDto([Required, StringLength(60)] string Nome, [EnumDataType(typeof(TipoHabilidade))] TipoHabilidade Tipo);
public record HabilidadesPerfilDto(List<long>? Ensina, List<long>? Aprende);
public record AtividadeDto(
    [Required, StringLength(100)] string Titulo,
    [Required, StringLength(1000)] string Descricao,
    [Required, StringLength(60)] string Categoria,
    [EnumDataType(typeof(Modalidade))] Modalidade Modalidade,
    [Range(1, 8)] int DuracaoHoras,
    [StringLength(150)] string? Contato = null,
    [StringLength(200)] string? Atividade1 = null,
    [StringLength(200)] string? Atividade2 = null,
    [StringLength(200)] string? Atividade3 = null,
    [StringLength(20)] string? Visibilidade = "PUBLICA");
