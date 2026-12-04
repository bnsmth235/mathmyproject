import { describe, expect, it } from "vitest";
import {
  area,
  bagCount,
  dollars,
  gravelWeight,
  numberFrom,
  quantity,
  units,
  validLength,
  volume,
  withAllowance,
} from "./math";

describe("project estimates", () => {
  it("converts mixed units and sums volume before adding extra material", () => {
    const first = volume(9, 3 * units.yd, 4 * units.in);
    const second = volume(0.9144 * units.m, 91.44 * units.cm, 304.8 * units.mm);
    expect(first).toBe(27);
    expect(withAllowance(first + second, 10)).toBeCloseTo(39.6);
  });
  it("sums different shapes", () => {
    expect(
      withAllowance(area("rectangle", 12, 10) + area("triangle", 6, 4), 10),
    ).toBeCloseTo(145.2);
    expect(area("circle", 6, 0)).toBeCloseTo(9 * Math.PI);
  });
  it("rounds up concrete bags across exact and partial boundaries", () => {
    expect([
      bagCount(27, "40"),
      bagCount(27, "60"),
      bagCount(27, "80"),
    ]).toEqual([90, 60, 45]);
    expect([
      bagCount(20, "40"),
      bagCount(20, "60"),
      bagCount(20, "80"),
    ]).toEqual([67, 45, 34]);
    expect(bagCount(0.6 + 1e-9, "80")).toBe(2);
  });
  it("prices gravel from the unrounded weight", () => {
    const weight = gravelWeight(withAllowance(27, 10), 1.45);
    expect(weight).toBeCloseTo(1.595);
    expect(dollars.format(weight * 50)).toBe("$79.75");
  });
  it("handles invalid, small, and extreme measurements", () => {
    for (const text of [
      "",
      " ",
      "0",
      "-1",
      "Infinity",
      "0x10",
      "1,000",
      "1e999",
      "10001",
    ]) {
      expect(validLength(numberFrom(text))).toBe(false);
    }
    expect(validLength(0.001)).toBe(true);
    expect(validLength(10000)).toBe(true);
    expect(numberFrom(" .25 ")).toBe(0.25);
    expect(quantity(0.001)).toBe("<0.01");
  });
});
