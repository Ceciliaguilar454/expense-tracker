# Layer diagram

Dependencies always point inwards: an outer layer may use an inner one, never the opposite.
The rule is checked automatically with `npm run depcheck` (dependency-cruiser).

```mermaid
flowchart TB
    subgraph L4["4 · Frameworks & drivers — src/infrastructure"]
        main["main.ts (entry point)"]
        container["container.ts (composition root)"]
        sqlite["SQLite repositories (node:sqlite)"]
        system["SystemClock, UuidGenerator, config"]
    end
    subgraph L3["3 · Interface adapters — src/adapters"]
        cli["CliController"]
        presenters["TextPresenter / JsonPresenter"]
        memory["In-memory repositories"]
    end
    subgraph L2["2 · Use cases — src/application"]
        usecases["SetBudget, RegisterExpense, ListExpenses, MonthlySummary"]
        ports["Ports: ExpenseRepository, BudgetRepository, Clock, IdGenerator"]
        dto["DTOs"]
    end
    subgraph L1["1 · Entities — src/domain"]
        entities["Expense, Budget, Category"]
        rules["Business rules, evaluateBudget, errors"]
    end

    L4 --> L3 --> L2 --> L1
    sqlite -. implements .-> ports
    memory -. implements .-> ports
```

```
src/
├── domain/            # 1. Entities and business rules (no imports from other layers)
├── application/       # 2. Use cases, DTOs and ports (repository interfaces)
├── adapters/          # 3. CLI controller, presenters, in-memory repositories
└── infrastructure/    # 4. Entry point, composition root, SQLite, clock, config
```
