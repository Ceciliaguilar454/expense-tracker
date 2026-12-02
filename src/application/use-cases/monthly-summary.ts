import { evaluateBudget } from '../../domain/budget-status.ts';
import { ALERT_THRESHOLD_PERCENT } from '../../domain/business-rules.ts';
import { parseMonth } from '../../domain/calendar.ts';
import { CATEGORIES } from '../../domain/category.ts';
import { fromCents } from '../../domain/money.ts';
import type { MonthlySummaryInput, MonthlySummaryOutput } from '../dto.ts';
import type { BudgetRepository } from '../ports/budget-repository.ts';
import type { ExpenseRepository } from '../ports/expense-repository.ts';

/** Use case 4: per category, total spent, budget, remaining and status for a month. */
export class MonthlySummary {
  private readonly expenses: ExpenseRepository;
  private readonly budgets: BudgetRepository;

  constructor(expenses: ExpenseRepository, budgets: BudgetRepository) {
    this.expenses = expenses;
    this.budgets = budgets;
  }

  async execute(input: MonthlySummaryInput): Promise<MonthlySummaryOutput> {
    const month = parseMonth(input.month);
    const expenses = await this.expenses.findByMonth(month);
    const budgets = await this.budgets.findAll();

    const categories = CATEGORIES.map((category) => {
      const spentCents = expenses
        .filter((e) => e.category === category)
        .reduce((sum, e) => sum + e.amountCents, 0);
      const budget = budgets.find((b) => b.category === category);
      const budgetCents = budget ? budget.amountCents : null;
      return {
        category,
        spent: fromCents(spentCents),
        budget: budgetCents === null ? null : fromCents(budgetCents),
        remaining: budgetCents === null ? null : fromCents(budgetCents - spentCents),
        status: evaluateBudget(spentCents, budgetCents),
      };
    });

    return {
      month,
      alertThresholdPercent: ALERT_THRESHOLD_PERCENT,
      categories,
      totalSpent: fromCents(expenses.reduce((sum, e) => sum + e.amountCents, 0)),
    };
  }
}
