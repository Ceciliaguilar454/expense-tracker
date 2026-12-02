import type {
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
  SetBudgetOutput,
} from '../../application/dto.ts';
import type { Presenter } from './presenter.ts';

/** JSON format: the same data, ready for other programs. */
export class JsonPresenter implements Presenter {
  private readonly owner: string;

  constructor(owner: string) {
    this.owner = owner;
  }

  private wrap(type: string, data: unknown): string {
    return JSON.stringify({ system: `Control de gastos de ${this.owner}`, type, data }, null, 2);
  }

  budgetSet(output: SetBudgetOutput): string {
    return this.wrap('budget-set', output);
  }

  expenseRegistered(output: RegisterExpenseOutput): string {
    return this.wrap('expense-registered', output);
  }

  expenseList(output: ListExpensesOutput): string {
    return this.wrap('expense-list', output);
  }

  monthlySummary(output: MonthlySummaryOutput): string {
    return this.wrap('monthly-summary', output);
  }

  error(message: string): string {
    return this.wrap('error', { message });
  }
}
