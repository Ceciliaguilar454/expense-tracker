import { MAX_EXPENSE_AMOUNT } from './business-rules.ts';
import { parseDate } from './calendar.ts';
import { type Category, parseCategory } from './category.ts';
import { FutureDateError, InvalidAmountError } from './errors.ts';
import { toCents } from './money.ts';

export interface ExpenseProps {
  id: string;
  amountCents: number;
  category: Category;
  date: string; // YYYY-MM-DD
  description: string;
}

export interface NewExpenseInput {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

/** An expense that always satisfies the business rules. */
export class Expense {
  readonly id: string;
  readonly amountCents: number;
  readonly category: Category;
  readonly date: string;
  readonly description: string;

  private constructor(props: ExpenseProps) {
    this.id = props.id;
    this.amountCents = props.amountCents;
    this.category = props.category;
    this.date = props.date;
    this.description = props.description;
  }

  /**
   * Creates a new expense and enforces its rules:
   * amount > 0 and ≤ maximum, a valid category and a date that is not in the future.
   */
  static create(input: NewExpenseInput, today: string): Expense {
    if (!Number.isFinite(input.amount) || input.amount <= 0) {
      throw new InvalidAmountError('El monto del gasto debe ser mayor que cero.');
    }
    if (input.amount > MAX_EXPENSE_AMOUNT) {
      throw new InvalidAmountError(
        `El monto ${input.amount} Bs supera el máximo permitido por gasto (${MAX_EXPENSE_AMOUNT} Bs).`,
      );
    }
    const category = parseCategory(input.category);
    const date = parseDate(input.date);
    if (date > today) {
      throw new FutureDateError(
        `La fecha ${date} es futura. Solo se pueden registrar gastos hasta hoy (${today}).`,
      );
    }
    return new Expense({
      id: input.id,
      amountCents: toCents(input.amount),
      category,
      date,
      description: input.description.trim(),
    });
  }

  /** Rebuilds an expense that was already validated and stored. */
  static restore(props: ExpenseProps): Expense {
    return new Expense(props);
  }
}
