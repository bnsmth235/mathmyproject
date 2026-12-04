import { describe, expect, it } from "vitest";
import {
  boardFeet,
  concreteCosts,
  fenceRun,
  gardenVolume,
  paverLayers,
} from "./estimates";
import { units, wholeUnits } from "./math";

describe("material estimates", () => {
  it("rounds up mulch bags after applying the allowance", () => {
    const mulch = gardenVolume([[12, 9, 3 * units.in]], 10);
    expect(mulch).toBeCloseTo(29.7);
    expect(wholeUnits(mulch, 2)).toBe(15);
  });

  it("combines soil beds measured in metric units", () => {
    expect(
      gardenVolume(
        [
          [units.m, units.m, units.m],
          [units.m, units.m, units.m],
        ],
        0,
      ) *
        0.3048 ** 3,
    ).toBeCloseTo(2);
  });

  it("uses actual entered dimensions for mixed lumber", () => {
    expect(boardFeet(2 * units.in, 6 * units.in, 8)).toBe(8);
    expect(boardFeet(1.5 * units.in, 5.5 * units.in, 8)).toBe(5.5);
  });

  it("compares concrete costs using full bags and adjusted slab volume", () => {
    expect(concreteCosts(9, 9, 4 * units.in, 0, "80", 135, 5)).toEqual({
      cubicFeet: 27,
      bags: 45,
      bulk: 135,
      bagged: 225,
    });
  });

  it("calculates layers independently and allows for joints in paver count", () => {
    expect(paverLayers(10, 12, 0.5, 1 / 12, [1, 1, 0])).toEqual({
      surface: 120,
      gravel: 60,
      sand: 10,
      pavers: 120,
    });
    expect(paverLayers(10, 12, 0.5, 1 / 12, [1, 1, 0.1]).pavers).toBe(100);
  });

  it("includes both endpoints and subtracts square post displacement", () => {
    const fence = fenceRun(25, 8, 1, 2, 0.5, 0.5);
    expect(fence.intervals).toBe(4);
    expect(fence.posts).toBe(5);
    expect(fence.perHole).toBeCloseTo(Math.PI / 2 - 0.5);
    expect(fenceRun(25, 8, 1, 2, 0.8, 0.8).perHole).toBeNaN();
  });
});
