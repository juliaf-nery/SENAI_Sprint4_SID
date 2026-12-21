using Habilia.Models;

namespace Habilia.Services;

public static class ClassificacaoHabilidadeHelper
{
    public static object Descrever(ClassificacaoVerificacao c) => c switch
    {
        ClassificacaoVerificacao.RECOMENDADA => new
        {
            Codigo = "RECOMENDADA",
            Rotulo = "Comprovação recomendada",
            AvisoCurto = "A apresentação de certificados ou portfólio é recomendada, mas não obrigatória.",
            Descricao = "Esta habilidade permite o compartilhamento sem certificado obrigatório. Entretanto, apresentar certificados, diplomas, cursos ou portfólios pode ajudar a demonstrar sua experiência e aumentar a confiança dos demais usuários.",
            BloqueiaPublicacao = false
        },
        ClassificacaoVerificacao.OBRIGATORIA => new
        {
            Codigo = "OBRIGATORIA",
            Rotulo = "Qualificação obrigatória",
            AvisoCurto = "Esta atividade exige qualificação específica. Consulte os requisitos antes de disponibilizá-la.",
            Descricao = "Esta atividade exige qualificação ou habilitação específica, conforme as regras aplicáveis. A oferta somente poderá ser disponibilizada após a verificação dos requisitos necessários.",
            BloqueiaPublicacao = true
        },
        ClassificacaoVerificacao.NAO_PERMITIDA => new
        {
            Codigo = "NAO_PERMITIDA",
            Rotulo = "Não permitida",
            AvisoCurto = "Esta habilidade não está disponível para publicação na plataforma.",
            Descricao = "Esta habilidade está restrita pela política da plataforma e não pode ser ofertada.",
            BloqueiaPublicacao = true
        },
        _ => new
        {
            Codigo = "LIVRE",
            Rotulo = "Não exige certificado",
            AvisoCurto = "Esta habilidade não exige comprovação formal.",
            Descricao = "Esta habilidade não exige comprovação formal para ser compartilhada na Habilia. O usuário deve possuir conhecimento suficiente para ensinar o conteúdo anunciado.",
            BloqueiaPublicacao = false
        }
    };
}
