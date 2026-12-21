using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Habilia.Models;

namespace Habilia.Data;

public static class DbSeeder
{
    private record UsuarioTesteSeed(
        string Nome,
        string Email,
        string Senha,
        string Descricao,
        string[] Ensina,
        string[] Aprende);

    // 6 contas comuns exclusivas para ambiente de desenvolvimento/testes (idempotente)
    private static readonly UsuarioTesteSeed[] UsuariosTeste =
    [
        new("Vinicius da Hora", "vinicius.dahora@gmail.com", "123456",
            "Professor de Finanças",
            ["Investimentos", "Crédito", "Aposentadoria"],
            ["Espanhol"]),

        new("Jonatas Argolo", "jonatas.argolo@gmail.com", "123456",
            "Desenvolvedor back-end interessado em saúde e idiomas.",
            ["Python", "SQL", "Lógica de Programação"],
            ["Prevenção de doenças transmissíveis", "Espanhol"]),

        new("Jeane", "jeane@gmail.com", "123456",
            "Professora de idiomas e apaixonada por finanças.",
            ["Inglês", "Espanhol"],
            ["Investimentos", "Crédito", "Oratória"]),

        new("Nathalia", "nathalia@gmail.com", "123456",
            "Técnica de saúde querendo aprender mais sobre informática.",
            ["Primeiros socorros", "Prevenção de doenças transmissíveis"],
            ["Hardware", "Segurança digital", "Oratória"]),

        new("Cauã Maia", "caua.maia@gmail.com", "123456",
            "Ensino informatica básica e busco melhorar minhas habilidades de comunicação.",
            ["Periféricos", "Hardware", "Internet", "Segurança digital"],
            ["Comunicação", "Inteligência emocional"]),

        new("Wendel", "wendel@gmail.com", "123456",
            "Analista de dados e entusiasta de comunicação e programação.",
            ["Comunicação", "Marketing Digital", "Oratória"],
            ["Primeiros socorros", "Lógica de Programação", "SQL"])
    ];

    // Cria o administrador definido na configuração e as 6 contas comuns de teste (sem duplicar nem sobrescrever)
    public static async Task SemearAsync(IServiceProvider sp, IConfiguration config, bool incluirUsuariosTeste)
    {
        var db = sp.GetRequiredService<AppDbContext>();
        var hasher = new PasswordHasher<Usuario>();

        // 1. Administrador (via configuração)
        var emailAdmin = config["Admin:Email"]?.Trim().ToLowerInvariant();
        var senhaAdmin = config["Admin:Senha"];
        if (!string.IsNullOrEmpty(emailAdmin) && !string.IsNullOrEmpty(senhaAdmin) &&
            !await db.Usuarios.AnyAsync(u => u.Email == emailAdmin))
        {
            var admin = new Usuario { Nome = "Administrador", Email = emailAdmin, Papel = Papel.ADMIN };
            admin.SenhaHash = hasher.HashPassword(admin, senhaAdmin);
            db.Usuarios.Add(admin);
            await db.SaveChangesAsync();
        }

        // 2. 6 usuários comuns de teste (somente se o catálogo já existir; idempotente por e-mail)

        // 2. Contas demonstrativas somente em ambiente de desenvolvimento
        if (!incluirUsuariosTeste) return;
        var catalogo = await db.CatalogoHabilidades.AsNoTracking()
            .Where(c => c.Ativa)
            .ToListAsync();

        var porNome = catalogo
            .GroupBy(c => c.Nome, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(g => g.Key, g => g.First(), StringComparer.OrdinalIgnoreCase);

        foreach (var seed in UsuariosTeste)
        {
            var email = seed.Email.Trim().ToLowerInvariant();
            var existente = await db.Usuarios.SingleOrDefaultAsync(u => u.Email == email);
            if (existente is not null)
            {
                existente.SenhaHash = hasher.HashPassword(existente, seed.Senha);
                await db.SaveChangesAsync();
                continue;
            }

            var u = new Usuario
            {
                Nome = seed.Nome,
                Email = email,
                Descricao = seed.Descricao,
                Papel = Papel.USUARIO
            };
            u.SenhaHash = hasher.HashPassword(u, seed.Senha);
            u.Movimentacoes.Add(new Movimentacao
            {
                Valor = 2,
                Descricao = "Bônus de boas-vindas",
                Promocional = true,
                ChaveUnica = Movimentacao.BonusBoasVindas
            });

            db.Usuarios.Add(u);
            await db.SaveChangesAsync();

            var habilidades = new List<Habilidade>();
            foreach (var nome in seed.Ensina.Distinct(StringComparer.OrdinalIgnoreCase))
            {
                if (porNome.TryGetValue(nome, out var item))
                    habilidades.Add(new Habilidade { UsuarioId = u.Id, Nome = item.Nome, CatalogoId = item.Id, Tipo = TipoHabilidade.OFERECIDA });
            }
            foreach (var nome in seed.Aprende.Distinct(StringComparer.OrdinalIgnoreCase))
            {
                if (porNome.TryGetValue(nome, out var item))
                    habilidades.Add(new Habilidade { UsuarioId = u.Id, Nome = item.Nome, CatalogoId = item.Id, Tipo = TipoHabilidade.DESEJADA });
            }

            if (habilidades.Count > 0)
            {
                db.Habilidades.AddRange(habilidades);
                await db.SaveChangesAsync();
            }
        }
    }
}
