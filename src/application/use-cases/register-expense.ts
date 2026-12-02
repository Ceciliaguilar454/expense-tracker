import { BudgetStatus, evaluateBudget } from '../../domain/budget-status.ts';
import { ALERT_THRESHOLD_PERCENT } from '../../domain/business-rules.ts';
import { monthOf } from '../../domain/calendar.ts';
import { Expense } from '../../domain/expense.ts';
import { fromCents } from '../../domain/money.ts';
import type { RegisterExpenseInput, RegisterExpenseOutput } from '../dto.ts';
import { toExpenseDto } from '../mappers.ts';
import type { BudgetRepository } from '../ports/budget-repository.ts';
import type { ExpenseRepository } from '../ports/expense-repository.ts';
import type { Clock, IdGenerator } from '../ports/system-ports.ts';

/**
 * Use case 2: registers an expense. It is always stored when it is valid;
 * the answer carries an alert when the month total of its category reaches
 * the alert threshold (CERCA DEL LÍMITE) or goes over 100 % (EXCEDIDO).
 */
export class RegisterExpense {
  private readonly expenses: ExpenseRepository;
  private readonly budgets: BudgetRepository;
  private readonly clock: Clock;
  private readonly ids: IdGenerator;

  constructor(
    expenses: ExpenseRepository,
    budgets: BudgetRepository,
    clock: Clock,
    ids: IdGenerator,
  ) {
    this.expenses = expenses;
    this.budgets = budgets;
    this.clock = clock;
    this.ids = ids;
  }

  async execute(input: RegisterExpenseInput): Promise<RegisterExpenseOutput> {
    const expense = Expense.create({ id: this.ids.next(), ...input }, this.clock.today());

    const previous = await this.expenses.findByMonth(monthOf(expense.date), expense.category);
    const monthTotalCents =
      previous.reduce((sum, e) => sum + e.amountCents, 0) + expense.amountCents;

    await this.expenses.save(expense);

    const budget = await this.budgets.findByCategory(expense.category);
    const budgetCents = budget ? budget.amountCents : null;
    const status = evaluateBudget(monthTotalCents, budgetCents);
    const alert =
      status === BudgetStatus.EXCEEDED || status === BudgetStatus.NEAR_LIMIT ? status : null;

    return {
      expense: toExpenseDto(expense),
      alert,
      monthTotal: fromCents(monthTotalCents),
      budget: budgetCents === null ? null : fromCents(budgetCents),
      usedPercent:
        budgetCents === null ? null : Math.round((monthTotalCents / budgetCents) * 1000) / 10,
      alertThresholdPercent: ALERT_THRESHOLD_PERCENT,
    };
  }
}
