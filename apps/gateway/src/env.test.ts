import { describe, expect, it } from "vitest";
import { readGatewayEnvironment } from "./env";

describe("readGatewayEnvironment", () => {
  it("reads the contact and defaults the log level to info", () => {
    expect(readGatewayEnvironment({ USER_AGENT_CONTACT: "https://example.com/contact" })).toEqual({
      LOG_LEVEL: "info",
      USER_AGENT_CONTACT: "https://example.com/contact",
    });
  });

  it("stops at start-up without a contact or with an unknown level, naming both", () => {
    expect(() => readGatewayEnvironment({ LOG_LEVEL: "loud" })).toThrow(
      "Invalid configuration. Check these variables: LOG_LEVEL, USER_AGENT_CONTACT.",
    );
  });

  it.each([
    ["is not set", {}],
    ["is left empty, as in a copy of .env.example", { USER_AGENT_CONTACT: "" }],
    ["is neither an https page nor an email address", { USER_AGENT_CONTACT: "call me" }],
  ])("shows a contact that works when the contact %s", (_case, source) => {
    expect(() => readGatewayEnvironment(source)).toThrow(
      "Invalid configuration. Check these variables: USER_AGENT_CONTACT. " +
        "Example: USER_AGENT_CONTACT=you@example.com",
    );
  });
});
