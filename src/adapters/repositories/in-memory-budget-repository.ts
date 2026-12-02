import type { BudgetRepository } from '../../application/ports/budget-repository.ts';
import type { Budget } from '../../domain/budget.ts';
import type { Category } from '../../domain/category.ts';

/** Volatile implementation, used by the tests and by the "memory" mode. */
export class InMemoryBudgetRepository implements BudgetRepository {
  private readonly items = new Map<Category, Budget>();

  async save(budget: Budget): Promise<void> {
    this.items.set(budget.category, budget);
  }

  async findByCategory(category: Category): Promise<Budget | null> {
    return this.items.get(category) ?? null;
  }

  async findAll(): Promise<Budget[]> {
    return [...this.items.values()];
  }
}
