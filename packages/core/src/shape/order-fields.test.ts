import type { OutputSchemaNode } from "@repo/contracts/endpoint/output-schema";
import type { OutputSpec } from "@repo/contracts/endpoint/output-spec";
import { describe, expect, it } from "vitest";
import { orderFields } from "./order-fields";

function specOf(properties: Record<string, OutputSchemaNode>, required?: string[]): OutputSpec {
  return { schema: { type: "object", properties, required, additionalProperties: false } };
}

const STOP = {
  type: "object",
  properties: { minutes: { type: "number" }, stop: { type: "string" } },
  required: ["stop", "minutes"],
  additionalProperties: false,
} as const satisfies OutputSchemaNode;

/** The value as JSON text, where the order of the fields shows. */
function textOf(value: unknown): string {
  return JSON.stringify(value);
}

describe("orderFields", () => {
  it("puts the fields in the order the spec requires them, whatever order they came in", () => {
    const spec = specOf(
      { wind_kmh: { type: "number" }, station: { type: "string" }, conditions: { type: "string" } },
      ["station", "conditions", "wind_kmh"],
    );

    const value = orderFields({ wind_kmh: 29.6, conditions: "Clear", station: "Topeka" }, spec);

    expect(textOf(value)).toBe('{"station":"Topeka","conditions":"Clear","wind_kmh":29.6}');
  });

  it("puts fields that are not required after the required ones", () => {
    const spec = specOf({ note: { type: "string" }, label: { type: "string" } }, ["label"]);

    expect(textOf(orderFields({ note: "n", label: "l" }, spec))).toBe('{"label":"l","note":"n"}');
  });

  it("orders an object inside the value and every item of a list", () => {
    const spec = specOf({ next: STOP, departures: { type: "array", items: STOP } }, [
      "next",
      "departures",
    ]);

    const value = orderFields(
      {
        departures: [
          { minutes: 3, stop: "Oper" },
          { minutes: 9, stop: "Ring" },
        ],
        next: { minutes: 3, stop: "Oper" },
      },
      spec,
    );

    expect(textOf(value)).toBe(
      '{"next":{"stop":"Oper","minutes":3},' +
        '"departures":[{"stop":"Oper","minutes":3},{"stop":"Ring","minutes":9}]}',
    );
  });

  it("adds no field the value lacks and changes no value", () => {
    const spec = specOf({ a: { type: "number" }, b: { type: "boolean" }, c: { type: "string" } }, [
      "a",
      "b",
    ]);

    expect(textOf(orderFields({ b: false, a: 0 }, spec))).toBe('{"a":0,"b":false}');
  });

  it("keeps a field the spec does not name, after the others", () => {
    const spec = specOf({ a: { type: "number" } }, ["a"]);

    expect(textOf(orderFields({ extra: null, a: 1 }, spec))).toBe('{"a":1,"extra":null}');
  });

  it("leaves a value alone where it is not what the spec says", () => {
    const spec = specOf({ next: STOP, departures: { type: "array", items: STOP } });

    const value = orderFields({ next: [1, 2], departures: "none" }, spec);

    expect(value).toEqual({ next: [1, 2], departures: "none" });
  });

  it("treats a field named like a built-in member of objects as any other", () => {
    const text = { type: "string" } as const satisfies OutputSchemaNode;
    const spec = specOf({ constructor: text, a: { type: "number" } }, ["a", "constructor"]);

    expect(textOf(orderFields({ a: 1 }, spec))).toBe('{"a":1}');
    expect(textOf(orderFields({ constructor: "c", a: 1 }, spec))).toBe('{"a":1,"constructor":"c"}');
    expect(textOf(orderFields({ toString: "t", a: 1 }, specOf({ a: { type: "number" } })))).toBe(
      '{"a":1,"toString":"t"}',
    );
  });
});
