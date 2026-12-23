using Microsoft.EntityFrameworkCore;
using Habilia.Data;
using Habilia.Exceptions;
using Habilia.Models;

namespace Habilia.Services;

public class TrocaService(AppDbContext db)
{
    public async Task<int> SaldoAsync(long usuarioId) =>
        await db.Movimentacoes.Where(m => m.UsuarioId == usuarioId).SumAsync(m => (int?)m.Valor) ?? 0;

    private static string NormalizarTexto(string? s)
    {
        if (string.IsNullOrWhiteSpace(s)) return "";
        var norm = s.Trim().Normalize(System.Text.NormalizationForm.FormD);
        var sb = new System.Text.StringBuilder(norm.Length);
        foreach (var ch in norm)
        {
            if (System.Globalization.CharUnicodeInfo.GetUnicodeCategory(ch) != System.Globalization.UnicodeCategory.NonSpacingMark)
                sb.Append(ch);
        }
        return sb.ToString().Normalize(System.Text.NormalizationForm.FormC).ToLowerInvariant();
    }

    public async Task<bool> TemMatchMutuoAsync(long aprendizId, long professorId)
    {
        if (aprendizId <= 0 || professorId <= 0 || aprendizId == professorId) return false;

        var habsAprendiz = await db.Habilidades.AsNoTracking()
            .Where(h => h.UsuarioId == aprendizId)
            .Select(h => new { h.CatalogoId, h.Nome, h.Tipo })
            .ToListAsync();

        var habsProfessor = await db.Habilidades.AsNoTracking()
            .Where(h => h.UsuarioId == professorId)
            .Select(h => new { h.CatalogoId, h.Nome, h.Tipo })
            .ToListAsync();

        var euEnsino = habsAprendiz.Where(h => h.Tipo == TipoHabilidade.OFERECIDA).ToList();
        var euAprendo = habsAprendiz.Where(h => h.Tipo == TipoHabilidade.DESEJADA).ToList();
        var eleEnsina = habsProfessor.Where(h => h.Tipo == TipoHabilidade.OFERECIDA).ToList();
        var eleAprende = habsProfessor.Where(h => h.Tipo == TipoHabilidade.DESEJADA).ToList();

        bool Combina(dynamic a, dynamic b) =>
            (a.CatalogoId != null && b.CatalogoId != null && a.CatalogoId == b.CatalogoId) ||
            (!string.IsNullOrWhiteSpace((string)a.Nome) && NormalizarTexto((string)a.Nome) == NormalizarTexto((string)b.Nome));

        var meEnsina = eleEnsina.Any(pe => euAprendo.Any(ea => Combina(pe, ea)));
        var querDeMim = eleAprende.Any(pa => euEnsino.Any(ee => Combina(pa, ee)));

        return meEnsina && querDeMim;
    }


    private IQueryable<Troca> Abertas => db.Trocas.Where(t => t.Status == StatusTroca.SOLICITADA || t.Status == StatusTroca.ACEITA);

    public async Task<Troca> SolicitarAsync(long eu, long atividadeId, bool semCredito = false)
    {
        var a = await db.Atividades.SingleOrDefaultAsync(x => x.Id == atividadeId && x.Ativa)
            ?? throw new NotFoundException("Atividade não encontrada.");
        if (a.UsuarioId == eu) throw new BusinessException("Você não pode solicitar a própria atividade.");
        if (await Abertas.AnyAsync(t => t.AtividadeId == a.Id && t.AprendizId == eu))
            throw new ConflictException("Você já tem uma solicitação em andamento para esta atividade.");

        var tipo = semCredito ? TipoTroca.SEM_CREDITO : TipoTroca.COM_CREDITO;
        if (tipo == TipoTroca.SEM_CREDITO)
        {
            if (!await TemMatchMutuoAsync(eu, a.UsuarioId))
                throw new BusinessException("A troca sem crédito só é permitida quando há match mútuo de habilidades.");
        }
        else
        {
            // Saldo livre = saldo menos as horas já comprometidas em outras trocas abertas com crédito
            var reservado = await Abertas.Where(t => t.AprendizId == eu && t.Tipo == TipoTroca.COM_CREDITO).SumAsync(t => (int?)t.Horas) ?? 0;
            if (await SaldoAsync(eu) - reservado < a.DuracaoHoras)
                throw new BusinessException("Saldo de SkillCoins insuficiente.");
        }

        var t = new Troca { AtividadeId = a.Id, Titulo = a.Titulo, AprendizId = eu, ProfessorId = a.UsuarioId, Horas = a.DuracaoHoras, Tipo = tipo };
        db.Trocas.Add(t);
        await db.SaveChangesAsync();
        return t;
    }

