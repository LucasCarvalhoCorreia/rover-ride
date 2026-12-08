# Rover Ride — Suíte de Testes E2E (Playwright + TypeScript)

Suíte de testes automatizados **End-to-End (E2E)** em abordagem **caixa-preta** para o **Rover Ride**, um totem de autoatendimento (kiosk) para locação de rovers na Lua.

O projeto cobre desde a especificação de requisitos em **Gherkin declarativo** até a automação com **Playwright**, manipulação isolada de massa em **PostgreSQL (Supabase)** via **Kysely**, dados dinâmicos com **Faker** e execução contínua no **GitHub Actions**.

---

## Destaques técnicos

- **Arquitetura PCOM (Page Component Object Model):** Page Objects por tela e componentes reutilizáveis (`Header`, `InactivityModal`, `ReceiptTicket`) injetados pela fixture `{ app }`.
- **Massa isolada e determinística:** preparação e limpeza direta no PostgreSQL/Supabase via **Kysely** (`db.ts`), com passaportes e códigos únicos gerados com **Faker** para execução paralela sem interferência entre testes.
- **Controle de relógio (`page.clock`):** validação de regras temporais (inatividade após 75 s / 90 s e retorno automático do recibo em 60 s) sem esperas reais.
- **Rastreabilidade completa:** 15 cenários (`@N01` a `@N12` + bônus `@B1` a `@B3`) documentados em `docs/kiosk/` e vinculados aos testes por tags.
- **CI/CD:** pipeline no GitHub Actions com validação de sintaxe em PRs, regressão agendada contra ambiente remoto (Vercel) e publicação de relatórios HTML/JUnit e traces de falha.

---

## Cobertura automatizada (15 cenários)

| Arquivo | Tags | O que valida |
|---|---|---|
| `catalog.spec.ts` | `@N01`, `@N02` | Ordenação crescente dos 10 rovers por diária e exibição de rover reservado como `Indisponível` |
| `days.spec.ts` | `@N03` | Seleção inicial de 1 diária e cálculo de totais para 1, 2 e 3 diárias |
| `receipt.spec.ts` | `@N04`, `@B2` | Recibo completo (passaporte em maiúsculas, sem e-mail/nascimento) e retorno automático após 60 s |
| `customer-data.spec.ts` | `@N05`–`@N09` | Indisponibilidade pós-reserva, idade mínima (18 anos), valores-limite, passaporte duplicado e concorrência |
| `lookup.spec.ts` | `@N10`–`@N12`, `@B3` | Consulta por código/passaporte (case-insensitive e trim), campo obrigatório, reserva cancelada/parcial e prioridade de código |
| `inactivity.spec.ts` | `@B1` | Aviso `"Ainda está aí?"` após 75 s e retorno ao início após 15 s sem resposta |

---

## Estrutura do projeto

```text
rover-ride/
├── .github/workflows/
│   └── tests.yml              # Pipeline CI/CD (validate, check-env, regression)
├── docs/
│   ├── arquitetura.md         # Arquitetura técnica da suíte
│   └── kiosk/                 # Especificações Gherkin por funcionalidade
├── output/                    # Relatórios e evidências PNG da execução exploratória com IA
├── playwright/
│   ├── e2e/                   # Specs E2E (*.spec.ts)
│   └── support/               # Fixture { app }, Page Objects, db.ts (Kysely), helpers e types
├── .env.example               # Modelo de variáveis de ambiente
├── playwright.config.ts       # Configuração central do Playwright
└── README.md                  # Este guia
```

---

## Pré-requisitos

- **Node.js** `>= 20.12` (necessário para `process.loadEnvFile()`; CI usa Node 24)
- **npm** ou **Yarn** (v1)
- Aplicação **Rover Ride** em execução local (`http://localhost:3000`) ou publicada na Vercel

---

## Instalação e configuração

1. Instale as dependências:

```bash
npm install
```

2. Instale o navegador Chromium do Playwright:

```bash
npx playwright install chromium
```

3. Crie o arquivo `.env` na raiz a partir do modelo:

```bash
cp .env.example .env
```

4. Preencha as variáveis no `.env` (ignorado pelo Git):

- `BASE_URL`: URL da aplicação alvo (ex.: `http://localhost:3000` ou `https://<seu-projeto>.vercel.app`)
- `DATABASE_URL`: string de conexão do **Session pooler** do Supabase (*Connect → Session pooler*)

> **Nota de CI:** no GitHub Actions, utilize sempre a string do **Session pooler** (IPv4) em `DATABASE_URL`, pois os runners não possuem conectividade IPv6 para conexão direta (`db.<ref>.supabase.co`).

---

## Como rodar a suíte

Listar todos os testes sem abrir o navegador:

```bash
npx playwright test --list
```

Executar toda a suíte:

```bash
npx playwright test
```

Executar um cenário específico pela tag (ex.: `@N06`):

```bash
npx playwright test --grep @N06
```

Executar um arquivo específico:

```bash
npx playwright test playwright/e2e/catalog.spec.ts
```

Abrir a interface interativa do Playwright:

```bash
npx playwright test --ui
```

Abrir o relatório HTML após a execução:

```bash
npx playwright show-report reports/html
```

---

## Integração contínua (GitHub Actions)

O workflow [.github/workflows/tests.yml](.github/workflows/tests.yml) executa:

- `validate`: em `push` e `pull_request` (`main` / `master`), validando dependências e sintaxe com `npx playwright test --list`.
- `check-env` + `regression`: diariamente às 07:00 BRT (`0 10 * * *` UTC) ou sob demanda via **Run workflow**, publicando relatório HTML, JUnit e evidências em `test-results/`.

Em **Settings → Secrets and variables → Actions** no GitHub:

- **Variable:** `BASE_URL`
- **Secret:** `DATABASE_URL`
