import { renderText } from "@repo/core/shape/render-text";
import { createFakeClock } from "@repo/core/time/testing/fake-clock";
import { describe, expect, it } from "vitest";
import { runRecipe } from "../engine/run-recipe";
import { applyFirewall } from "../firewall/apply-firewall";
import { createFakeEndpointReader } from "../ports/testing/fake-endpoint-reader";
import { createRecordedFetch } from "../recording/testing/recorded-fetch";
import { STEP_EXECUTORS } from "../steps/step-executors";
import { RECORDED_AT } from "./golden-recipe";
import { TOPEKA_WEATHER } from "./topeka-weather";

/** The description of the recorded observation, as it stands in the response body. */
const DESCRIBED = '"textDescription": "Clear",';

/**
 * The value and the sentence the recipe yields from the recorded observation when the station
 * sent `description` in place of the recorded one.
 */
async function answerWith(description: string) {
  const recordings = TOPEKA_WEATHER.recordings.map((recording) => ({
    ...recording,
    body: recording.body.replace(DESCRIBED, description),
  }));
  const run = await runRecipe(
    TOPEKA_WEATHER.recipe,
    {
      fetch: createRecordedFetch(recordings),
      readEndpoint: createFakeEndpointReader({}),
      clock: createFakeClock(new Date(RECORDED_AT)),
    },
    STEP_EXECUTORS,
  );
  const checked = applyFirewall(
    run.result.ok ? run.result.value.data : null,
    TOPEKA_WEATHER.outputSpec,
  );
  const data = checked.ok ? checked.value : {};
  return { conditions: data.conditions, sentence: renderText(data, TOPEKA_WEATHER.outputSpec) };
}

describe("the Topeka weather recipe", () => {
  it("has a recording whose description the cases below replace", () => {
    expect(
      TOPEKA_WEATHER.recordings.map((recording) => recording.body.includes(DESCRIBED)),
    ).toEqual([true]);
  });

  it("puts the station's description into the sentence", async () => {
    expect(await answerWith(DESCRIBED)).toEqual({
      conditions: "Clear",
      sentence: {
        ok: true,
        value: "It is 9 °C at Topeka, Philip Billard Municipal Airport; conditions: Clear.",
      },
    });
  });

  it.each([
    ["an empty description", '"textDescription": "",'],
    ["a description of spaces only", '"textDescription": "   ",'],
    ["null as the description", '"textDescription": null,'],
    ["no description at all", ""],
  ])("says that the conditions were not reported when the station sends %s", async (_case, sent) => {
    expect(await answerWith(sent)).toEqual({
      conditions: "Not reported",
      sentence: {
        ok: true,
        value: "It is 9 °C at Topeka, Philip Billard Municipal Airport; conditions: Not reported.",
      },
    });
  });

  it("drops the spaces around a description", async () => {
    const { conditions } = await answerWith('"textDescription": " Mostly Cloudy ",');

    expect(conditions).toBe("Mostly Cloudy");
  });
});
