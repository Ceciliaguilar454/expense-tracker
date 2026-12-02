import { parseMonth } from '../../domain/calendar.ts';
import { parseCategory } from '../../domain/category.ts';
import { fromCents } from '../../domain/money.ts';
import type { ListExpensesInput, ListExpensesOutput } from '../dto.ts';
import { toExpenseDto } from '../mappers.ts';
import type { ExpenseRepository } from '../ports/expense-repository.ts';

/** Use case 3: lists the expenses of a month, optionally filtered by category. */
export class ListExpenses {
  private readonly expenses: ExpenseRepository;

  constructor(expenses: ExpenseRepository) {
    this.expenses = expenses;
  }

  async execute(input: ListExpensesInput): Promise<ListExpensesOutput> {
    const month = parseMonth(input.month);
    const category = input.category ? parseCategory(input.category) : undefined;
    const found = await this.expenses.findByMonth(month, category);
    const sorted = [...found].sort((a, b) => a.date.localeCompare(b.date));
    return {
      month,
      category: category ?? null,
      expenses: sorted.map(toExpenseDto),
      total: fromCents(sorted.reduce((sum, e) => sum + e.amountCents, 0)),
    };
  }
}
