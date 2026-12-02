import { ALERT_THRESHOLD_PERCENT } from './business-rules.ts';

export const BudgetStatus = {
  OK: 'OK',
  NEAR_LIMIT: 'CERCA DEL LÍMITE',
  EXCEEDED: 'EXCEDIDO',
  NO_BUDGET: 'SIN PRESUPUESTO',
} as const;

export type BudgetStatus = (typeof BudgetStatus)[keyof typeof BudgetStatus];

/**
 * Compares what was spent in a month with the budget of the category.
 * - more than 100 % → EXCEDIDO
 * - otherwise, at or above the alert threshold → CERCA DEL LÍMITE
 * - otherwise → OK; without a budget → SIN PRESUPUESTO
 */
export function evaluateBudget(spentCents: number, budgetCents: number | null): BudgetStatus {
  if (budgetCents === null) return BudgetStatus.NO_BUDGET;
  if (spentCents > budgetCents) return BudgetStatus.EXCEEDED;
  if (spentCents * 100 >= budgetCents * ALERT_THRESHOLD_PERCENT) return BudgetStatus.NEAR_LIMIT;
  return BudgetStatus.OK;
}
