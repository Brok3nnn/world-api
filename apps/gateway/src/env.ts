import { parseEnvironment } from "@repo/core/env/parse-environment";
import { userAgentContactSchema } from "@repo/recipes/egress/user-agent";
import { z } from "zod";

/** Where the gateway listens when nothing else is configured. */
const DEFAULT_PORT = 8787;

const gatewayEnvironmentSchema = z.object({
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  /** The TCP port the Node entry listens on, on the loopback interface. */
  PORT: z.coerce.number().int().min(1).max(65_535).default(DEFAULT_PORT),
  USER_AGENT_CONTACT: userAgentContactSchema,
});

export type GatewayEnvironment = z.infer<typeof gatewayEnvironmentSchema>;

/** A value that works for each variable, shown when the gateway cannot start without it. */
const EXAMPLES = {
  LOG_LEVEL: "info",
  PORT: String(DEFAULT_PORT),
  USER_AGENT_CONTACT: "you@example.com",
};

/** The gateway's configuration, read once at start-up; a missing variable stops it there. */
export function readGatewayEnvironment(
  source: Readonly<Record<string, string | undefined>> = process.env,
): Readonly<GatewayEnvironment> {
  return parseEnvironment(gatewayEnvironmentSchema, source, EXAMPLES);
}