    public async Task<Troca> ObterAsync(long id, long eu) =>
        await db.Trocas.SingleOrDefaultAsync(t => t.Id == id && (t.AprendizId == eu || t.ProfessorId == eu))
        ?? throw new NotFoundException("Troca não encontrada.");

    public async Task AceitarAsync(long id, long eu, DateTime dataHora)
    {
        var t = await ObterAsync(id, eu);
        if (t.ProfessorId != eu) throw new BusinessException("Somente quem ensina pode aceitar.");
        if (t.Status != StatusTroca.SOLICITADA) throw new ConflictException("A solicitação já foi respondida.");
        if (dataHora <= DateTime.UtcNow) throw new BusinessException("Escolha uma data futura.");
        t.Status = StatusTroca.ACEITA;
        t.DataHora = dataHora;
        await db.SaveChangesAsync();
    }

    public async Task RecusarAsync(long id, long eu)
    {
        var t = await ObterAsync(id, eu);
        if (t.ProfessorId != eu) throw new BusinessException("Somente quem ensina pode recusar.");
        if (t.Status != StatusTroca.SOLICITADA) throw new ConflictException("A solicitação já foi respondida.");
        t.Status = StatusTroca.RECUSADA;
        await db.SaveChangesAsync();
    }

    public async Task CancelarAsync(long id, long eu)
    {
        var t = await ObterAsync(id, eu);
        if (t.Status is not (StatusTroca.SOLICITADA or StatusTroca.ACEITA))
            throw new ConflictException("Esta troca não pode mais ser cancelada.");
        t.Status = StatusTroca.CANCELADA;
        await db.SaveChangesAsync();
    }

    // Os créditos só se movem quando os dois lados confirmam; tudo é gravado em uma única transação
    public async Task ConcluirAsync(long id, long eu)
    {
        await using var tx = await db.Database.BeginTransactionAsync();

        try
        {
            var t = await ObterAsync(id, eu);
            if (t.Status != StatusTroca.ACEITA)
                throw new ConflictException("Só trocas aceitas podem ser concluídas.");

            if (eu == t.AprendizId) t.ConfirmaAprendiz = true;
            else t.ConfirmaProfessor = true;

            if (t.ConfirmaAprendiz && t.ConfirmaProfessor)
            {
                // Atualização atômica: impede que duas requisições simultâneas concluam a mesma troca
                var linhasAfetadas = await db.Trocas
                    .Where(x => x.Id == id && x.Status == StatusTroca.ACEITA)
                    .ExecuteUpdateAsync(s => s
                        .SetProperty(x => x.Status, StatusTroca.CONCLUIDA)
                        .SetProperty(x => x.ConfirmaAprendiz, true)
                        .SetProperty(x => x.ConfirmaProfessor, true));

                if (linhasAfetadas == 0)
                {
                    await tx.RollbackAsync();
                    throw new ConflictException("Esta troca já foi concluída ou alterada.");
                }

                if (t.Tipo == TipoTroca.COM_CREDITO)
                {
                    if (await SaldoAsync(t.AprendizId) < t.Horas)
                    {
                        await tx.RollbackAsync();
                        throw new BusinessException("Saldo insuficiente para concluir.");
                    }

                    // ChaveUnica impede movimentação duplicada da mesma troca
                    db.Movimentacoes.AddRange(
                        new Movimentacao
                        {
                            UsuarioId = t.AprendizId,
                            Valor = -t.Horas,
                            Descricao = $"Aprendizado: {t.Titulo}",
                            ChaveUnica = $"TROCA-{t.Id}-D"
                        },
                        new Movimentacao
                        {
                            UsuarioId = t.ProfessorId,
                            Valor = t.Horas,
                            Descricao = $"Ensino: {t.Titulo}",
                            ChaveUnica = $"TROCA-{t.Id}-C"
                        });
                }

                await db.SaveChangesAsync();
            }
            else
            {
                await db.SaveChangesAsync();
            }

            await tx.CommitAsync();
        }
        catch (DbUpdateException)
        {
            await tx.RollbackAsync();
            throw new ConflictException("Movimentação duplicada ou conflito ao concluir a troca.");
        }
    }

    public async Task AvaliarAsync(long id, long eu, int nota, string? comentario)
    {
        var t = await ObterAsync(id, eu);
        if (t.Status != StatusTroca.CONCLUIDA) throw new BusinessException("Só atividades concluídas podem ser avaliadas.");
        if (await db.Avaliacoes.AnyAsync(a => a.TrocaId == id && a.AvaliadorId == eu))
            throw new ConflictException("Você já avaliou esta troca.");
        db.Avaliacoes.Add(new Avaliacao { TrocaId = id, AvaliadorId = eu, Nota = nota, Comentario = comentario?.Trim(),
            AvaliadoId = eu == t.AprendizId ? t.ProfessorId : t.AprendizId });
        await db.SaveChangesAsync();
    }
}
