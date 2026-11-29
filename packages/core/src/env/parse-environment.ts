interface EnvironmentIssue {
  readonly path: readonly PropertyKey[];
  readonly message: string;
}

/**
 * The part of a schema this function uses. Every object schema of the schema library has it,
 * so an app passes its schema directly and this package needs no dependency on the library.
 */
interface EnvironmentSchema<Environment> {
  safeParse(
    input: unknown,
  ):
    | { readonly success: true; readonly data: Environment }
    | { readonly success: false; readonly error: { readonly issues: readonly EnvironmentIssue[] } };
}

/** Raw configuration as the platform provides it: names to text, or nothing. */
type EnvironmentSource = Readonly<Record<string, string | undefined>>;

/**
 * Parses configuration once, at start-up, in the single `env.ts` of an app. Returns a frozen,
 * typed object, or throws an error that names every variable that is missing or malformed.
 * The message is one line and never contains a value that was set, so a wrong secret cannot
 * leak into logs. `examples` maps a variable to a value that would work; the message shows it
 * for each variable it names, in the form `NAME=value`.
 */
export function parseEnvironment<Environment extends object>(
  schema: EnvironmentSchema<Environment>,
  source: EnvironmentSource,
  examples: Readonly<Record<string, string>> = {},
): Readonly<Environment> {
  const parsed = schema.safeParse(source);
  if (parsed.success) {
    return Object.freeze(parsed.data);
  }
  const names = parsed.error.issues.map((issue) => String(issue.path[0] ?? "environment"));
  const unique = [...new Set(names)].sort();
  const shown = unique
    .filter((name) => Object.hasOwn(examples, name))
    .map((name) => `${name}=${examples[name]}`);
  // No full stop after the example, so the value can be copied as it stands.
  const example = shown.length > 0 ? ` Example: ${shown.join(" ")}` : "";
  throw new Error(`Invalid configuration. Check these variables: ${unique.join(", ")}.${example}`);
}
