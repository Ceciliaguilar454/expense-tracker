import { CliController } from '../adapters/cli/cli-controller.ts';
import { JsonPresenter } from '../adapters/presenters/json-presenter.ts';
import { TextPresenter } from '../adapters/presenters/text-presenter.ts';
import { InMemoryBudgetRepository } from '../adapters/repositories/in-memory-budget-repository.ts';
import { InMemoryExpenseRepository } from '../adapters/repositories/in-memory-expense-repository.ts';
import type { BudgetRepository } from '../application/ports/budget-repository.ts';
import type { ExpenseRepository } from '../application/ports/expense-repository.ts';
import { ListExpenses } from '../application/use-cases/list-expenses.ts';
import { MonthlySummary } from '../application/use-cases/monthly-summary.ts';
import { RegisterExpense } from '../application/use-cases/register-expense.ts';
import { SetBudget } from '../application/use-cases/set-budget.ts';
import type { AppConfig } from './config.ts';
import { SqliteBudgetRepository } from './persistence/sqlite-budget-repository.ts';
import { openDatabase } from './persistence/sqlite-database.ts';
import { SqliteExpenseRepository } from './persistence/sqlite-expense-repository.ts';
import { SystemClock, UuidGenerator } from './system.ts';

/** Composition root: the only place where concrete classes are wired together. */
export function buildCli(config: AppConfig): CliController {
  let expenses: ExpenseRepository;
  let budgets: BudgetRepository;

  if (config.repository === 'memory') {
    expenses = new InMemoryExpenseRepository();
    budgets = new InMemoryBudgetRepository();
  } else {
    const db = openDatabase(config.databasePath);
    expenses = new SqliteExpenseRepository(db);
    budgets = new SqliteBudgetRepository(db);
  }

  const presenter =
    config.format === 'json'
      ? new JsonPresenter(config.ownerName)
      : new TextPresenter(config.ownerName);

  return new CliController(
    {
      setBudget: new SetBudget(budgets),
      registerExpense: new RegisterExpense(
        expenses,
        budgets,
        new SystemClock(),
        new UuidGenerator(),
      ),
      listExpenses: new ListExpenses(expenses),
      monthlySummary: new MonthlySummary(expenses, budgets),
    },
    presenter,
  );
}
