# Documentação funcional — Habilia

## Objetivo do sistema

Conectar pessoas que querem ensinar e aprender, usando créditos virtuais no lugar de dinheiro.

## Perfis de acesso

| Perfil | O que faz |
|---|---|
| Visitante | Conhece a plataforma, cria conta e entra |
| Usuário | Publica atividades, solicita aulas, avalia e envia comprovantes |
| Administrador | Acompanha indicadores e trocas, modera usuários, analisa comprovantes e mantém o catálogo |

## Regras de negócio

### Conta

1. O cadastro exige nome, e-mail único, senha de 6 caracteres ou mais e ao menos uma habilidade para ensinar e uma para aprender.
2. Toda conta nova recebe 2 SkillCoins.
3. Conta suspensa não acessa o sistema.
4. Ao excluir a conta, os dados pessoais do perfil são anonimizados.

### SkillCoins

5. Uma hora de aula vale 1 SkillCoin.
6. SkillCoins não têm valor em dinheiro e não podem ser comprados nem sacados.
7. Só é possível solicitar uma aula se o saldo livre cobrir as horas. Horas de trocas em aberto ficam reservadas.

### Atividades

8. A duração é de 1 a 8 horas, na modalidade online ou presencial.
9. Atividades privadas só aparecem para o autor.
10. O contato só é visível ao autor e a quem tem troca solicitada, aceita ou concluída.

### Trocas

11. Ninguém solicita a própria atividade nem mantém duas solicitações em aberto para a mesma.
12. Só quem ensina aceita ou recusa. O aceite exige data futura.
13. Qualquer participante pode cancelar uma troca solicitada ou aceita.
14. Os SkillCoins só se movem quando os dois confirmam a conclusão.
15. Cada participante avalia uma vez, com nota de 1 a 5, somente após a conclusão.

Fluxo: **Solicitada → Aceita → Concluída**, com saída para **Recusada** ou **Cancelada**.

### Classificação das habilidades

| Classificação | Efeito na publicação |
|---|---|
| Não exige certificado | Liberada |
| Comprovação recomendada | Liberada, com aviso |
| Qualificação obrigatória | Bloqueada nesta versão, mesmo com certificado aprovado |
| Não permitida | Bloqueada |

A regra é aplicada quando o título da atividade contém o nome da habilidade.

8. A duração é de 1 a 8 horas, na modalidade online ou presencial.
9. Atividades privadas só aparecem para o autor.
10. O contato só é visível ao autor e a quem tem troca solicitada, aceita ou concluída.

### Trocas

11. Ninguém solicita a própria atividade nem mantém duas solicitações em aberto para a mesma.
12. Só quem ensina aceita ou recusa. O aceite exige data futura.
13. Qualquer participante pode cancelar uma troca solicitada ou aceita.
14. Os SkillCoins só se movem quando os dois confirmam a conclusão.
15. Cada participante avalia uma vez, com nota de 1 a 5, somente após a conclusão.

Fluxo: **Solicitada → Aceita → Concluída**, com saída para **Recusada** ou **Cancelada**.

### Classificação das habilidades

| Classificação | Efeito na publicação |
|---|---|
| Não exige certificado | Liberada |
| Comprovação recomendada | Liberada, com aviso |
| Qualificação obrigatória | Bloqueada nesta versão, mesmo com certificado aprovado |
| Não permitida | Bloqueada |

A regra é aplicada quando o título da atividade contém o nome da habilidade.

### HabiliaVerify

16. A pessoa informa título, instituição e, se houver, validade e comprovante (PDF, PNG ou JPG de até 5 MB).
17. O administrador aprova ou reprova. A reprovação exige motivo, e ninguém analisa o próprio documento.
18. Documento aprovado gera o selo de certificado verificado. Após a validade, aparece como vencido na lista de qualificações.

### Compatibilidade

19. A recomendação considera quem publicou atividades. O que a pessoa ensina e você quer aprender vale 2 pontos; o que ela quer aprender e você ensina vale 1.

## Funcionalidades principais

| Área | O que permite |
|---|---|
| Início | Saldo, pessoas compatíveis, atividades e atalhos |
| Explorar | Buscar e publicar atividades |
| Recomendações | Ver pessoas compatíveis |
| Pessoas | Buscar perfis por categoria, tipo de habilidade e verificação |
| Minhas trocas | Aceitar, recusar, cancelar, concluir e avaliar |
| Carteira | Saldo, pendências e histórico |
| HabiliaVerify | Enviar e acompanhar comprovantes |
| Perfil e Configurações | Foto, capa, descrição, habilidades, tema e preferências |
| Painel administrativo | Visão geral, usuários, qualificações, habilidades e trocas |

## Limitações desta versão

- A área de Mensagens está em desenvolvimento.
- As preferências de notificação são salvas, mas não encontramos envio de notificações.
- A moderação de denúncias existe apenas na API, sem rota para o usuário registrar uma denúncia.
