import type { Category } from '../../domain/category.ts';
import type { Expense } from '../../domain/expense.ts';

/** Port: how the use cases read and store expenses, without knowing the storage. */
export interface ExpenseRepository {
  save(expense: Expense): Promise<void>;
  findByMonth(month: string, category?: Category): Promise<Expense[]>;
}
