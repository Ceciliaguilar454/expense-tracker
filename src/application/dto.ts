/** Plain input and output objects of the use cases (no entities, no DB models). */

export interface SetBudgetInput {
  category: string;
  amount: number;
}

export interface SetBudgetOutput {
  category: string;
  amount: number;
}

export interface RegisterExpenseInput {
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface ExpenseDto {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface RegisterExpenseOutput {
  expense: ExpenseDto;
  /** 'CERCA DEL LÍMITE', 'EXCEDIDO' or null when there is no alert. */
  alert: string | null;
  monthTotal: number;
  budget: number | null;
  /** Percentage of the budget used in the month, or null without a budget. */
  usedPercent: number | null;
  alertThresholdPercent: number;
}

export interface ListExpensesInput {
  month: string;
  category?: string;
}

export interface ListExpensesOutput {
  month: string;
  category: string | null;
  expenses: ExpenseDto[];
  total: number;
}

export interface MonthlySummaryInput {
  month: string;
}

export interface CategorySummaryDto {
  category: string;
  spent: number;
  budget: number | null;
  remaining: number | null;
  status: string;
}

export interface MonthlySummaryOutput {
  month: string;
  alertThresholdPercent: number;
  categories: CategorySummaryDto[];
  totalSpent: number;
}
