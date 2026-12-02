import type {
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
  SetBudgetOutput,
} from '../../application/dto.ts';
import type { Presenter } from './presenter.ts';

const LINE = '='.repeat(64);

function bs(amount: number | null): string {
  return amount === null ? '-' : `${amount.toFixed(2)} Bs`;
}

/** Human-readable format with a header that shows the author's name. */
export class TextPresenter implements Presenter {
  private readonly owner: string;

  constructor(owner: string) {
    this.owner = owner;
  }

  private header(title: string): string {
    return `${LINE}\n CONTROL DE GASTOS PERSONALES - ${this.owner}\n ${title}\n${LINE}`;
  }

  budgetSet(output: SetBudgetOutput): string {
    return [
      this.header('Definir presupuesto'),
      `Presupuesto mensual de "${output.category}" definido en ${bs(output.amount)}.`,
    ].join('\n');
  }

  expenseRegistered(output: RegisterExpenseOutput): string {
    const e = output.expense;
    const lines = [
      this.header('Registrar gasto'),
      `Gasto registrado: ${bs(e.amount)} | ${e.category} | ${e.date} | ${e.description}`,
      `Total del mes en ${e.category}: ${bs(output.monthTotal)}`,
    ];
    if (output.budget === null) {
      lines.push('La categoría no tiene presupuesto definido: sin alerta.');
    } else {
      lines.push(
        `Presupuesto: ${bs(output.budget)} | Usado: ${output.usedPercent}% | Umbral de alerta: ${output.alertThresholdPercent}%`,
      );
      lines.push(output.alert ? `*** ALERTA: ${output.alert} ***` : 'Estado: OK');
    }
    return lines.join('\n');
  }

  expenseList(output: ListExpensesOutput): string {
    const filter = output.category ? ` (categoría: ${output.category})` : '';
    const lines = [this.header(`Gastos de ${output.month}${filter}`)];
    if (output.expenses.length === 0) {
      lines.push('No hay gastos registrados.');
    } else {
      lines.push(
        `${'FECHA'.padEnd(12)}${'CATEGORÍA'.padEnd(17)}${'MONTO'.padStart(12)}  DESCRIPCIÓN`,
      );
      for (const e of output.expenses) {
        lines.push(
          `${e.date.padEnd(12)}${e.category.padEnd(17)}${bs(e.amount).padStart(12)}  ${e.description}`,
        );
      }
    }
    lines.push(`Total: ${bs(output.total)}`);
    return lines.join('\n');
  }

  monthlySummary(output: MonthlySummaryOutput): string {
    const lines = [
      this.header(
        `Resumen mensual ${output.month} (umbral de alerta ${output.alertThresholdPercent}%)`,
      ),
      `${'CATEGORÍA'.padEnd(17)}${'GASTADO'.padStart(13)}${'PRESUPUESTO'.padStart(14)}${'RESTANTE'.padStart(13)}  ESTADO`,
    ];
    for (const c of output.categories) {
      lines.push(
        `${c.category.padEnd(17)}${bs(c.spent).padStart(13)}${bs(c.budget).padStart(14)}${bs(c.remaining).padStart(13)}  ${c.status}`,
      );
    }
    lines.push(`Total gastado en el mes: ${bs(output.totalSpent)}`);
    return lines.join('\n');
  }

  error(message: string): string {
    return `ERROR: ${message}`;
  }
}
