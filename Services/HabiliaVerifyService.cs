using Microsoft.EntityFrameworkCore;
using Habilia.Data;
using Habilia.DTOs;
using Habilia.Exceptions;
using Habilia.Models;

namespace Habilia.Services;

public class HabiliaVerifyService(AppDbContext db)
{
    private static DateOnly Hoje => DateOnly.FromDateTime(DateTime.UtcNow);

    public async Task CadastrarAsync(long usuarioId, QualificacaoDto dto)
    {
        DateOnly? validade = null;
        if (!string.IsNullOrWhiteSpace(dto.Validade))
        {
            if (DateOnly.TryParseExact(dto.Validade.Trim(), "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None, out var d)
                || DateOnly.TryParse(dto.Validade.Trim(), System.Globalization.CultureInfo.GetCultureInfo("pt-BR"), System.Globalization.DateTimeStyles.None, out d)
                || DateOnly.TryParse(dto.Validade.Trim(), out d))
            {
                validade = d;
            }
            else
            {
                throw new BusinessException("Data de validade inválida.");
            }
        }
        var q = new Qualificacao { UsuarioId = usuarioId, Titulo = dto.Titulo.Trim(),
            Instituicao = dto.Instituicao.Trim(), Validade = validade };
        if (dto.Certificado is { } f)
        {
            if (f.Length is 0 or > 5_000_000) throw new BusinessException("O arquivo deve ter até 5 MB.");
            if (validade < Hoje) throw new BusinessException("Documento vencido.");
            using var ms = new MemoryStream();
            await f.CopyToAsync(ms);
            q.Arquivo = ms.ToArray();
            // Confere o conteúdo real, não apenas a extensão
            q.TipoArquivo = q.Arquivo switch
            {
                [0x25, 0x50, 0x44, 0x46, ..] => "application/pdf",
                [0x89, 0x50, 0x4E, 0x47, ..] => "image/png",
                [0xFF, 0xD8, 0xFF, ..] => "image/jpeg",
                _ => throw new BusinessException("Envie PDF, PNG ou JPG.")
            };
            q.Status = StatusQualificacao.PENDENTE;
            q.EnviadoEm = DateTime.UtcNow;
        }
        db.Qualificacoes.Add(q);
        await db.SaveChangesAsync();
    }

    public async Task<List<QualificacaoResposta>> ListarAsync(long? usuarioId, StatusQualificacao? statusFiltro = null)
    {
        IQueryable<Qualificacao> consulta;
        if (usuarioId is not null)
            consulta = db.Qualificacoes.Where(q => q.UsuarioId == usuarioId);
        else if (statusFiltro is not null)
            consulta = db.Qualificacoes.Where(q => q.Status == statusFiltro);
        else
            consulta = db.Qualificacoes.Where(q => q.Status == StatusQualificacao.PENDENTE);

        var itens = await consulta
            .OrderByDescending(q => q.EnviadoEm ?? q.AnalisadoEm ?? DateTime.MinValue)
            .ThenByDescending(q => q.Id)
            .Select(q => new {
                q.Id, q.UsuarioId, q.Titulo, q.Instituicao,
                q.Validade, q.Status, q.Motivo, Tem = q.Arquivo != null, q.TipoArquivo,
                q.EnviadoEm, q.AnalisadoEm,
                Nome = db.Usuarios.Where(u => u.Id == q.UsuarioId).Select(u => u.Nome).First(),
                AdminNome = q.AnalisadoPorAdminId != null
                    ? db.Usuarios.Where(u => u.Id == q.AnalisadoPorAdminId).Select(u => u.Nome).FirstOrDefault()
                    : null
            }).ToListAsync();

        return itens.Select(q => new QualificacaoResposta(
            q.Id, q.UsuarioId, q.Titulo, q.Instituicao, q.Validade,
            q.Status == StatusQualificacao.VERIFICADO && q.Validade < Hoje ? "VENCIDO" : q.Status.ToString(),
            q.Motivo, q.Tem, q.Nome, q.EnviadoEm, q.AnalisadoEm, q.AdminNome, q.TipoArquivo)).ToList();
    }

    public async Task AnalisarAsync(long id, long adminId, AnaliseDto dto)
    {
        var q = await db.Qualificacoes.FindAsync(id) ?? throw new NotFoundException("Não encontrado.");
        if (q.UsuarioId == adminId) throw new BusinessException("Você não pode analisar o próprio documento.");
        if (q.Status != StatusQualificacao.PENDENTE) throw new ConflictException("Documento já analisado.");
        if (!dto.Aprovar && string.IsNullOrWhiteSpace(dto.Motivo)) throw new BusinessException("Informe o motivo.");
        if (dto.Aprovar && q.Validade < Hoje) throw new BusinessException("Documento vencido.");
        q.Status = dto.Aprovar ? StatusQualificacao.VERIFICADO : StatusQualificacao.REJEITADO;
        q.Motivo = dto.Aprovar ? null : dto.Motivo;
        q.AnalisadoEm = DateTime.UtcNow;
        q.AnalisadoPorAdminId = adminId;
        await db.SaveChangesAsync();
    }

    // Acesso restrito: somente o dono ou um administrador
    public async Task<Qualificacao> ObterAsync(long id, long usuarioId, bool admin) =>
        await db.Qualificacoes.SingleOrDefaultAsync(q => q.Id == id && (admin || q.UsuarioId == usuarioId))
        ?? throw new NotFoundException("Não encontrado.");

    public async Task ExcluirAsync(long id, long usuarioId)
    {
        db.Qualificacoes.Remove(await ObterAsync(id, usuarioId, false));
        await db.SaveChangesAsync();
    }
}
