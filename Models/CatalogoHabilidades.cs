using System.Text.Json.Serialization;

namespace Habilia.Models;

// Catálogo oficial de habilidades, agrupado por categoria (não confundir com Habilidade, que é do usuário).
public class Categoria
{
    public long Id { get; set; }
    public string Nome { get; set; } = "";
    public string? NomeLegado { get; set; }
    public int Ordem { get; set; }
    public List<HabilidadeCatalogo> Habilidades { get; set; } = [];
}

public class HabilidadeCatalogo
{
    public long Id { get; set; }
    public long CategoriaId { get; set; }
    public string Nome { get; set; } = "";
    public bool Ativa { get; set; } = true;
    public ClassificacaoVerificacao Classificacao { get; set; } = ClassificacaoVerificacao.LIVRE;
    public string? DocumentosAceitos { get; set; }
    public int? ValidadeMeses { get; set; }
}



[JsonConverter(typeof(JsonStringEnumConverter))]
public enum ClassificacaoVerificacao
{
    LIVRE,
    RECOMENDADA,
    OBRIGATORIA,
    NAO_PERMITIDA
}
