import { describe, expect, it } from 'vitest';
import { MAX_EXPENSE_AMOUNT } from '../../src/domain/business-rules.ts';
import {
  FutureDateError,
  InvalidAmountError,
  InvalidCategoryError,
  InvalidDateError,
} from '../../src/domain/errors.ts';
import { Expense } from '../../src/domain/expense.ts';
import { TODAY } from '../helpers.ts';

const valid = {
  id: 'e1',
  amount: 50,
  category: 'alimentacion',
  date: '2026-12-10',
  description: 'Supermercado',
};

describe('Expense entity', () => {
  it('creates a valid expense and stores the amount in cents', () => {
    const expense = Expense.create(valid, TODAY);
    expect(expense.amountCents).toBe(5000);
    expect(expense.category).toBe('alimentacion');
  });

  it('rejects an amount of zero or less', () => {
    expect(() => Expense.create({ ...valid, amount: 0 }, TODAY)).toThrow(InvalidAmountError);
    expect(() => Expense.create({ ...valid, amount: -10 }, TODAY)).toThrow(InvalidAmountError);
  });

  it('accepts exactly the maximum amount and rejects anything above it', () => {
    expect(() => Expense.create({ ...valid, amount: MAX_EXPENSE_AMOUNT }, TODAY)).not.toThrow();
    expect(() => Expense.create({ ...valid, amount: MAX_EXPENSE_AMOUNT + 0.01 }, TODAY)).toThrow(
      InvalidAmountError,
    );
  });

  it('rejects a category that is not one of the five', () => {
    expect(() => Expense.create({ ...valid, category: 'viajes' }, TODAY)).toThrow(
      InvalidCategoryError,
    );
  });

  it('rejects a future date but accepts today', () => {
    expect(() => Expense.create({ ...valid, date: '2026-12-16' }, TODAY)).toThrow(FutureDateError);
    expect(() => Expense.create({ ...valid, date: TODAY }, TODAY)).not.toThrow();
  });

  it('rejects a date that does not exist', () => {
    expect(() => Expense.create({ ...valid, date: '2026-02-30' }, TODAY)).toThrow(InvalidDateError);
  });
});
