import type { Budget } from '../../domain/budget.ts';
import type { Category } from '../../domain/category.ts';

/** Port: how the use cases read and store monthly budgets. */
export interface BudgetRepository {
  save(budget: Budget): Promise<void>;
  findByCategory(category: Category): Promise<Budget | null>;
  findAll(): Promise<Budget[]>;
}
