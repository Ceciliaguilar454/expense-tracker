import type { ListExpenses } from '../../application/use-cases/list-expenses.ts';
import type { MonthlySummary } from '../../application/use-cases/monthly-summary.ts';
import type { RegisterExpense } from '../../application/use-cases/register-expense.ts';
import type { SetBudget } from '../../application/use-cases/set-budget.ts';
import { DomainError } from '../../domain/errors.ts';
import type { Presenter } from '../presenters/presenter.ts';

export interface UseCases {
  setBudget: SetBudget;
  registerExpense: RegisterExpense;
  listExpenses: ListExpenses;
  monthlySummary: MonthlySummary;
}

export interface CliResult {
  output: string;
  exitCode: number;
}

export const HELP = `Uso: npm start -- <comando> [argumentos] [--format=text|json]

Comandos:
  presupuesto <categoria> <monto>                 Define el presupuesto mensual (Bs)
  gasto <monto> <categoria> <AAAA-MM-DD> <desc>   Registra un gasto
  listar <AAAA-MM> [categoria]                    Lista los gastos de un mes
  resumen <AAAA-MM>                               Resumen mensual por categoría
  ayuda                                           Muestra esta ayuda`;

/** Translates command-line arguments into input DTOs and calls the use cases. */
export class CliController {
  private readonly useCases: UseCases;
  private readonly presenter: Presenter;

  constructor(useCases: UseCases, presenter: Presenter) {
    this.useCases = useCases;
    this.presenter = presenter;
  }

  async run(args: string[]): Promise<CliResult> {
    const [command, ...rest] = args;
    try {
      switch (command) {
        case 'presupuesto':
          this.requireArgs(rest, 2, 'presupuesto <categoria> <monto>');
          return this.ok(
            this.presenter.budgetSet(
              await this.useCases.setBudget.execute({
                category: rest[0],
                amount: Number(rest[1]),
              }),
            ),
          );
        case 'gasto':
          this.requireArgs(rest, 3, 'gasto <monto> <categoria> <AAAA-MM-DD> <descripcion>');
          return this.ok(
            this.presenter.expenseRegistered(
              await this.useCases.registerExpense.execute({
                amount: Number(rest[0]),
                category: rest[1],
                date: rest[2],
                description: rest.slice(3).join(' '),
              }),
            ),
          );
        case 'listar':
          this.requireArgs(rest, 1, 'listar <AAAA-MM> [categoria]');
          return this.ok(
            this.presenter.expenseList(
              await this.useCases.listExpenses.execute({ month: rest[0], category: rest[1] }),
            ),
          );
        case 'resumen':
          this.requireArgs(rest, 1, 'resumen <AAAA-MM>');
          return this.ok(
            this.presenter.monthlySummary(
              await this.useCases.monthlySummary.execute({ month: rest[0] }),
            ),
          );
        case undefined:
        case 'ayuda':
          return this.ok(HELP);
        default:
          return {
            output: this.presenter.error(`Comando desconocido "${command}".\n\n${HELP}`),
            exitCode: 1,
          };
      }
    } catch (error) {
      if (error instanceof DomainError || error instanceof UsageError) {
        return { output: this.presenter.error(error.message), exitCode: 1 };
      }
      throw error;
    }
  }

  private ok(output: string): CliResult {
    return { output, exitCode: 0 };
  }

  private requireArgs(args: string[], count: number, usage: string): void {
    if (args.length < count) {
      throw new UsageError(`Faltan argumentos. Uso: ${usage}`);
    }
  }
}

class UsageError extends Error {}
