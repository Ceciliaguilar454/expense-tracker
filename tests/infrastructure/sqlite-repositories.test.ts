import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Budget } from '../../src/domain/budget.ts';
import { Expense } from '../../src/domain/expense.ts';
import { SqliteBudgetRepository } from '../../src/infrastructure/persistence/sqlite-budget-repository.ts';
import { openDatabase } from '../../src/infrastructure/persistence/sqlite-database.ts';
import { SqliteExpenseRepository } from '../../src/infrastructure/persistence/sqlite-expense-repository.ts';
import { TODAY } from '../helpers.ts';

describe('SQLite repositories (integration)', () => {
  let dir: string;
  let file: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'expenses-'));
    file = join(dir, 'test.db');
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('keeps expenses and budgets after closing and reopening the database', async () => {
    const first = openDatabase(file);
    await new SqliteExpenseRepository(first).save(
      Expense.create(
        { id: 'a', amount: 40, category: 'transporte', date: '2026-12-01', description: 'Taxi' },
        TODAY,
      ),
    );
    await new SqliteBudgetRepository(first).save(Budget.create('transporte', 300));
    first.close();

    const second = openDatabase(file);
    const expenses = await new SqliteExpenseRepository(second).findByMonth('2026-12', 'transporte');
    const budget = await new SqliteBudgetRepository(second).findByCategory('transporte');
    second.close();

    expect(expenses).toHaveLength(1);
    expect(expenses[0]).toMatchObject({ id: 'a', amountCents: 4000, description: 'Taxi' });
    expect(budget?.amountCents).toBe(30_000);
  });

  it('replaces the budget of a category instead of duplicating it', async () => {
    const db = openDatabase(file);
    const repo = new SqliteBudgetRepository(db);
    await repo.save(Budget.create('salud', 100));
    await repo.save(Budget.create('salud', 150));
    const all = await repo.findAll();
    db.close();
    expect(all).toHaveLength(1);
    expect(all[0].amountCents).toBe(15_000);
  });
});
