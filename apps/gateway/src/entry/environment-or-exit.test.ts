import { describe, expect, it } from "vitest";
import { readGatewayEnvironment } from "../env";
import { environmentOrExit, type StartUpRuntime } from "./environment-or-exit";

/** The process ending, as a fake runtime reports it. */
class Exited extends Error {}

/** A runtime that records what was reported and the exit code instead of ending the process. */
function fakeRuntime() {
  const reported: string[] = [];
  const exits: number[] = [];
  const runtime: StartUpRuntime = {
    report: (line) => reported.push(line),
    exit: (code) => {
      exits.push(code);
      throw new Exited();
    },
  };
  return { runtime, reported, exits };
}

describe("environmentOrExit", () => {
  it("returns a configuration that can be used, and reports nothing", () => {
    const { runtime, reported, exits } = fakeRuntime();

    const environment = environmentOrExit(
      () => readGatewayEnvironment({ USER_AGENT_CONTACT: "you@example.com" }),
      runtime,
    );

    expect(environment.USER_AGENT_CONTACT).toBe("you@example.com");
    expect([reported, exits]).toEqual([[], []]);
  });

  it("ends with code 1 and one line that shows an example when the contact is missing", () => {
    const { runtime, reported, exits } = fakeRuntime();

    expect(() => environmentOrExit(() => readGatewayEnvironment({}), runtime)).toThrow(Exited);

    expect(reported).toEqual([
      "Invalid configuration. Check these variables: USER_AGENT_CONTACT. " +
        "Example: USER_AGENT_CONTACT=you@example.com (set it in .env or in front of the command)",
    ]);
    expect(exits).toEqual([1]);
  });

  it("reports a thrown value that is not an error as an invalid configuration", () => {
    const { runtime, reported, exits } = fakeRuntime();
    const read = () => {
      throw "text";
    };

    expect(() => environmentOrExit(read, runtime)).toThrow(Exited);

    expect(reported).toEqual([
      "Invalid configuration. (set it in .env or in front of the command)",
    ]);
    expect(exits).toEqual([1]);
  });
});
