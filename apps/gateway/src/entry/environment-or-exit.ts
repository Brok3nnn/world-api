import type { GatewayEnvironment } from "../env";

/** What stopping at start-up needs from the runtime: the entries pass Node's, tests pass fakes. */
export interface StartUpRuntime {
  /** Writes one line for the person who started the gateway. */
  readonly report: (line: string) => void;
  readonly exit: (code: number) => never;
}

/** The exit code of a gateway that did not start because of its configuration. */
const INVALID_CONFIGURATION = 1;

/**
 * The gateway's configuration, or the end of the process. A missing or malformed variable is
 * one line that names it with an example value and says where to set it, and exit code 1,
 * instead of a stack trace.
 */
export function environmentOrExit(
  read: () => Readonly<GatewayEnvironment>,
  runtime: StartUpRuntime,
): Readonly<GatewayEnvironment> {
  try {
    return read();
  } catch (error) {
    const problem = error instanceof Error ? error.message : "Invalid configuration.";
    runtime.report(`${problem} (set it in .env or in front of the command)`);
    return runtime.exit(INVALID_CONFIGURATION);
  }
}
