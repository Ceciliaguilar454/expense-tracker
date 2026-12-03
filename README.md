# Expense Tracker — Clean Architecture

Command-line system to record personal expenses and watch a monthly budget per category.
It is organised with **Clean Architecture**: four layers whose dependencies only point inwards,
checked automatically in CI.

**Author:** Cecilia Susana Aguilar Rios · Ingeniería de Sistemas · Seminario
**Repository:** https://github.com/Ceciliaguilar454/expense-tracker

## Features

| #   | Use case                                                                             | Command                                                             |
| --- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| 1   | Set the monthly budget of a category (Bs, greater than zero; applies to every month) | `npm start -- presupuesto <category> <amount>`                      |
| 2   | Register an expense (amount, category, date, description)                            | `npm start -- gasto <amount> <category> <YYYY-MM-DD> <description>` |
| 3   | List the expenses of a month, optionally by category                                 | `npm start -- listar <YYYY-MM> [category]`                          |
| 4   | Monthly summary per category: spent, budget, remaining and status                    | `npm start -- resumen <YYYY-MM>`                                    |

Business rules (they live in `src/domain`):

- The amount must be greater than zero and not exceed **1000 Bs** per expense.
- The category must be one of: `alimentacion`, `transporte`, `educacion`, `salud`, `entretenimiento`.
- The date cannot be in the future.
- When an expense is registered, the month total of its category (including the new expense) is compared
  with the budget: above 100 % → `EXCEDIDO`; otherwise, at or above the **76 %** alert threshold →
  `CERCA DEL LÍMITE`. The expense is stored in both cases; without a budget there is no alert.
- The monthly summary shows `OK`, `CERCA DEL LÍMITE`, `EXCEDIDO` or `SIN PRESUPUESTO` per category.

The personalised values come from the author's ID card (last digit D1 = 6, second-to-last digit D2 = 9):
alert threshold = 70 + D1 = **76 %**, maximum amount = (D2 + 1) × 100 = **1000 Bs**.

## Requirements

| Tool    | Version                                                                         |
| ------- | ------------------------------------------------------------------------------- |
| Node.js | 24.19.0 (24.x required: it runs TypeScript directly and includes `node:sqlite`) |
| npm     | 11.17.0                                                                         |
| Git     | 2.46.2                                                                          |

Development dependencies (installed by `npm install`): TypeScript 6.0.3, Vitest 5.1.2, ESLint 10.16.0
with typescript-eslint, Prettier 3.10.1 and dependency-cruiser 18.9.0. There are no runtime dependencies.

## Installation

```bash
git clone https://github.com/Ceciliaguilar454/expense-tracker.git
cd expense-tracker
npm install
```

## Usage

```bash
npm start -- ayuda                                       # help
npm start -- presupuesto alimentacion 800                # use case 1
npm start -- gasto 120.50 alimentacion 2026-12-01 Market # use case 2
npm start -- listar 2026-12                              # use case 3
npm start -- listar 2026-12 alimentacion                 # use case 3 with filter
npm start -- resumen 2026-12                             # use case 4
npm start -- resumen 2026-12 --format=json               # JSON output
```

Business errors are shown as clear messages, for example
`ERROR: El monto 1500 Bs supera el máximo permitido por gasto (1000 Bs).`

## Configuration

No configuration is required: the defaults work out of the box. Optional environment variables:

| Variable              | Default                       | Description                                                     |
| --------------------- | ----------------------------- | --------------------------------------------------------------- |
| `EXPENSES_REPOSITORY` | `sqlite`                      | `sqlite` (persistent) or `memory` (data is lost on exit)        |
| `EXPENSES_DB_PATH`    | `data/expenses.db`            | SQLite file; the folder is created automatically                |
| `EXPENSES_FORMAT`     | `text`                        | Presenter format: `text` or `json` (the `--format` option wins) |
| `EXPENSES_OWNER`      | `Cecilia Susana Aguilar Rios` | Name shown in the report header                                 |

PowerShell example: `$env:EXPENSES_FORMAT="json"; npm start -- resumen 2026-12`

## Quality commands

| Command                                   | What it does                                                     |
| ----------------------------------------- | ---------------------------------------------------------------- |
| `npm test`                                | Runs the 23 tests (Vitest)                                       |
| `npm run format` / `npm run format:check` | Formats / checks formatting (Prettier)                           |
| `npm run lint`                            | Linter (ESLint + typescript-eslint)                              |
| `npm run typecheck`                       | Type check (`tsc --noEmit`)                                      |
| `npm run depcheck`                        | Verifies the dependency rule between layers (dependency-cruiser) |

GitHub Actions (`.github/workflows/ci.yml`) runs all of them on every push and pull request.

## Project structure

```
expense-tracker/
├── src/
│   ├── domain/            # 1. Entities and business rules (Expense, Budget, categories, alerts)
│   ├── application/       # 2. Use cases, DTOs and ports (repository interfaces, clock, ids)
│   ├── adapters/          # 3. CLI controller, text/JSON presenters, in-memory repositories
│   └── infrastructure/    # 4. Entry point, composition root, SQLite repositories, config
├── tests/                 # Unit and integration tests, by layer
├── docs/architecture.md   # Layer diagram
├── .github/workflows/     # CI pipeline
└── README.md
```

## Layer diagram

```mermaid
flowchart TB
    infra["4 · Infrastructure<br/>main.ts · container.ts · SQLite repositories · config"]
    adapters["3 · Interface adapters<br/>CliController · TextPresenter / JsonPresenter · in-memory repositories"]
    app["2 · Use cases<br/>SetBudget · RegisterExpense · ListExpenses · MonthlySummary · ports · DTOs"]
    domain["1 · Entities<br/>Expense · Budget · Category · business rules"]
    infra --> adapters --> app --> domain
```

More detail in [docs/architecture.md](docs/architecture.md).

## Sources

- Robert C. Martin, _Clean Architecture: A Craftsman's Guide to Software Structure and Design_, Prentice Hall, 2017.
- Robert C. Martin, "The Clean Architecture", The Clean Code Blog, 2012 — https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html
- Node.js documentation: SQLite (`node:sqlite`) — https://nodejs.org/api/sqlite.html
- Node.js documentation: Running TypeScript natively — https://nodejs.org/api/typescript.html
- Vitest documentation — https://vitest.dev
- dependency-cruiser documentation — https://github.com/sverweij/dependency-cruiser
- typescript-eslint documentation — https://typescript-eslint.io
- GitHub Actions documentation — https://docs.github.com/actions
