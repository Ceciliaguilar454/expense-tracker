import type { DatabaseSync } from 'node:sqlite';
import type { BudgetRepository } from '../../application/ports/budget-repository.ts';
import { Budget } from '../../domain/budget.ts';
import type { Category } from '../../domain/category.ts';

interface BudgetRow {
  category: string;
  amount_cents: number;
}

/** Persistent implementation: one row per category, replaced when it changes. */
export class SqliteBudgetRepository implements BudgetRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  async save(budget: Budget): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO budgets (category, amount_cents) VALUES (?, ?)
         ON CONFLICT(category) DO UPDATE SET amount_cents = excluded.amount_cents`,
      )
      .run(budget.category, budget.amountCents);
  }

  async findByCategory(category: Category): Promise<Budget | null> {
    const row = this.db.prepare('SELECT * FROM budgets WHERE category = ?').get(category) as
      | BudgetRow
      | undefined;
    return row ? Budget.restore(row.category as Category, row.amount_cents) : null;
  }

  async findAll(): Promise<Budget[]> {
    const rows = this.db.prepare('SELECT * FROM budgets').all() as unknown as BudgetRow[];
    return rows.map((row) => Budget.restore(row.category as Category, row.amount_cents));
  }
}
