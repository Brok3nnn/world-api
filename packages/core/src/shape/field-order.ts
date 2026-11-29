import type { OutputObjectNode } from "@repo/contracts/endpoint/output-schema";

/**
 * The fields of an object of an output spec in the order every shape shows them: the required
 * fields first, as the spec lists them, then the others. `required` is a list and keeps its
 * order; the keys of `properties` do not, because Postgres `jsonb` does not keep the order of
 * keys.
 */
export function fieldOrder(node: OutputObjectNode): string[] {
  const required = node.required ?? [];
  return [...required, ...Object.keys(node.properties).filter((name) => !required.includes(name))];
}
