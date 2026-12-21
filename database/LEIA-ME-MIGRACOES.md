# Estratégia de atualização do banco Habilia

## Estado encontrado

- Não existe pasta `Migrations` nem classe `ModelSnapshot` no projeto entregue. Portanto, o EF Core ainda não possui histórico de migrations versionado.
- `database/Habilia_mysql.sql` é o script de criação de uma instalação nova. Ele já cria `Trocas`, `Avaliacoes`, `Categorias`, `CatalogoHabilidades`, `Qualificacoes.EnviadoEm` e `Habilidades.CatalogoId`.
- Os scripts numerados são atualizações históricas para bancos que foram criados antes de essas estruturas entrarem no script principal. Não execute todos em sequência sobre uma instalação nova: alguns repetem tabelas/colunas já criadas no script principal.
- Os scripts `013`, `014` e `015` são ajustes de dados de demonstração/teste, não migrations estruturais. O `015` exclui registros de usuários de teste e dados relacionados; não é necessário para atualizar o esquema e deve ser revisado/aprovado separadamente antes de qualquer execução.

## Correção ImagemUrl

- O modelo C# contém `Atividade.ImagemUrl`, mas a tabela `Atividades` não possuía a coluna no script principal nem em atualização incremental.
- Instalações novas: a coluna `ImagemUrl LONGTEXT NULL` já está incluída no `Habilia_mysql.sql`.
- Bancos existentes: execute `016_atividades_imagem_url.sql` uma única vez, somente após confirmar que a coluna não existe.

## Caminho recomendado para migrations EF

1. Faça backup e identifique a versão real do schema em cada ambiente.
2. Não rode `Database.EnsureCreated()` nem recrie o banco existente.
3. Com o SDK .NET 10 e os pacotes restaurados, gere uma migration de alinhamento em ambiente de desenvolvimento, revise o `Up`/`Down` e compare com o banco real antes de aplicar.
4. Para bancos já existentes, adote uma baseline controlada: a migration inicial deve representar exatamente o schema já aplicado e ser registrada como baseline somente depois da comparação. Não marque uma migration como aplicada se as estruturas não existirem.
5. Depois da baseline, use exclusivamente `dotnet ef migrations add` e `dotnet ef database update` para mudanças futuras; mantenha scripts SQL apenas como artefatos de implantação documentados, não como uma segunda fonte independente de alterações.

## Importante

O arquivo `016_atividades_imagem_url.sql` é uma atualização SQL manual para bancos existentes. Não o execute após uma migration EF que já tenha criado a coluna. Aplique apenas um dos caminhos, nunca ambos no mesmo banco.
