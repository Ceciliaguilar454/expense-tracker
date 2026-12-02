import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryBudgetRepository } from '../../src/adapters/repositories/in-memory-budget-repository.ts';
import { InMemoryExpenseRepository } from '../../src/adapters/repositories/in-memory-expense-repository.ts';
import { ListExpenses } from '../../src/application/use-cases/list-expenses.ts';
import { MonthlySummary } from '../../src/application/use-cases/monthly-summary.ts';
import { RegisterExpense } from '../../src/application/use-cases/register-expense.ts';
import { SetBudget } from '../../src/application/use-cases/set-budget.ts';
import { ALERT_THRESHOLD_PERCENT, MAX_EXPENSE_AMOUNT } from '../../src/domain/business-rules.ts';
import { InvalidAmountError } from '../../src/domain/errors.ts';
import { FixedClock, SequentialIds } from '../helpers.ts';

describe('use cases with the in-memory repositories', () => {
  let expenses: InMemoryExpenseRepository;
  let budgets: InMemoryBudgetRepository;
  let setBudget: SetBudget;
  let register: RegisterExpense;

  // Budget sized so that one expense of the maximum amount is exactly 100 %.
  const budget = MAX_EXPENSE_AMOUNT;

  beforeEach(() => {
    expenses = new InMemoryExpenseRepository();
    budgets = new InMemoryBudgetRepository();
    setBudget = new SetBudget(budgets);
    register = new RegisterExpense(expenses, budgets, new FixedClock(), new SequentialIds());
  });

  const add = (amount: number, date = '2026-12-10', category = 'alimentacion') =>
    register.execute({ amount, category, date, description: 'test' });

  it('registers an expense without alert when the category has no budget', async () => {
    const result = await add(10);
    expect(result.alert).toBeNull();
    expect(result.budget).toBeNull();
    expect((await expenses.findByMonth('2026-12')).length).toBe(1);
  });

  it('includes CERCA DEL LÍMITE when the month total reaches the threshold', async () => {
    await setBudget.execute({ category: 'alimentacion', amount: budget });
    const result = await add((budget * ALERT_THRESHOLD_PERCENT) / 100);
    expect(result.alert).toBe('CERCA DEL LÍMITE');
  });

  it('includes EXCEDIDO when the month total goes over 100 % and still stores the expense', async () => {
    await setBudget.execute({ category: 'alimentacion', amount: budget });
    await add(budget);
    const result = await add(1);
    expect(result.alert).toBe('EXCEDIDO');
    expect((await expenses.findByMonth('2026-12')).length).toBe(2);
  });

  it('only adds expenses of the same category and month to the total', async () => {
    await setBudget.execute({ category: 'alimentacion', amount: budget });
    await add(budget, '2026-11-30'); // previous month
    await add(budget, '2026-12-01', 'salud'); // other category
    const result = await add(1);
    expect(result.monthTotal).toBe(1);
    expect(result.alert).toBeNull();
  });

  it('does not store an invalid expense', async () => {
    await expect(add(0)).rejects.toThrow(InvalidAmountError);
    expect((await expenses.findByMonth('2026-12')).length).toBe(0);
  });

  it('lets the budget be changed later', async () => {
    await setBudget.execute({ category: 'salud', amount: 200 });
    await setBudget.execute({ category: 'salud', amount: 300 });
    expect((await budgets.findByCategory('salud'))?.amountCents).toBe(30_000);
  });

  it('lists the expenses of a month with an optional category filter', async () => {
    await add(10, '2026-12-01');
    await add(20, '2026-12-02', 'transporte');
    await add(30, '2026-11-02');
    const list = new ListExpenses(expenses);
    expect((await list.execute({ month: '2026-12' })).expenses.length).toBe(2);
    const filtered = await list.execute({ month: '2026-12', category: 'transporte' });
    expect(filtered.expenses.map((e) => e.amount)).toEqual([20]);
    expect(filtered.total).toBe(20);
  });

  it('builds the monthly summary with spent, budget, remaining and status', async () => {
    await setBudget.execute({ category: 'alimentacion', amount: budget });
    await add(budget / 4);
    const summary = await new MonthlySummary(expenses, budgets).execute({ month: '2026-12' });
    expect(summary.categories).toHaveLength(5);
    const food = summary.categories.find((c) => c.category === 'alimentacion');
    expect(food).toEqual({
      category: 'alimentacion',
      spent: budget / 4,
      budget,
      remaining: (budget * 3) / 4,
      status: 'OK',
    });
    expect(summary.categories.find((c) => c.category === 'salud')?.status).toBe('SIN PRESUPUESTO');
  });
});
