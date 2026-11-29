import { describe, expect, it } from "vitest";
import { readGatewayEnvironment } from "./env";

describe("readGatewayEnvironment", () => {
  it("reads the contact and defaults the log level to info and the port to 8787", () => {
    expect(readGatewayEnvironment({ USER_AGENT_CONTACT: "https://example.com/contact" })).toEqual({
      LOG_LEVEL: "info",
      PORT: 8787,
      USER_AGENT_CONTACT: "https://example.com/contact",
    });
  });

  it("reads the port as a number", () => {
    const environment = readGatewayEnvironment({
      PORT: "9090",
      USER_AGENT_CONTACT: "you@example.com",
    });

    expect(environment.PORT).toBe(9090);
  });

  it.each([
    ["empty", ""],
    ["not a number", "http"],
    ["not whole", "8787.5"],
    ["zero", "0"],
    ["above the last port", "65536"],
  ])("stops at start-up with a port that is %s, and shows one that works", (_case, port) => {
    expect(() =>
      readGatewayEnvironment({ PORT: port, USER_AGENT_CONTACT: "you@example.com" }),
    ).toThrow("Invalid configuration. Check these variables: PORT. Example: PORT=8787");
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
