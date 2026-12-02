import { type Category, parseCategory } from './category.ts';
import { InvalidBudgetError } from './errors.ts';
import { toCents } from './money.ts';

/** Monthly budget of a category. It applies to every month. */
export class Budget {
  readonly category: Category;
  readonly amountCents: number;

  private constructor(category: Category, amountCents: number) {
    this.category = category;
    this.amountCents = amountCents;
  }

  static create(category: string, amount: number): Budget {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new InvalidBudgetError('El presupuesto debe ser un monto en Bs mayor que cero.');
    }
    return new Budget(parseCategory(category), toCents(amount));
  }

  static restore(category: Category, amountCents: number): Budget {
    return new Budget(category, amountCents);
  }
}
