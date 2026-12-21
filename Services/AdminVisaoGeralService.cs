using Microsoft.EntityFrameworkCore;
using Habilia.Data;
using Habilia.DTOs;
using Habilia.Exceptions;
using Habilia.Models;

namespace Habilia.Services;

/// <summary>
/// Dados da Visão geral do painel administrativo. Tudo vem do banco, sem valores fixos.
/// Administradores não contam como usuários da plataforma (não têm carteira nem trocas).
/// </summary>
public class AdminVisaoGeralService(AppDbContext db)
{
    private const int MaxAtividades = 8;

    // Os registros são gravados em UTC; o navegador informa o fuso (minutos a leste de UTC)
    // para que "hoje" e "este mês" sigam o relógio de quem está olhando o painel.
    private static TimeSpan Fuso(int minutos) =>
        minutos is < -840 or > 840 ? throw new BusinessException("Fuso horário inválido.") : TimeSpan.FromMinutes(minutos);

    private static DateTime Utc(DateTime d) => DateTime.SpecifyKind(d, DateTimeKind.Utc);

    public async Task<ResumoDto> ResumoAsync(int fusoMinutos)
    {
        var fuso = Fuso(fusoMinutos);
        var inicio7dUtc = (DateTime.UtcNow + fuso).Date.AddDays(-6) - fuso;

        var usuarios = db.Usuarios.Where(u => u.Papel == Papel.USUARIO);
        var porStatus = await db.Trocas.GroupBy(t => t.Status).Select(g => new { Status = g.Key, N = g.Count() }).ToListAsync();
        int Qtd(params StatusTroca[] s) => porStatus.Where(x => s.Contains(x.Status)).Sum(x => x.N);

        var indicadores = new IndicadoresDto(
            Usuarios: await usuarios.CountAsync(),
            NovosUsuarios7Dias: await usuarios.CountAsync(u => u.CriadoEm >= inicio7dUtc),
            QualificacoesPendentes: await db.Qualificacoes.CountAsync(q => q.Status == StatusQualificacao.PENDENTE),
            TrocasConcluidas: Qtd(StatusTroca.CONCLUIDA),
            TrocasTotal: porStatus.Sum(x => x.N),
            // Não existe catálogo global: cada usuário cadastra as suas. Conta os nomes distintos.
            Habilidades: await db.Habilidades.Select(h => h.Nome).Distinct().CountAsync(),
            RegistrosHabilidades: await db.Habilidades.CountAsync());

        // Estados existentes: SOLICITADA, ACEITA, CONCLUIDA, RECUSADA e CANCELADA.
        // Encerradas = trocas que terminaram sem conclusão (recusadas ou canceladas).
        var situacao = new SituacaoTrocasDto(Qtd(StatusTroca.SOLICITADA), Qtd(StatusTroca.ACEITA),
            Qtd(StatusTroca.CONCLUIDA), Qtd(StatusTroca.RECUSADA, StatusTroca.CANCELADA));

        return new ResumoDto(indicadores, situacao, await AtividadesAsync());
    }

    public async Task<CrescimentoDto> CrescimentoAsync(string periodo, int fusoMinutos)
    {
        var fuso = Fuso(fusoMinutos);
        var hoje = (DateTime.UtcNow + fuso).Date;
        var mensal = periodo == "6m";
        var inicio = periodo switch
        {
            "7d" => hoje.AddDays(-6),
            "30d" => hoje.AddDays(-29),
            "6m" => new DateTime(hoje.Year, hoje.Month, 1).AddMonths(-5),
            _ => throw new BusinessException("Período inválido. Use 7d, 30d ou 6m.")
        };

        var datas = (await db.Usuarios.Where(u => u.Papel == Papel.USUARIO && u.CriadoEm >= inicio - fuso)
            .Select(u => u.CriadoEm).ToListAsync()).Select(d => d + fuso).ToList();

        var pontos = mensal
            ? Enumerable.Range(0, 6).Select(i => inicio.AddMonths(i))
                .Select(m => new PontoCrescimentoDto(m.ToString("yyyy-MM-dd"), datas.Count(d => d.Year == m.Year && d.Month == m.Month)))
            : Enumerable.Range(0, (hoje - inicio).Days + 1).Select(i => inicio.AddDays(i))
                .Select(dia => new PontoCrescimentoDto(dia.ToString("yyyy-MM-dd"), datas.Count(d => d.Date == dia)));

        var lista = pontos.ToList();
        return new CrescimentoDto(periodo, mensal ? "mes" : "dia", lista.Sum(p => p.Total), lista);
    }

