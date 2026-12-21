# Documentação funcional — Habilia

## Objetivo do sistema

Conectar pessoas que querem ensinar e aprender, usando créditos virtuais no lugar de dinheiro.

## Regras de negócio

1. Toda conta nova recebe 2 SkillCoins de boas-vindas.
2. Uma aula de 1 hora vale 1 SkillCoin.
3. Só é possível solicitar uma aula se o saldo livre cobrir as horas dela. Não existe saldo negativo e ninguém pode solicitar a própria atividade.
4. Ao solicitar, as horas ficam como crédito pendente e saem do saldo livre. Se a troca for recusada ou cancelada, elas voltam a ficar livres.
5. Os SkillCoins só se movem quando quem ensina e quem aprende confirmam a conclusão. Só trocas concluídas podem ser avaliadas.
6. SkillCoins não têm valor em dinheiro e não podem ser comprados ou sacados.
7. O cadastro exige ao menos uma habilidade para ensinar e uma para aprender.
8. Uma habilidade é "Declarada" até que um certificado seja aprovado, quando passa a "Certificado verificado".
9. A compatibilidade considera o que a outra pessoa ensina e você quer aprender (peso 2) e o que ela quer aprender e você ensina (peso 1).

## Funcionalidades principais

| Tela | O que permite |
|---|---|
| Boas-vindas e login | Apresentação, explicação, entrar e criar conta |
| Cadastro | Dados, habilidades a ensinar e aprender, bônus de boas-vindas |
| Início | Saudação, saldo, recomendações, atividades e atalhos |
| Explorar | Busca, filtro por categoria e cards |
| Recomendações | Pessoas compatíveis |
| Perfil | Foto, descrição, habilidades, níveis, avaliações e selos |
| Minhas trocas | Recebidas, enviadas, agendadas e concluídas |
| Carteira | Saldo, entradas, saídas, histórico e bônus |
| SkillVerify | Envio ilustrativo de certificados e status |
| Configurações | Dados do perfil, foto, tema e reinício da demonstração |

## Limitações desta versão

A API e o banco já gravam cadastro, login, perfis, habilidades, atividades, trocas, SkillCoins, avaliações e SkillVerify. A Início e as Recomendações já usam dados reais da API (saldo, atividades recentes e pessoas compatíveis, que são quem publicou atividades); as demais telas do protótipo ainda usam dados simulados no navegador, exceto trocas, carteira, catálogo e SkillVerify. O painel administrativo está em construção: já existem o acesso separado (o administrador entra direto no painel e não vê as telas do usuário comum), a proteção das rotas no servidor, o menu lateral e a Visão geral, com quatro indicadores (usuários cadastrados, qualificações pendentes, trocas concluídas e habilidades cadastradas), o gráfico de crescimento de usuários (7 dias, 30 dias ou 6 meses), a distribuição da situação das trocas (pendentes, em andamento, concluídas e encerradas, que reúnem as recusadas e canceladas) e as atividades recentes. Administradores não entram na contagem de usuários. As demais telas virão nas próximas etapas. Recomendações, metas, notificações e comunidades não foram implementados.
