import { loadConfig } from './config.ts';
import { buildCli } from './container.ts';

const { config, args } = loadConfig(process.env, process.argv.slice(2));
const cli = buildCli(config);
const result = await cli.run(args);
console.log(result.output);
process.exitCode = result.exitCode;
