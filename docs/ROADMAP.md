# KoinéFlow: roadmap e plano de ação do monorepo

Data da análise: 29/12/2026. Base: `koineflow-frontend` no commit `7485289` e o `guide.md`.

**Situação:** F0 implementada em 29/12/2026; falta o primeiro push, que roda o CI. Próxima fase: F1.

## 1. Resumo

- O `guide.md` é um documento pedagógico. Ele define o que o produto faz, mas não define stack, API nem banco. As escolhas técnicas abaixo são recomendações derivadas dele e do código do front.
- O front já tem as telas do ciclo diário (Hub, Aquecimento, Leitor, Revisão, Login), mas tudo vem de mocks síncronos. Não há HTTP nem persistência.
- O objetivo do roadmap é o ciclo diário completo com dados reais: aquecer, ler, marcar palavras, revisar com FSRS e ver o progresso no Hub.
- São 7 fases até a publicação (F0 a F6). A trilha curricular, os jogos e a Septuaginta vêm depois.

## 2. Diagnóstico do front antes da F0

### O que está bom e será reaproveitado

- Todas as telas, o design system em SCSS, os logos e a imagem de aquecimento.
- Os modelos em `*.models.ts`, que já descrevem quase todo o contrato da API.
- A separação entre página (busca dados) e view (exibe). Só páginas e serviços mudam para falar com a API.
- Os 14 testes, todos passando.

### O que precisa de correção

| # | Problema | Onde | Fase |
|---|---|---|---|
| 1 | O build de produção falha: o SCSS do Hub tem 9,94 kB e o limite é 8 kB | `hub-page.component.ts` | F0 |
| 2 | Marcações de palavras se perdem ao sair do leitor | `guided-reader-page.component.ts` | F3 |
| 3 | Notas da revisão ficam só em memória | `review.service.ts` | F4 |
| 4 | Respostas do aquecimento são descartadas | `warmup-page.component.ts` | F5 |
| 5 | Qualquer pessoa abre o Hub sem login; "Voltar à Plataforma" não encerra a sessão | `app.routes.ts`, Hub | F2 |
| 6 | A pronúncia escolhida no cadastro não chega às telas; Hub e Leitor têm estados próprios, e Aquecimento e Revisão usam sempre Koinê | vários | F2 |
| 7 | IDs de sessão e lição fixos no código (`john-1-1-5`, `daily-fsrs-1`, `daily-circling-1`) | rotas, Hub, páginas | F3 a F5 |
| 8 | O XP é calculado no navegador | Aquecimento, Revisão | F4 e F5 |
| 9 | O áudio é simulado por um timer; não existe nenhum arquivo de som | Leitor, Revisão, Hub | F6 |
| 10 | Os mocks se contradizem: 98% de cobertura no Hub e 91% no Leitor para a mesma leitura; 12 revisões no Hub e 4 cartões na sessão | mocks | F5 |

### Os números do guide conferem?

Calculei a partir do MorphGNT/SBLGNT (137.554 palavras, 5.461 lemas, 7.927 versículos):

| Faixa | Guide | Corpus real |
|---|---|---|
| 50 ou mais ocorrências | ~310 palavras, ~70% do texto | 309 lemas, **79,8%** do texto |
| Versículos lidos com essa faixa | 500+ | **511** |
| 10 ou mais ocorrências | 1.000 palavras, 80 a 85% | 1.125 lemas, **91,9%** |
| 6 ou mais ocorrências | ~2.000 palavras, ~50% dos versículos | 1.630 lemas, **48,5%** dos versículos |

O guide é conservador na cobertura. O medidor "Seu alcance no Novo Testamento" deve ser calculado pelo corpus, não copiado do guide.

## 3. Arquitetura recomendada

```text
koineflow/
├─ apps/
│  ├─ web/            Angular 21 (o koineflow-frontend atual)
│  └─ api/            NestJS 12
├─ packages/
│  └─ contracts/      Tipos e validações usados pelos dois lados
├─ data/              Corpus de origem e conteúdo editorial em português
├─ docs/              guide.md e este roadmap
└─ package.json       npm workspaces
```

| Decisão | Escolha | Motivo |
|---|---|---|
| Linguagem do back | TypeScript | O front já é TypeScript; os contratos são escritos uma vez só |
| Framework | NestJS 12 | Módulos e injeção de dependência parecidos com os do Angular |
| Gerenciador | npm workspaces | O projeto já usa npm; Nx ou Turborepo não se pagam com dois apps |
| Banco | PostgreSQL | Dados relacionais: corpus, progresso e histórico |
| Banco local | PGlite (Postgres embutido) | Esta máquina não tem Docker, e a virtualização está desabilitada |
| Acesso ao banco | Drizzle | Funciona com PGlite e com Postgres comum usando o mesmo esquema |
| Repetição espaçada | `ts-fsrs`, executado na API | Implementação pronta do FSRS; retenção desejada de 0,90 |
| Login | Cookie `httpOnly` com sessão no banco | O token não fica acessível ao JavaScript da página |
| Front e API em desenvolvimento | Proxy `/api` do Angular | Evita CORS e mantém o cookie na mesma origem |

