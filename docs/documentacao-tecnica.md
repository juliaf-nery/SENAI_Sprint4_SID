# Documentação técnica — Habilia

## Arquitetura

Aplicação única em ASP.NET Core 10 que entrega a API REST e os arquivos da interface (`wwwroot`).

| Pasta | Responsabilidade |
|---|---|
| `Controllers` | Rotas HTTP |
| `Services` | Regras de negócio |
| `Models` | Entidades |
| `DTOs` | Contratos de entrada e saída |
| `Data` | `AppDbContext` e `DbSeeder` |
| `Migrations` | Evolução do banco |
| `Authorization` | Política de administrador |
| `Middleware`, `Exceptions` | Tratamento de erros |
| `tests` | Testes unitários e de integração |

Parte das consultas e validações fica direto nos controllers.

## Banco de dados

| Tabela | Conteúdo |
|---|---|
| `usuarios` | Contas, papel, suspensão, foto, capa e preferências |
| `categorias`, `catalogohabilidades` | Catálogo e regras de classificação |
| `habilidades` | O que cada pessoa ensina (`OFERECIDA`) ou quer aprender (`DESEJADA`) |
| `atividades` | Aulas publicadas |
| `trocas` | Solicitações e seus status |
| `movimentacoes` | Extrato de SkillCoins; o saldo é a soma dos valores |
| `avaliacoes` | Notas de 1 a 5 e comentários |
| `qualificacoes` | Comprovantes e resultado da análise |
| `Denuncias` | Denúncias para moderação |

Migrations: `InitialBaseline`, `AdicionarRegrasHabiliaVerify` e `AdicionarTipoTroca`.

Integridade: restrições para status da troca, aprendiz diferente do professor, nota, duração e valor da movimentação. A chave única das movimentações impede crédito em duplicidade, e a conclusão da troca usa transação.

## Endpoints de avaliações

O endpoint `GET /api/perfis/{id}/avaliacoes` (implementado em `TrocasController.Reputacao`) retorna `media`, `total` e a lista `avaliacoes` contendo `nota`, `comentario`, `criadoEm`, `avaliadorId` e `avaliadorNome`. Os nomes dos avaliadores são carregados em lote via `ToDictionaryAsync` na tabela `usuarios` para garantir compatibilidade com o MySQL/Pomelo. Na interface (`wwwroot/js/app.js` e `wwwroot/css/styles.css`), cada avaliação exibe o avatar circular (`28px × 28px`, classe `.avaliacao-avatar` com `object-fit: cover`) e o nome do avaliador com link para `#perfil-{id}`.

## Scripts SQL (pasta `database`)

**Instalação nova:** não execute os scripts em sequência. A estrutura é criada pelas migrations (`dotnet ef database update`).

| Arquivo | Uso |
|---|---|
| `skillswap_mysql.sql` | Script antigo de instalação. Não misturar com as migrations |
| `baseline_ef.sql` | Incompleto (só a primeira migration) |
| `historico/002` a `011` e `016` | Atualizações de bancos antigos. O `004` também serve para a carga do catálogo |
| `historico/012` | Habilidades adicionais do catálogo |
| `historico/013` e `014` | Ajustes nos dados de teste |
| `historico/015` | **Apaga** usuários antigos de teste e dados relacionados. Não executar sem necessidade e backup |

### Carga opcional do catálogo

Depois das migrations, execute nesta ordem:

1. `historico/004_catalogo_habilidades.sql`
2. `historico/012_catalogo_novas_habilidades.sql`
3. Ative as habilidades, pois os dois scripts as inserem inativas nesse banco:

```sql
UPDATE catalogohabilidades SET Ativa = 1;
```

4. Reinicie a aplicação para criar os usuários de teste.

Os scripts usam o banco `HabiliaDB` e nomes de tabela com maiúsculas. Funcionam onde o MySQL ignora maiúsculas, como no Windows. No Linux, é preciso ajustar os nomes antes.

## Configuração

| Chave | Variável de ambiente | Obrigatória |
|---|---|---|
| `ConnectionStrings:Padrao` | `ConnectionStrings__Padrao` | Sim |
| `Jwt:Chave` | `Jwt__Chave` | Sim, 32 caracteres ou mais |
| `Admin:Email` | `Admin__Email` | Não |
| `Admin:Senha` | `Admin__Senha` | Não |

O administrador é criado na inicialização se o e-mail ainda não existir. Em `Development`, o sistema também cria contas de demonstração quando há habilidades no catálogo. Não use `Development` em produção.

## Conta de administrador (desenvolvimento)

| E-mail | Senha |
|---|---|
| `admin@habilia.com` | `Admin123` |

Esses valores vêm de `appsettings.Development.json`, que não vai para o Git. Em outra máquina, inclua-os nas chaves `Admin:Email` e `Admin:Senha`. A conta é criada na inicialização se o e-mail ainda não existir, e mudar a senha na configuração não altera uma conta já criada.

Em produção, defina `Admin__Email` e `Admin__Senha` com uma senha diferente desta.

