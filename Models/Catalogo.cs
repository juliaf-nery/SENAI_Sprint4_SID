using System.Text.Json.Serialization;

namespace Habilia.Models;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum TipoHabilidade { OFERECIDA, DESEJADA }

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum Modalidade { ONLINE, PRESENCIAL }

public class Habilidade
{
    public long Id { get; set; }
    public long UsuarioId { get; set; }
    public string Nome { get; set; } = "";
    public TipoHabilidade Tipo { get; set; }
    // Ligação com o catálogo oficial (CatalogoHabilidades). Nulo apenas em registros antigos sem correspondência.
    public long? CatalogoId { get; set; }
}

public class Atividade
{
    public long Id { get; set; }
    public long UsuarioId { get; set; }
    public string Titulo { get; set; } = "";
    public string Descricao { get; set; } = "";
    public string Categoria { get; set; } = "";
    public Modalidade Modalidade { get; set; }
    public int DuracaoHoras { get; set; }
    public bool Ativa { get; set; } = true;
    // Campos adicionais exibidos na página de detalhes da atividade
    public string? ImagemUrl { get; set; }
    public string? Contato { get; set; }
    public string? Atividade1 { get; set; }
    public string? Atividade2 { get; set; }
    public string? Atividade3 { get; set; }
    public byte[]? Capa { get; set; }
    public string? CapaTipo { get; set; }
    public string Visibilidade { get; set; } = "PUBLICA";
}