**Já testado em um protótipo descartável:** instalação única com Angular 21.2.28, NestJS 12.8 e TypeScript 5.9.3; build de desenvolvimento e 14 testes do front dentro de `apps/web`; Angular e API importando `contracts`; API respondendo com PGlite, Drizzle e `ts-fsrs`.

**Ainda não testado:** o proxy com a API no ar, o CLI do Nest, os testes automatizados da API e o deploy.

**Requisito:** Node 24 ou superior, exigido pelo `ts-fsrs` 6. A máquina tem o 26.

## 4. Modelo de dados

**Corpus (somente leitura):** `verse`, `token` (forma, lema, classe, análise morfológica), `lemma` (frequência no NT).

**Conteúdo editorial:** `lemma_gloss` (tradução, pista, nota, transliterações), `lesson`, `warmup_exercise`, `audio_asset`.

**Estudante:** `user` (pronúncia, fuso horário), `session`, `lemma_knowledge`, `review_item` (estado FSRS), `review_log`, `study_day`, `xp_event`.

Regras do guide que afetam o modelo:

1. **O que se revisa é a palavra, não a frase.** Cada `review_item` aponta para várias frases, que se alternam para evitar decoreba (5 a 6 por raiz). Hoje o mock prende cada cartão a uma única frase.
2. **Lema e forma são campos separados.** O `lexiconId` atual mistura os dois: `logos` é lema, `egeneto` é forma flexionada.
3. **Marcar na leitura não é revisar.** "Não sei" e "Difícil" colocam a palavra na fila. "Familiar" e "Dominada" só a registram como conhecida. Apenas a tela de Revisão gera nota FSRS.
4. **Nota gramatical só após três contextos.** Exige contar em quantos textos o estudante já viu cada estrutura.
5. **Nomes próprios e palavras de ocorrência única** ficam fora da fila quando a Septuaginta entrar.

## 5. API do ciclo diário

| Método e rota | Uso | Fase |
|---|---|---|
| `POST /api/auth/signup`, `signin`, `signout` | Conta e sessão | F2 |
| `GET` e `PATCH /api/me` | Perfil, pronúncia, fuso horário | F2 |
| `GET /api/lessons/:id` | Lição com a cobertura calculada para o estudante | F3 |
| `POST /api/lessons/:id/ratings` | Marcação de palavra na leitura | F3 |
| `POST /api/lessons/:id/complete` | Conclui a leitura | F3 |
| `GET /api/reviews/today` | Fila de revisão do dia | F4 |
| `POST /api/reviews/:itemId/grade` | Nota de 1 a 4; devolve a próxima data | F4 |
| `GET /api/warmups/today`, `POST /api/warmups/:id/answers` | Aquecimento | F5 |
| `GET /api/hub` | Roteiro do dia e métricas | F5 |

O servidor calcula XP, sequência de dias e agendamento. Os envios de marcação, nota e resposta levam um identificador único, para que um reenvio não conte duas vezes.

## 6. Roadmap

### F0. Fundação do monorepo (implementada)

1. Mover o `.git` de `koineflow-frontend` para a raiz, preservando o histórico. No teste, os 67 arquivos movidos sem alteração foram reconhecidos como renomeação.
2. Mover o app para `apps/web` e o `guide.md` para `docs/`.
3. Levar `.vscode`, `.editorconfig`, `.prettierrc` e `.gitignore` para a raiz e ajustar os caminhos. Atenção: `.vscode/mcp.json` está versionado, mas é ignorado pelo `.gitignore`; sem uma exceção, ele some do repositório na mudança.
4. Criar o `package.json` raiz com os workspaces e os comandos `dev`, `build` e `test`.
5. Corrigir o build de produção dividindo o Hub em componentes (menu lateral, roteiro, prévia, métricas), sem aumentar o limite.
6. Criar o CI no GitHub Actions: formatação, testes e build.

**Pronto quando:** `npm ci`, `npm run build` e `npm test` passam na raiz, e `git log --follow` mostra o histórico anterior.

**Observações da implementação:**

