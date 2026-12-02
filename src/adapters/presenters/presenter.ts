import type {
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
  SetBudgetOutput,
} from '../../application/dto.ts';

/** Turns the output DTOs of the use cases into the text shown to the user. */
export interface Presenter {
  budgetSet(output: SetBudgetOutput): string;
  expenseRegistered(output: RegisterExpenseOutput): string;
  expenseList(output: ListExpensesOutput): string;
  monthlySummary(output: MonthlySummaryOutput): string;
  error(message: string): string;
}

export type OutputFormat = 'text' | 'json';
