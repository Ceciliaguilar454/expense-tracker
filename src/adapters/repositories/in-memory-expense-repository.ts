import type { ExpenseRepository } from '../../application/ports/expense-repository.ts';
import type { Category } from '../../domain/category.ts';
import { monthOf } from '../../domain/calendar.ts';
import type { Expense } from '../../domain/expense.ts';

/** Volatile implementation, used by the tests and by the "memory" mode. */
export class InMemoryExpenseRepository implements ExpenseRepository {
  private readonly items: Expense[] = [];

  async save(expense: Expense): Promise<void> {
    this.items.push(expense);
  }

  async findByMonth(month: string, category?: Category): Promise<Expense[]> {
    return this.items.filter(
      (e) => monthOf(e.date) === month && (category === undefined || e.category === category),
    );
  }
}