- O Hub foi dividido em seis componentes, sem mudança visual.
- No Windows, o Vitest falha se o terminal estiver em `c:\` minúsculo, como o VS Code pode abrir. O `npm test` contorna isso em `apps/web/scripts/test.mjs`; chamar `ng test` direto ainda falha nesse caso.
- Aquecimento, Revisão, Leitor e o modal de palavra ainda passam do limite de aviso de SCSS (4 kB), mas estão abaixo do limite de erro (8 kB).

### F1. Esqueleto da API

1. Criar `packages/contracts` a partir dos `*.models.ts`, com validação em Zod.
2. Criar `apps/api` com configuração por ambiente, tratamento de erros e `GET /api/health`.
3. Configurar Drizzle, migrações e PGlite; aceitar `DATABASE_URL` para um Postgres comum.
4. Configurar os testes da API, cada um com um banco limpo em memória.
5. Configurar o proxy e fazer `npm run dev` subir front e API juntos.

**Pronto quando:** o front consulta `/api/health` pelo proxy, e um teste da API roda no CI.

### F2. Contas e preferências

1. Implementar cadastro, login e logout, com hash de senha e limite de tentativas.
2. Tornar o `AuthService` assíncrono e adicionar proteção de rotas e mensagens de erro.
3. Criar um serviço único de preferências para a pronúncia, usado por todas as telas.
4. Esconder "Continuar com Google" e "Esqueci minha senha" até existirem de verdade.

**Pronto quando:** a sessão sobrevive a um F5, `/hub` sem login leva a `/signin`, e a pronúncia escolhida vale em todas as telas.

### F3. Corpus e leitura guiada

1. Criar o importador do MorphGNT, que pode ser executado mais de uma vez sem duplicar dados.
2. Migrar João 1:1–5 do mock para o banco, ligando cada palavra ao lema.
3. Calcular a cobertura por estudante e gravar as marcações.
4. Adicionar estados de carregamento e erro ao leitor.

**Pronto quando:** as contagens importadas batem com a seção 2, e uma palavra marcada continua marcada após recarregar.

### F4. Revisão FSRS em contexto

1. Criar `review_item` a partir das marcações.
2. Montar a fila do dia e aplicar o FSRS a cada nota, com histórico.
3. Exibir os intervalos reais nos botões, no lugar dos textos fixos.
4. Alternar as frases de cada palavra, começando pelo formato de lacuna semântica.

**Pronto quando:** uma palavra marcada na leitura aparece na revisão, e a nota muda a próxima data. Testes com relógio controlado cobrem as quatro notas.

### F5. Aquecimento e Hub reais (MVP)

1. Gravar as respostas do aquecimento e remover o início forçado no exercício 4.
2. Calcular XP, minutos, sequência de dias no fuso do estudante e alcance no NT.
3. Trocar os IDs fixos pelas sessões do dia.
4. Remover os mocks de produção; mantê-los apenas nos testes.

**Pronto quando:** uma conta nova completa os três passos, e todos os números do Hub vêm do banco.

### F6. Áudio e publicação

1. Produzir ou contratar o áudio e sincronizá-lo por versículo, começando pela pronúncia Koinê.
2. Trocar o timer por um player real.
3. Publicar front, API e Postgres, com backup e monitoramento de erros.
4. Implementar recuperação de senha e login com Google.
5. Revisar segurança, acessibilidade e a página de créditos do corpus.

**Pronto quando:** o ciclo diário funciona no endereço público, em computador e celular.

### Depois do MVP

| Ordem | Entrega | Seção do guide |
|---|---|---|
| 1 | Trilha dos módulos 0 a 5, com desbloqueio por vocabulário | 4 |
| 2 | Demais formatos de cartão: flexão, blocos sintáticos, variação múltipla | 6 |
| 3 | Pílulas gramaticais após três contextos | 3 e 5 |
| 4 | Dinâmicas: reconstrução de frases, cenas em sequência, história ramificada, leilão | 5 |
| 5 | Módulo ponte para a Septuaginta | 8 |

## 7. Riscos

| Risco | Como tratar |
|---|---|
| **O conteúdo é o maior gargalo.** O corpus traz texto e morfologia, mas não traz tradução em português, pistas, transliteração nem áudio | Começar pelos 309 lemas mais frequentes, que cobrem 79,8% do texto. Rascunhos podem ser gerados por IA, mas alguém que saiba grego precisa revisar |
| Poucos textos com 95% de cobertura para iniciantes: só 688 versículos atingem isso com os 309 lemas | Selecionar versículos pelo corpus e escrever micro-histórias para os módulos iniciais |
| Licenças: SBLGNT é CC BY 4.0; a análise do MorphGNT é CC BY-SA 3.0, que exige crédito e a mesma licença em adaptações | Manter o corpus separado do conteúdo editorial, exibir os créditos e confirmar as obrigações antes de um lançamento comercial |
| PGlite é mais limitado que um servidor Postgres | Usar só em desenvolvimento e testes; rodar as migrações em um Postgres comum no CI |

## 8. Decisões

**Tomadas em 29/12/2026:**

- Back-end em NestJS com PostgreSQL.
- Manter o repositório atual do GitHub, com o histórico, renomeado de `koineflow-frontend` para `koineflow`. A renomeação é feita no site, antes do primeiro push.

**Pendentes:**

| Decisão | Recomendação | Necessária para |
|---|---|---|
| Quem revisa o conteúdo em grego | A definir | F3 |
| Origem do áudio | A definir | F6 |
| Hospedagem | A definir | F6 |
