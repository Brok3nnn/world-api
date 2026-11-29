import type { Envelope } from "@repo/contracts/api/envelope";
import type { OutputObjectNode, OutputSchemaNode } from "@repo/contracts/endpoint/output-schema";
import type { OutputSpec } from "@repo/contracts/endpoint/output-spec";
import { fieldOrder } from "./field-order";

/** The value of an endpoint: the `data` of its envelope. */
type Data = Envelope["data"];

/** Any JSON value inside it. */
type Json = Data[string];

function isObject(value: Json): value is Data {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function ordered(value: Json, node: OutputSchemaNode): Json {
  if (node.type === "array" && Array.isArray(value)) {
    return value.map((item) => ordered(item, node.items));
  }
  if (node.type === "object" && isObject(value)) {
    return orderedObject(value, node);
  }
  return value;
}

function orderedObject(value: Data, node: OutputObjectNode): Data {
  const named = fieldOrder(node);
  const unnamed = Object.keys(value).filter((name) => !named.includes(name));
  const fields = [...named, ...unnamed].flatMap((name): [string, Json][] => {
    const field = Object.hasOwn(value, name) ? value[name] : undefined;
    if (field === undefined) {
      return [];
    }
    const child = Object.hasOwn(node.properties, name) ? node.properties[name] : undefined;
    return [[name, child === undefined ? field : ordered(field, child)]];
  });
  return Object.fromEntries(fields);
}

/**
 * The value with its fields in the order of the output spec, at every level: required fields
 * first, as the spec lists them. A value read back from Postgres `jsonb` has lost the order it
 * was produced in, so every value is ordered the same way and a cached answer is the same text
 * as the first one. Nothing is added or removed: a field the spec does not name keeps its place
 * after the others.
 */
export function orderFields(value: Data, spec: OutputSpec): Data {
  return orderedObject(value, spec.schema);
}
