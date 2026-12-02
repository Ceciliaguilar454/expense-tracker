import { Budget } from '../../domain/budget.ts';
import { fromCents } from '../../domain/money.ts';
import type { SetBudgetInput, SetBudgetOutput } from '../dto.ts';
import type { BudgetRepository } from '../ports/budget-repository.ts';

/** Use case 1: defines (or changes) the monthly budget of a category. */
export class SetBudget {
  private readonly budgets: BudgetRepository;

  constructor(budgets: BudgetRepository) {
    this.budgets = budgets;
  }

  async execute(input: SetBudgetInput): Promise<SetBudgetOutput> {
    const budget = Budget.create(input.category, input.amount);
    await this.budgets.save(budget);
    return { category: budget.category, amount: fromCents(budget.amountCents) };
  }
}
