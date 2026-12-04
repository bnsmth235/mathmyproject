export const units = {
  ft: 1,
  in: 1 / 12,
  yd: 3,
  m: 1 / 0.3048,
  cm: 0.01 / 0.3048,
  mm: 0.001 / 0.3048,
};
export type Unit = keyof typeof units;
export const densities = { crushed: 1.45, washed: 1.4, clear: 1.25 };
export const bagYields = { "40": 0.3, "60": 0.45, "80": 0.6 };
export type Bag = keyof typeof bagYields;
export type Shape = "rectangle" | "circle" | "triangle";

export function numberFrom(value: string): number {
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim())
    ? Number(value)
    : NaN;
}

export function validLength(feet: number, max = 10000) {
  return Number.isFinite(feet) && feet >= 0.001 && feet <= max;
}

export function area(shape: Shape, first: number, second: number) {
  switch (shape) {
    case "circle":
      return Math.PI * (first / 2) ** 2;
    case "triangle":
      return (first * second) / 2;
    case "rectangle":
      return first * second;
  }
}

export function volume(length: number, width: number, depth: number) {
  return length * width * depth;
}

export function withAllowance(base: number, percent: number) {
  return base * (1 + percent / 100);
}

export function bagCount(cubicFeet: number, bag: Bag) {
  return wholeUnits(cubicFeet, bagYields[bag]);
}

export function wholeUnits(total: number, size: number) {
  const count = total / size;
  const nearest = Math.round(count);
  const tolerance = 4 * Number.EPSILON * Math.max(1, count);
  return nearest > 0 && Math.abs(nearest - count) <= tolerance
    ? nearest
    : Math.ceil(count);
}

export function gravelWeight(cubicFeet: number, density: number) {
  return (cubicFeet / 27) * density;
}

const quantityFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});
export const quantity = (value: number) =>
  value > 0 && value < 0.01 ? "<0.01" : quantityFormat.format(value);
export const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