    private async Task<List<AtividadeRecenteDto>> AtividadesAsync()
    {
        var itens = new List<AtividadeRecenteDto>();

        itens.AddRange((await db.Usuarios.Where(u => u.Papel == Papel.USUARIO)
            .OrderByDescending(u => u.CriadoEm).Take(MaxAtividades).Select(u => new { u.Nome, u.CriadoEm }).ToListAsync())
            .Select(u => new AtividadeRecenteDto("USUARIO_CADASTRADO", Utc(u.CriadoEm), u.Nome, null, null)));

        itens.AddRange((await db.Qualificacoes.Where(q => q.EnviadoEm != null)
            .OrderByDescending(q => q.EnviadoEm).Take(MaxAtividades)
            .Select(q => new { q.Titulo, q.EnviadoEm, Nome = db.Usuarios.Where(u => u.Id == q.UsuarioId).Select(u => u.Nome).First() }).ToListAsync())
            .Select(q => new AtividadeRecenteDto("QUALIFICACAO_ENVIADA", Utc(q.EnviadoEm!.Value), q.Nome, q.Titulo, null)));

        itens.AddRange((await db.Qualificacoes.Where(q => q.AnalisadoEm != null &&
                (q.Status == StatusQualificacao.VERIFICADO || q.Status == StatusQualificacao.REJEITADO))
            .OrderByDescending(q => q.AnalisadoEm).Take(MaxAtividades)
            .Select(q => new { q.Titulo, q.Status, q.AnalisadoEm, Nome = db.Usuarios.Where(u => u.Id == q.UsuarioId).Select(u => u.Nome).First() }).ToListAsync())
            .Select(q => new AtividadeRecenteDto(q.Status == StatusQualificacao.VERIFICADO ? "QUALIFICACAO_APROVADA" : "QUALIFICACAO_REJEITADA",
                Utc(q.AnalisadoEm!.Value), q.Nome, q.Titulo, null)));

        itens.AddRange((await db.Trocas.OrderByDescending(t => t.CriadoEm).Take(MaxAtividades)
            .Select(t => new { t.Titulo, t.CriadoEm, Aprendiz = db.Usuarios.Where(u => u.Id == t.AprendizId).Select(u => u.Nome).First(),
                Professor = db.Usuarios.Where(u => u.Id == t.ProfessorId).Select(u => u.Nome).First() }).ToListAsync())
            .Select(t => new AtividadeRecenteDto("TROCA_INICIADA", Utc(t.CriadoEm), t.Aprendiz, t.Titulo, t.Professor)));

        // A troca não guarda a data de conclusão; ela vem do crédito do professor (TROCA-{id}-C),
        // lançado no mesmo instante e que nunca é alterado (histórico permanente).
        var creditos = await db.Movimentacoes.Where(m => m.ChaveUnica != null && m.ChaveUnica.StartsWith("TROCA-") && m.ChaveUnica.EndsWith("-C"))
            .OrderByDescending(m => m.CriadoEm).Take(MaxAtividades).Select(m => new { m.ChaveUnica, m.CriadoEm }).ToListAsync();
        var ids = creditos.Select(c => long.TryParse(c.ChaveUnica!.Split('-')[1], out var id) ? id : 0).ToList();
        var trocas = await db.Trocas.Where(t => ids.Contains(t.Id) && t.Status == StatusTroca.CONCLUIDA)
            .Select(t => new { t.Id, t.Titulo, Aprendiz = db.Usuarios.Where(u => u.Id == t.AprendizId).Select(u => u.Nome).First(),
                Professor = db.Usuarios.Where(u => u.Id == t.ProfessorId).Select(u => u.Nome).First() }).ToListAsync();
        itens.AddRange(creditos.Zip(ids).Select(x => (x.First.CriadoEm, Troca: trocas.FirstOrDefault(t => t.Id == x.Second)))
            .Where(x => x.Troca != null)
            .Select(x => new AtividadeRecenteDto("TROCA_CONCLUIDA", Utc(x.CriadoEm), x.Troca!.Aprendiz, x.Troca.Titulo, x.Troca.Professor)));

        return itens.OrderByDescending(a => a.Data).Take(MaxAtividades).ToList();
    }
}