## Usuários de teste

O `DbSeeder` cria seis contas de demonstração, todas com a senha `123456`.

| Nome | E-mail | Ensina | Quer aprender |
|---|---|---|---|
| Vinicius da Hora | `vinicius.dahora@gmail.com` | Investimentos, Crédito, Aposentadoria | Espanhol |
| Jonatas Argolo | `jonatas.argolo@gmail.com` | Python, SQL, Lógica de Programação | Prevenção de doenças transmissíveis, Espanhol |
| Jeane | `jeane@gmail.com` | Inglês, Espanhol | Investimentos, Crédito, Oratória |
| Nathalia | `nathalia@gmail.com` | Primeiros socorros, Prevenção de doenças transmissíveis | Hardware, Segurança digital, Oratória |
| Cauã Maia | `caua.maia@gmail.com` | Periféricos, Hardware, Internet, Segurança digital | Comunicação, Inteligência emocional |
| Wendel | `wendel@gmail.com` | Comunicação, Marketing Digital, Oratória | Primeiros socorros, Lógica de Programação, SQL |

Condições para a criação:

- O ambiente é `Development`. Em produção, as contas não são criadas.
- O catálogo já tem habilidades ativas quando a aplicação inicia. Em um banco novo, cadastre o catálogo e reinicie.
- Só são vinculadas as habilidades cujo nome existe no catálogo.
- Contas com e-mail já cadastrado não são alteradas.

Cada conta recebe 2 SkillCoins. O seeder não publica atividades, então publique ao menos uma para testar trocas e recomendações.

## Segurança

- Senhas armazenadas com hash (`PasswordHasher`).
- Token JWT (HMAC-SHA256) válido por 8 horas.
- Contas suspensas são recusadas mesmo com token ainda válido.
- Rotas administrativas conferem o papel no banco.
- Arquivos enviados são validados pelo conteúdo, não só pela extensão.

O Swagger fica habilitado também em produção, para permitir a validação do deploy.

## Respostas de erro

As regras de negócio retornam JSON com `status`, `mensagem` e, opcionalmente, `erros`. Códigos usados: 400, 401, 403, 404, 409 e 500. Erros de validação automática dos campos seguem o formato padrão do ASP.NET Core.

## Deploy

1. Crie um banco MySQL na nuvem. Se o provedor exigir, inclua `SslMode=Required` na conexão.
2. Aplique as migrations a partir da sua máquina:

```bash
dotnet ef database update --connection "SUA_CONEXAO_DE_NUVEM"
```

3. Crie um serviço web com o `Dockerfile` do projeto. A porta vem de `PORT` (padrão 8080).
4. Defina as variáveis de ambiente da tabela acima, inclusive as do administrador.
5. Entre como administrador e cadastre o catálogo.
6. Valide pelo roteiro abaixo.

## Roteiro de validação (Swagger ou Postman)

| Passo | Chamada | Esperado |
|---|---|---|
| 1 | `GET /api/categorias` | 200 com habilidades |
| 2 | `POST /api/auth/cadastro` (contas A e B) com `nome`, `email`, `senha`, `ensina`, `aprende` | 201 e 2 SkillCoins cada |
| 3 | A: `POST /api/atividades` (1 hora) | 201 |
| 4 | B: `POST /api/trocas` com `atividadeId` | 201 |
| 5 | A: `PUT /api/trocas/{id}/aceitar` com `dataHora` futura | 204 |
| 6 | A e B: `PUT /api/trocas/{id}/concluir` | 204 |
| 7 | `GET /api/carteira` | A com 3, B com 1 |
| 8 | B: `POST /api/trocas/{id}/avaliacao` | 201 |
| 9 | `GET /api/perfis/{id}/avaliacoes` | 200 com `avaliadorId` e `avaliadorNome` |
| 10 | `GET /api/carteira` sem token | 401 |

### Registro da validação

| Data | Ambiente | URL | Resultado |
|---|---|---|---|
| _preencher_ | Local | | |
| _preencher_ | Produção | | |

## Testes automatizados

```bash
dotnet test Habilia.slnx
```

Os testes de integração verificam o retorno 401 em rotas protegidas e precisam da configuração e do banco disponíveis. Vários testes unitários validam lógica escrita no próprio teste, portanto não garantem o comportamento do sistema.

## Monitoramento

Erros não tratados são registrados no log com método e caminho. Após o deploy, acompanhe os logs da plataforma.

## Pendências técnicas conhecidas

1. **`database/baseline_ef.sql` incompleto:** contém só a primeira migration. Não o use para criar o banco.
2. **Catálogo sem carga automática:** um banco novo começa sem categorias e habilidades. A carga por script é manual.
3. **Avaliações ocultas:** a marcação é gravada, mas a consulta de avaliações ainda as exibe.
4. **Rota alternativa de análise:** `/api/admin/habiliaverify/{id}/analisar` não aplica as validações da rota principal. Use `/api/habiliaverify/{id}/analise`.
5. **`CompatibilidadeService` sem uso:** a compatibilidade exibida é calculada na interface.