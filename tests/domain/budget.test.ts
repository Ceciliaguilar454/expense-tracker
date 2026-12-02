import { describe, expect, it } from 'vitest';
import { Budget } from '../../src/domain/budget.ts';
import { BudgetStatus, evaluateBudget } from '../../src/domain/budget-status.ts';
import { ALERT_THRESHOLD_PERCENT } from '../../src/domain/business-rules.ts';
import { InvalidBudgetError } from '../../src/domain/errors.ts';

describe('Budget entity', () => {
  it('rejects a budget that is not greater than zero', () => {
    expect(() => Budget.create('salud', 0)).toThrow(InvalidBudgetError);
  });
});

describe('evaluateBudget', () => {
  const budget = 100_000; // 1000 Bs in cents
  const threshold = budget * (ALERT_THRESHOLD_PERCENT / 100);

  it('returns OK below the alert threshold', () => {
    expect(evaluateBudget(threshold - 1, budget)).toBe(BudgetStatus.OK);
  });

  it('returns CERCA DEL LÍMITE exactly at the threshold and up to 100 %', () => {
    expect(evaluateBudget(threshold, budget)).toBe(BudgetStatus.NEAR_LIMIT);
    expect(evaluateBudget(budget, budget)).toBe(BudgetStatus.NEAR_LIMIT);
  });

  it('returns EXCEDIDO above 100 %', () => {
    expect(evaluateBudget(budget + 1, budget)).toBe(BudgetStatus.EXCEEDED);
  });

  it('returns SIN PRESUPUESTO when the category has no budget', () => {
    expect(evaluateBudget(5000, null)).toBe(BudgetStatus.NO_BUDGET);
  });
});
