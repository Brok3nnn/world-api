import type { OutputObjectNode } from "@repo/contracts/endpoint/output-schema";
import { describe, expect, it } from "vitest";
import { fieldOrder } from "./field-order";

const NODE: OutputObjectNode = {
  type: "object",
  properties: { city: { type: "string" }, note: { type: "string" }, label: { type: "string" } },
  required: ["label", "city"],
  additionalProperties: false,
};

describe("fieldOrder", () => {
  it("lists the required fields first, in their listed order, then the others", () => {
    expect(fieldOrder(NODE)).toEqual(["label", "city", "note"]);
  });

  it("keeps the order of the properties when none is required", () => {
    const { required: _required, ...optional } = NODE;

    expect(fieldOrder(optional)).toEqual(["city", "note", "label"]);
  });
});
