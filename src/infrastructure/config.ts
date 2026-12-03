import type { OutputFormat } from '../adapters/presenters/presenter.ts';

export interface AppConfig {
  ownerName: string;
  repository: 'sqlite' | 'memory';
  databasePath: string;
  format: OutputFormat;
}

/**
 * Reads the configuration from environment variables and command-line options.
 * The --format option wins over EXPENSES_FORMAT.
 */
export function loadConfig(
  env: Record<string, string | undefined>,
  args: string[],
): { config: AppConfig; args: string[] } {
  const formatArg = args.find((a) => a.startsWith('--format='));
  const rest = args.filter((a) => !a.startsWith('--format='));
  const format = (formatArg?.split('=')[1] ?? env.EXPENSES_FORMAT ?? 'text').toLowerCase();

  return {
    config: {
      ownerName: env.EXPENSES_OWNER ?? 'Cecilia Susana Aguilar Rios',
      repository: env.EXPENSES_REPOSITORY === 'memory' ? 'memory' : 'sqlite',
      databasePath: env.EXPENSES_DB_PATH ?? 'data/expenses.db',
      format: format === 'json' ? 'json' : 'text',
    },
    args: rest,
  };
}
