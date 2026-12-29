<div align="center">

<img src="apps/web/public/logo.svg" alt="" width="96" height="96">

# KoinéFlow

**Leia o Novo Testamento em grego, 15 minutos por dia.**

[![CI](https://github.com/LuizFTS/koineflow/actions/workflows/ci.yml/badge.svg)](https://github.com/LuizFTS/koineflow/actions/workflows/ci.yml)
![Angular 21](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![Node 24+](https://img.shields.io/badge/Node-24%2B-5FA04E?logo=nodedotjs&logoColor=white)

<img src="docs/images/hub.png" alt="Hub de estudos com o roteiro do dia, a prévia de João 1:1 e o progresso no Novo Testamento" width="860">

</div>

## O que é

O KoinéFlow ensina a **ler** grego koinê em vez de decifrá-lo palavra por palavra. Cada sessão diária tem três passos:

| Passo                      | O que o estudante faz                                                |
| -------------------------- | -------------------------------------------------------------------- |
| **1. Aquecimento visual**  | Associa frases curtas em grego a cenas ilustradas                    |
| **2. Leitura guiada**      | Lê um trecho bíblico e toca nas palavras difíceis para ver uma pista |
| **3. Fixação em contexto** | Revê essas palavras dentro de frases, com repetição espaçada (FSRS)  |

> [!NOTE]
> Projeto em desenvolvimento. As telas funcionam com dados de exemplo; a API, o login real e o áudio ainda serão implementados.

## Como rodar

Requer [Node.js](https://nodejs.org) 24 ou superior.

```bash
git clone https://github.com/LuizFTS/koineflow.git
cd koineflow
npm install
npm run dev
```

Abra <http://localhost:4200>.

## Comandos

| Comando          | O que faz                            |
| ---------------- | ------------------------------------ |
| `npm run dev`    | Inicia o ambiente de desenvolvimento |
| `npm test`       | Roda os testes                       |
| `npm run build`  | Gera o build de produção             |
| `npm run format` | Formata o código                     |

## Estrutura

```text
koineflow/
├─ apps/
│  └─ web/     Front-end em Angular
└─ docs/       Guia pedagógico e roadmap
```

A API em NestJS com PostgreSQL será adicionada em `apps/api`.

## Documentação

- [Roadmap](docs/ROADMAP.md): arquitetura, fases e decisões técnicas
- [Guia pedagógico](docs/guide.md): método de ensino e trilha curricular
