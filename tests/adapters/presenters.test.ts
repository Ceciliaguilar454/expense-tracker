import { describe, expect, it } from 'vitest';
import { JsonPresenter } from '../../src/adapters/presenters/json-presenter.ts';
import { TextPresenter } from '../../src/adapters/presenters/text-presenter.ts';
import type { SetBudgetOutput } from '../../src/application/dto.ts';

const owner = 'Cecilia Susana Aguilar Rios';
const output: SetBudgetOutput = { category: 'salud', amount: 250 };

describe('presenters', () => {
  it('text format shows the owner name and readable amounts', () => {
    const text = new TextPresenter(owner).budgetSet(output);
    expect(text).toContain(owner);
    expect(text).toContain('250.00 Bs');
  });

  it('json format returns valid JSON with the same data', () => {
    const json = JSON.parse(new JsonPresenter(owner).budgetSet(output));
    expect(json.type).toBe('budget-set');
    expect(json.data).toEqual(output);
    expect(json.system).toContain(owner);
  });
});
