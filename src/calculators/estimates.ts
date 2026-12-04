import { bagCount, volume, wholeUnits, withAllowance } from "./math";
import type { Bag } from "./math";

export type Dimensions = [number, number, number];

export function gardenVolume(areas: Dimensions[], allowance: number) {
  return withAllowance(
    areas.reduce((sum, dimensions) => sum + volume(...dimensions), 0),
    allowance,
  );
}

export function boardFeet(thickness: number, width: number, length: number) {
  return volume(thickness, width, length) * 12;
}

export function concreteCosts(
  length: number,
  width: number,
  depth: number,
  waste: number,
  bag: Bag,
  bulkRate?: number,
  bagRate?: number,
) {
  const cubicFeet = withAllowance(volume(length, width, depth), waste);
  const bags = bagCount(cubicFeet, bag);
  return {
    cubicFeet,
    bags,
    bulk: bulkRate === undefined ? undefined : (cubicFeet / 27) * bulkRate,
    bagged: bagRate === undefined ? undefined : bags * bagRate,
  };
}

export function paverLayers(
  length: number,
  width: number,
  base: number,
  sand: number,
  paver?: Dimensions,
) {
  const surface = length * width;
  return {
    surface,
    gravel: volume(length, width, base),
    sand: volume(length, width, sand),
    pavers: paver
      ? wholeUnits(surface, (paver[0] + paver[2]) * (paver[1] + paver[2]))
      : undefined,
  };
}

export function fenceRun(
  length: number,
  maxSpacing: number,
  diameter: number,
  depth: number,
  postWidth: number,
  postThickness: number,
) {
  const intervals = wholeUnits(length, maxSpacing);
  const posts = intervals + 1;
  const hole = Math.PI * (diameter / 2) ** 2 * depth;
  const displaced = volume(postWidth, postThickness, depth);
  const perHole =
    Math.hypot(postWidth, postThickness) < diameter ? hole - displaced : NaN;
  return {
    intervals,
    posts,
    spacing: length / intervals,
    hole,
    displaced,
    perHole,
    total: posts * perHole,
  };
}
