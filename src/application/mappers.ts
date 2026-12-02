import type { Expense } from '../domain/expense.ts';
import { fromCents } from '../domain/money.ts';
import type { ExpenseDto } from './dto.ts';

export function toExpenseDto(expense: Expense): ExpenseDto {
  return {
    id: expense.id,
    amount: fromCents(expense.amountCents),
    category: expense.category,
    date: expense.date,
    description: expense.description,
  };
}
