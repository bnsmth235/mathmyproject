import { describe, expect, it } from "vitest";
import { advertisingSettings } from "./config";

const sample = "pub-0000000000000000";

describe("AdSense build configuration", () => {
  it("defaults to no verification, seller entry, or live slot", () => {
    expect(advertisingSettings()).toEqual({
      client: "",
      verification: "",
      slot: "",
      adsText: "",
    });
  });

  it("generates verification and ads.txt independently of live delivery", () => {
    expect(
      advertisingSettings({ publisher: sample, verification: true }),
    ).toEqual({
      client: `ca-${sample}`,
      verification: `ca-${sample}`,
      slot: "",
      adsText: `google.com, ${sample}, DIRECT, f08c47fec0942fa0\n`,
    });
  });

  it("only activates valid explicit manual configuration", () => {
    expect(
      advertisingSettings({ publisher: sample, enabled: true, slot: "123" })
        .slot,
    ).toBe("123");
    expect(() => advertisingSettings({ enabled: true, slot: "123" })).toThrow();
    expect(() =>
      advertisingSettings({ publisher: sample, enabled: true }),
    ).toThrow();
    expect(() => advertisingSettings({ publisher: "publisher-id" })).toThrow();
  });
});
