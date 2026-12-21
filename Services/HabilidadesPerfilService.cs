using Microsoft.EntityFrameworkCore;
using Habilia.Data;
using Habilia.Exceptions;
using Habilia.Models;

namespace Habilia.Services;

// Habilidades do perfil (o que a pessoa ensina e o que quer aprender), sempre ligadas ao catálogo oficial.
// "Ensinar" e "aprender" são listas independentes: Tipo OFERECIDA e Tipo DESEJADA da tabela Habilidades.
public class HabilidadesPerfilService(AppDbContext db)
{
    private const int Maximo = 50;

    private static List<long> Ids(List<long>? bruto, string rotulo)
    {
        var ids = (bruto ?? new List<long>()).Distinct().ToList();
        if (ids.Count == 0) throw new BusinessException($"Escolha ao menos uma habilidade para {rotulo}.");
        if (ids.Count > Maximo) throw new BusinessException($"Escolha no máximo {Maximo} habilidades para {rotulo}.");
        return ids;
    }

    // Toda escolha precisa existir no catálogo e estar ativa (quem já tem uma habilidade que foi desativada pode mantê-la)
    private async Task<Dictionary<long, HabilidadeCatalogo>> CatalogoAsync(List<long> ensina, List<long> aprende, IReadOnlySet<long> jaDoUsuario)
    {
        var todos = ensina.Concat(aprende).Distinct().ToList();
        var achadas = await db.CatalogoHabilidades.AsNoTracking().Where(c => todos.Contains(c.Id)).ToDictionaryAsync(c => c.Id);
        foreach (var id in todos)
            if (!achadas.TryGetValue(id, out var c) || (!c.Ativa && !jaDoUsuario.Contains(id)))
                throw new BusinessException("Há habilidades selecionadas que não estão mais disponíveis no catálogo. Atualize a seleção e tente novamente.");
        return achadas;
    }

    // Usado no cadastro: valida tudo ANTES de criar a conta
    public async Task<List<(HabilidadeCatalogo Item, TipoHabilidade Tipo)>> ValidarCadastroAsync(List<long>? ensinaBruto, List<long>? aprendeBruto)
    {
        var ensina = Ids(ensinaBruto, "ensinar");
        var aprende = Ids(aprendeBruto, "aprender");
        var catalogo = await CatalogoAsync(ensina, aprende, new HashSet<long>());
        return ensina.Select(id => (catalogo[id], TipoHabilidade.OFERECIDA))
            .Concat(aprende.Select(id => (catalogo[id], TipoHabilidade.DESEJADA))).ToList();
    }

    public async Task<object> ListarAsync(long usuarioId)
    {
        var linhas = await (from h in db.Habilidades.AsNoTracking()
                            join c in db.CatalogoHabilidades on h.CatalogoId equals (long?)c.Id
                            join k in db.Categorias on c.CategoriaId equals k.Id
                            where h.UsuarioId == usuarioId
                            orderby h.Id
                            select new { h.Tipo, c.Id, c.Nome, Categoria = k.Nome }).ToListAsync();
        return new
        {
            ensina = linhas.Where(l => l.Tipo == TipoHabilidade.OFERECIDA).Select(l => new { l.Id, l.Nome, l.Categoria }).ToList(),
            aprende = linhas.Where(l => l.Tipo == TipoHabilidade.DESEJADA).Select(l => new { l.Id, l.Nome, l.Categoria }).ToList()
        };
    }

    // Substitui as duas listas do usuário de uma só vez (tudo ou nada): remove o que saiu e inclui o que entrou
    public async Task SubstituirAsync(long usuarioId, List<long>? ensinaBruto, List<long>? aprendeBruto)
    {
        var ensina = Ids(ensinaBruto, "ensinar");
        var aprende = Ids(aprendeBruto, "aprender");
        var atuais = await db.Habilidades.Where(h => h.UsuarioId == usuarioId && h.CatalogoId != null).ToListAsync();
        var jaTem = atuais.Select(h => h.CatalogoId!.Value).ToHashSet();
        var catalogo = await CatalogoAsync(ensina, aprende, jaTem);

        foreach (var h in atuais)
        {
            var desejadas = h.Tipo == TipoHabilidade.OFERECIDA ? ensina : aprende;
            if (!desejadas.Contains(h.CatalogoId!.Value)) db.Habilidades.Remove(h);
        }
        void Incluir(List<long> ids, TipoHabilidade tipo)
        {
            foreach (var id in ids)
                if (!atuais.Any(h => h.Tipo == tipo && h.CatalogoId == id))
                    db.Habilidades.Add(new Habilidade { UsuarioId = usuarioId, Nome = catalogo[id].Nome, CatalogoId = id, Tipo = tipo });
        }
        Incluir(ensina, TipoHabilidade.OFERECIDA);
        Incluir(aprende, TipoHabilidade.DESEJADA);

        try { await db.SaveChangesAsync(); }   // uma única transação: se algo falhar, nada é alterado
        catch (DbUpdateException) { throw new ConflictException("Não foi possível salvar as habilidades. Tente novamente."); }
    }
}
