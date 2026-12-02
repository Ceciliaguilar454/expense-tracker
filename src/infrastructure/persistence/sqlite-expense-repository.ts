import type { DatabaseSync } from 'node:sqlite';
import type { ExpenseRepository } from '../../application/ports/expense-repository.ts';
import type { Category } from '../../domain/category.ts';
import { Expense } from '../../domain/expense.ts';

interface ExpenseRow {
  id: string;
  amount_cents: number;
  category: string;
  date: string;
  description: string;
}

/** Persistent implementation: the data stays in a SQLite file. */
export class SqliteExpenseRepository implements ExpenseRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  async save(expense: Expense): Promise<void> {
    this.db
      .prepare(
        'INSERT INTO expenses (id, amount_cents, category, date, description) VALUES (?, ?, ?, ?, ?)',
      )
      .run(expense.id, expense.amountCents, expense.category, expense.date, expense.description);
  }

  async findByMonth(month: string, category?: Category): Promise<Expense[]> {
    const rows = (category === undefined
      ? this.db.prepare('SELECT * FROM expenses WHERE substr(date, 1, 7) = ?').all(month)
      : this.db
          .prepare('SELECT * FROM expenses WHERE substr(date, 1, 7) = ? AND category = ?')
          .all(month, category)) as unknown as ExpenseRow[];
    return rows.map((row) =>
      Expense.restore({
        id: row.id,
        amountCents: row.amount_cents,
        category: row.category as Category,
        date: row.date,
        description: row.description,
      }),
    );
  }
}
