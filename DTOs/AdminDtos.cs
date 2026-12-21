using System.ComponentModel.DataAnnotations;

namespace Habilia.DTOs;

public record IndicadoresDto(int Usuarios, int NovosUsuarios7Dias, int QualificacoesPendentes,
    int TrocasConcluidas, int TrocasTotal, int Habilidades, int RegistrosHabilidades);

public record SituacaoTrocasDto(int Pendentes, int EmAndamento, int Concluidas, int Encerradas);

/// <summary>Data sempre em UTC; o navegador converte para o horário local.</summary>
public record AtividadeRecenteDto(string Tipo, DateTime Data, string Usuario, string? Detalhe, string? Outro);

public record ResumoDto(IndicadoresDto Indicadores, SituacaoTrocasDto SituacaoTrocas, List<AtividadeRecenteDto> Atividades);

/// <summary>Inicio no formato yyyy-MM-dd (dia, ou primeiro dia do mês quando o agrupamento é mensal).</summary>
public record PontoCrescimentoDto(string Inicio, int Total);

public record CrescimentoDto(string Periodo, string Agrupamento, int Total, List<PontoCrescimentoDto> Pontos);

public record SuspensaoDto([Required, StringLength(300, MinimumLength = 3)] string Motivo);

public record HabilidadeCatalogoAdminDto([Required, StringLength(60, MinimumLength = 2)] string Nome, [Range(1, long.MaxValue)] long CategoriaId);
public record HabilidadeSituacaoDto(bool Ativa);
public record CategoriaAdminDto([Required, StringLength(60, MinimumLength = 2)] string Nome, int Ordem = 0);
