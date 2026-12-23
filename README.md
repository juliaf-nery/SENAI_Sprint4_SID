# Habilia

> Conhecimento compartilhado, oportunidades multiplicadas.

Plataforma de troca de conhecimentos: as pessoas ensinam, ganham **SkillCoins** (1 SkillCoin = 1 hora) e usam os créditos para aprender com outras.

## Tecnologias

ASP.NET Core 10 (C#), Entity Framework Core com MySQL (Pomelo), autenticação JWT, Swagger, Docker e interface SPA em HTML, CSS e JavaScript (`wwwroot`).

## Organização

- `Controllers` — rotas da API (`Auth`, `Usuarios`, `Perfis`, `Categorias`, `Atividades`, `Trocas`, `Habilia`, `Admin`)
- `Services` — regras de negócio (`AuthService`, `TrocaService`, `HabiliaVerifyService`, `HabilidadesPerfilService`, `CompatibilidadeService`, `AdminVisaoGeralService`, `ClassificacaoHabilidadeHelper`)
- `Models` — entidades do domínio (`Usuario`, `Troca`, `Qualificacao`, `Catalogo`, `CatalogoHabilidades`, `Denuncia`, `Movimentacao`)
- `DTOs` — contratos de entrada e saída da API
- `Data` — `AppDbContext` e `DbSeeder`
- `Migrations` — histórico de migrations do Entity Framework Core
- `Middleware` e `Exceptions` — tratamento padronizado de erros
- `database` — scripts SQL de referência e histórico (`baseline_ef.sql`, `historico/*.sql`)
- `wwwroot` — interface web (HTML, CSS e `js/app.js`)
- `docs` — documentação funcional e legado

## Executar localmente

1. Instale o MySQL 8 e o Visual Studio (ou .NET 10 SDK).
2. Crie o arquivo `appsettings.Development.json` (ignorado pelo Git) com a conexão, a chave JWT (mínimo de 32 caracteres) e, opcionalmente, o administrador:

```json
{
  "ConnectionStrings": { "Padrao": "Server=127.0.0.1;Port=3309;Database=HabiliaDB;Uid=root;Pwd=123456;" },
  "Jwt": { "Chave": "uma-chave-longa-com-no-minimo-32-caracteres" },
  "Admin": { "Email": "admin@habilia.com", "Senha": "Admin123" }
}
```

3. Aplique as migrations no banco de dados:

```powershell
dotnet ef database update
```

4. Execute o projeto (`F5` ou `dotnet run`) e abra `/` (interface) ou `/swagger` (documentação da API).

## Deploy em produção

1. Crie um banco MySQL em um serviço de nuvem e aplique as migrations ou `database/baseline_ef.sql` (alguns provedores exigem `SslMode=Required` na conexão).
2. Crie um serviço web usando o `Dockerfile`.
3. Defina as variáveis de ambiente:

| Variável | Conteúdo |
|---|---|
| `ConnectionStrings__Padrao` | conexão do MySQL da nuvem |
| `Jwt__Chave` | chave secreta com 32 caracteres ou mais |
| `Admin__Email`, `Admin__Senha` | opcional: cria a conta de administrador |

4. Após o deploy, valide os endpoints em `https://SEU-APP/swagger`.

## Roteiro de testes (Swagger ou Postman)

1. `GET /api/categorias` para consultar os IDs e classificações das habilidades do catálogo.
2. `POST /api/auth/cadastro` com duas contas (A e B), enviando `{"nome","email","senha","ensina":[ids],"aprende":[ids]}` (ao menos 1 ID em cada lista). Cada conta recebe 2 SkillCoins.
3. Com o token de A, `POST /api/atividades` (1 hora). Habilidades `OBRIGATORIA` ou `NAO_PERMITIDA` são bloqueadas para publicação.
4. Com B, `POST /api/trocas` com o ID da atividade.
5. Com A, `PUT /api/trocas/{id}/aceitar` com data futura. A e B chamam `PUT /api/trocas/{id}/concluir`.
6. `GET /api/carteira`: A com 3 e B com 1 SkillCoin. Depois `POST /api/trocas/{id}/avaliacao`.

## Endpoints principais

| Método | Rota | Acesso |
|---|---|---|
| POST | `/api/auth/cadastro`, `/api/auth/login` | público |
| GET | `/api/usuarios/me` | autenticado |
| GET | `/api/usuarios` | administrador |
| GET | `/api/admin/sessao` | administrador |
| GET | `/api/admin/visao-geral?fuso=` | administrador (indicadores, situação das trocas e atividades recentes) |
| GET | `/api/admin/visao-geral/crescimento?periodo=7d\|30d\|6m&fuso=` | administrador |
| GET, PUT | `/api/admin/usuarios`, `/api/admin/usuarios/{id}/suspender`, `/reativar` | administrador |
| GET, POST, PUT | `/api/admin/categorias`, `/api/admin/habilidades`, `/situacao` | administrador |
| PUT | `/api/admin/habilidades/{id}/regra-verify` | administrador (define classificação, documentos aceitos e validade) |
| GET, PUT | `/api/admin/trocas`, `/api/admin/trocas/{id}` | administrador (monitoramento) |
| GET | `/api/perfis/{id}`, `/api/perfis/{id}/avaliacoes` | autenticado |
| PUT | `/api/perfil` | dono |
| GET, PUT | `/api/perfil/habilidades` | dono |
| POST, DELETE | `/api/habilidades` | dono |
| GET | `/api/categorias?busca=`, `/api/categorias/{id}` | público (inclui classificação e orientações de cada habilidade) |
| GET | `/api/atividades?busca=&categoria=`, `/api/atividades/{id}` | público |
| POST, PUT, DELETE | `/api/atividades` | autenticado (edição/exclusão só do autor; valida classificação) |
| PUT | `/api/atividades/{id}/capa` | autor (upload de capa até 2 MB) |
| POST, GET | `/api/trocas` | autenticado |
| PUT | `/api/trocas/{id}/aceitar`, `/recusar`, `/cancelar`, `/concluir` | professor / participantes |
| POST | `/api/trocas/{id}/avaliacao` | participantes, após conclusão |
| GET | `/api/carteira` | autenticado |
| POST, GET | `/api/habiliaverify`, `/api/habiliaverify/minhas` | autenticado (cadastro e envio de comprovantes) |
| GET, PUT | `/api/habiliaverify/pendentes`, `/admin`, `/{id}/analise` | administrador |
| GET, DELETE | `/api/habiliaverify/{id}/arquivo`, `/{id}` | dono ou administrador / dono |

## Estado do projeto e mudanças recentes

- **Avaliações recebidas:** `GET /api/perfis/{id}/avaliacoes` passou a retornar `avaliadorId` e `avaliadorNome` com busca em lote (`ToDictionaryAsync`), e o frontend exibe foto circular (`28px × 28px`, classe `.avaliacao-avatar` com `object-fit: cover`) e nome clicável para o perfil do avaliador.
- **Minhas atividades:** cards padronizados com o mesmo visual de `Explorar`, reutilizando a grade e o componente `cardAtiv`.
- **HabiliaVerify (anteriormente renomeado de SkillVerify):** rotas padronizadas em `/api/habiliaverify`, envio de certificados (PDF, PNG ou JPG até 5 MB) com conversão segura do campo `Validade` e análise administrativa.
- **Classificação de qualificação das habilidades:** `HabilidadeCatalogo` conta com `ClassificacaoVerificacao` (`LIVRE` — *Não exige certificado*, `RECOMENDADA` — *Comprovação recomendada*, `OBRIGATORIA` — *Qualificação obrigatória* e `NAO_PERMITIDA`), com `ClassificacaoHabilidadeHelper`, avisos em tempo real ao publicar/editar atividades e bloqueio automático para habilidades obrigatórias ou não permitidas.
- **Interface de Usuários (`Pessoas`):** cards de perfil modernizados com foto circular centralizada, selo de verificação e rodapé organizado.
- **Página `Mensagens`:** aba dedicada no menu lateral com tela centralizada indicando que o sistema de troca de mensagens está **Em desenvolvimento** para versões futuras.
- **Painel administrativo:** **Visão geral** corrigida (sincronização usando `/api/habiliaverify/pendentes` com tratamento tolerante), **Usuários**, **Verificação de qualificações**, **Gerenciar habilidades** (com coluna e modal de edição da classificação) e **Monitoramento de trocas**.

Documentação funcional: [docs/documentacao-funcional.md](docs/documentacao-funcional.md).
Documentação técnica: [docs/documentacao-tecnica.md](docs/documentacao-tecnica.md).

## Catálogo de habilidades e Migrations

As categorias e habilidades ficam em `Categorias` e `CatalogoHabilidades`, com nome único e suporte às regras de classificação (`Classificacao`, `DocumentosAceitos` e `ValidadeMeses`).

Migrations presentes em `Migrations/`:
- `InitialBaseline` — estrutura inicial do banco.
- `AdicionarRegrasHabiliaVerify` — colunas de classificação e regras do HabiliaVerify.
- `AdicionarTipoTroca` — adição do campo de tipo na entidade de troca.

> **Observação:** para evitar dessincronização no MySQL, mantenha o histórico de `__EFMigrationsHistory` alinhado ao estado real do banco e, ao atualizar a interface (`wwwroot`), utilize `Ctrl + F5` no navegador para limpar o cache.