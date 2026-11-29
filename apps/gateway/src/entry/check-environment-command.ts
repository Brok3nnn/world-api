import { readGatewayEnvironment } from "../env";
import { environmentOrExit } from "./environment-or-exit";

/*
 * `pnpm dev:gateway` runs this before it starts the gateway in watch mode. A watching Node keeps
 * running when the program it watches fails, so a configuration that cannot be used would leave
 * the command waiting; here it ends the command with one line and exit code 1.
 */
environmentOrExit(readGatewayEnvironment, {
  report: (line) => process.stderr.write(`${line}\n`),
  exit: (code) => process.exit(code),
});
