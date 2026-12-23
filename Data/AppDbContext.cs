using Habilia.Models;
using Microsoft.EntityFrameworkCore;
using System.Reflection.Emit;

namespace Habilia.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Categoria> Categorias => Set<Categoria>();
    public DbSet<HabilidadeCatalogo> CatalogoHabilidades => Set<HabilidadeCatalogo>();
    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<Habilidade> Habilidades => Set<Habilidade>();
    public DbSet<Troca> Trocas => Set<Troca>();
    public DbSet<Avaliacao> Avaliacoes => Set<Avaliacao>();
    public DbSet<Atividade> Atividades => Set<Atividade>();
    public DbSet<Movimentacao> Movimentacoes => Set<Movimentacao>();
    public DbSet<Qualificacao> Qualificacoes => Set<Qualificacao>();
    public DbSet<Denuncia> Denuncias => Set<Denuncia>();


    protected override void OnModelCreating(ModelBuilder b)
    {

    b.Entity<Usuario>().ToTable("usuarios");
        b.Entity<Atividade>().ToTable("atividades");
        b.Entity<Categoria>().ToTable("categorias");
        b.Entity<HabilidadeCatalogo>().ToTable("catalogohabilidades");
        b.Entity<Habilidade>().ToTable("habilidades");
        b.Entity<Troca>().ToTable("trocas");
        b.Entity<Avaliacao>().ToTable("avaliacoes");
        b.Entity<Movimentacao>().ToTable("movimentacoes");
        b.Entity<Qualificacao>().ToTable("qualificacoes");

        b.Entity<Usuario>().Property(u => u.Descricao).HasMaxLength(500);
        b.Entity<Usuario>().Property(u => u.MotivoSuspensao).HasMaxLength(300);
        b.Entity<Usuario>().Property(u => u.FotoTipo).HasMaxLength(50);
        b.Entity<Usuario>().Property(u => u.CapaTipo).HasMaxLength(50);
        b.Entity<Usuario>().Property(u => u.Tema).HasMaxLength(20);
        b.Entity<Troca>().Property(t => t.Status).HasConversion<string>().HasMaxLength(20);
        b.Entity<Troca>().Property(t => t.Tipo).HasConversion<string>().HasMaxLength(20).HasDefaultValue(TipoTroca.COM_CREDITO);
        b.Entity<Troca>().ToTable(t => t.HasCheckConstraint("CK_Trocas_Aprendiz_Professor_Diferentes", "AprendizId <> ProfessorId"));
        b.Entity<Troca>().ToTable(t => t.HasCheckConstraint("CK_Trocas_Status", "Status IN ('SOLICITADA','ACEITA','RECUSADA','CANCELADA','CONCLUIDA')"));
        b.Entity<Avaliacao>().Property(a => a.Comentario).HasMaxLength(300);
        b.Entity<Avaliacao>().ToTable(t => t.HasCheckConstraint("CK_Avaliacoes_Nota", "Nota BETWEEN 1 AND 5"));
        b.Entity<Avaliacao>().HasIndex(a => new { a.TrocaId, a.AvaliadorId }).IsUnique();
        b.Entity<Categoria>(e =>
        {
            e.Property(c => c.Nome).HasMaxLength(60);
            e.Property(c => c.NomeLegado).HasMaxLength(60);
            e.HasIndex(c => c.Nome).IsUnique();
            e.HasMany(c => c.Habilidades).WithOne().HasForeignKey(h => h.CategoriaId);
        });
        b.Entity<HabilidadeCatalogo>(e =>
        {
            e.ToTable("catalogohabilidades");
            e.Property(h => h.Nome).HasMaxLength(60);
            e.HasIndex(h => h.Nome).IsUnique();
        });
        b.Entity<Habilidade>(e =>
        {
            e.Property(h => h.Nome).HasMaxLength(60);
            e.HasIndex(h => new { h.UsuarioId, h.Nome, h.Tipo }).IsUnique();
            e.HasOne<Usuario>().WithMany().HasForeignKey(h => h.UsuarioId);
            e.HasOne<HabilidadeCatalogo>().WithMany().HasForeignKey(h => h.CatalogoId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<Atividade>(e =>
        {
            e.Property(a => a.Titulo).HasMaxLength(100);
            e.Property(a => a.Descricao).HasMaxLength(1000);
            e.Property(a => a.Categoria).HasMaxLength(60);
            // ImagemUrl permanece LONGTEXT NULL, conforme o tipo padrão do provider MySQL para string sem limite.
            e.Property(a => a.ImagemUrl).HasMaxLength(500);
            e.ToTable(t => t.HasCheckConstraint("CK_Atividades_DuracaoHoras", "DuracaoHoras BETWEEN 1 AND 8"));
            e.Property(a => a.Contato).HasMaxLength(150);
            e.Property(a => a.Atividade1).HasMaxLength(200);
            e.Property(a => a.Atividade2).HasMaxLength(200);
            e.Property(a => a.Atividade3).HasMaxLength(200);
            e.Property(a => a.CapaTipo).HasMaxLength(50);
            e.Property(a => a.Visibilidade).HasMaxLength(20).HasDefaultValue("PUBLICA");
            e.HasOne<Usuario>().WithMany().HasForeignKey(a => a.UsuarioId);
        });

        b.Entity<Usuario>(e =>
        {
            e.Property(u => u.Nome).HasMaxLength(100);
            e.Property(u => u.Email).HasMaxLength(254);
            e.Property(u => u.SenhaHash).HasMaxLength(200);
            e.Property(u => u.Papel).HasConversion<string>().HasMaxLength(20);
            e.HasIndex(u => u.Email).IsUnique();
        });

        b.Entity<Movimentacao>(e =>
        {
            e.Property(m => m.Descricao).HasMaxLength(200);
            e.ToTable(t => t.HasCheckConstraint("CK_Movimentacoes_Valor_NaoZero", "Valor <> 0"));
            e.Property(m => m.ChaveUnica).HasMaxLength(60);
            e.HasIndex(m => new { m.UsuarioId, m.ChaveUnica }).IsUnique();
            e.HasOne<Usuario>().WithMany(u => u.Movimentacoes)
             .HasForeignKey(m => m.UsuarioId).OnDelete(DeleteBehavior.Restrict);
        });

    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        ProtegerHistorico();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken ct = default)
    {
        ProtegerHistorico();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, ct);
    }

    // O histórico de movimentações é permanente
    private void ProtegerHistorico()
    {
        if (ChangeTracker.Entries<Movimentacao>()
            .Any(e => e.State is EntityState.Modified or EntityState.Deleted))
            throw new InvalidOperationException("Movimentações não podem ser alteradas nem apagadas.");
    }
}
