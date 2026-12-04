import {
  area,
  bagCount,
  bagYields,
  densities,
  dollars,
  gravelWeight,
  numberFrom,
  quantity,
  units,
  validLength,
  volume,
  withAllowance,
} from "./math";
import type { Bag, Shape, Unit } from "./math";

export function setupCalculator(root: HTMLElement) {
  const tool = root.dataset.calculator;
  const square = tool === "square-footage";
  const gravel = tool === "gravel";
  const concrete = tool === "concrete-slab";
  const form = root.querySelector("form")!;
  const areas = root.querySelector<HTMLElement>("[data-areas]")!;
  const template = root.querySelector("template");
  const add = root.querySelector<HTMLButtonElement>("[data-add]");
  const primary = root.querySelector<HTMLElement>("[data-primary]")!;
  const breakdown = root.querySelector<HTMLElement>("[data-breakdown]")!;
  const status = root.querySelector<HTMLElement>("[role=status]")!;
  const fallback = root.querySelector<HTMLElement>("[data-fallback]")!;
  const actions = [
    ...root.querySelectorAll<HTMLButtonElement>(".actions button"),
  ];
  const rows = () => [
    ...areas.querySelectorAll<HTMLFieldSetElement>("[data-area]"),
  ];
  const stored = new WeakMap<HTMLInputElement, number>();
  const optionNames = ["waste", "material", "density", "price", "priceUnit"];
  let announcement: number | undefined;
  let summary = "";
  let spokenEstimate = "";
  let shareable = false;
  const control = (scope: ParentNode, name: string) =>
    scope.querySelector<HTMLInputElement | HTMLSelectElement>(
      `[name="${name}"]`,
    );
  const value = (scope: ParentNode, name: string) =>
    control(scope, name)?.value ?? "";

  function insertRow() {
    areas.append(template!.content.cloneNode(true));
    return rows().at(-1)!;
  }

  function showError(input: HTMLInputElement, message: string, id: string) {
    const container = input.closest(".measurement") ?? input.closest("label")!;
    const error = container.querySelector<HTMLElement>(".error")!;
    error.id = id;
    error.textContent = message;
    error.hidden = message === "";
    if (message) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", id);
    } else {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
  }

  function readRow(row: HTMLFieldSetElement, index: number) {
    const shape = (value(row, "shape") || "rectangle") as Shape;
    const shapeLabels =
      shape === "circle"
        ? ["Diameter", "Width"]
        : shape === "triangle"
          ? ["Base", "Perpendicular height"]
          : ["Length", "Width"];
    const labels = [...shapeLabels, concrete ? "Thickness" : "Depth"];
    const measurements: string[] = [];
    const feet = [
      ...row.querySelectorAll<HTMLElement>("[data-measurement]"),
    ].map((field, i) => {
      const input = field.querySelector("input")!;
      const select = field.querySelector("select")!;
      field.querySelector("[data-label]")!.textContent = labels[i];
      field.querySelector("[data-unit-label]")!.textContent =
        `${labels[i]} unit`;
      field.hidden = shape === "circle" && i === 1;
      if (field.hidden) return 0;
      const converted =
        stored.get(input) ??
        numberFrom(input.value) * units[select.value as Unit];
      const max = i === 2 ? 100 : 10000;
      const valid = validLength(converted, max);
      showError(
        input,
        valid
          ? ""
          : `Enter ${labels[i].toLowerCase()} equivalent to 0.001–${max.toLocaleString("en-US")} ft.`,
        `measurement-${index}-${i}`,
      );
      measurements.push(`${labels[i]} ${input.value} ${select.value}`);
      return valid ? converted : NaN;
    });
    return {
      total: square
        ? area(shape, feet[0], feet[1])
        : volume(feet[0], feet[1], feet[2]),
      description: measurements.join(", "),
    };
  }

  function update() {
    const currentRows = rows();
    if (add) add.disabled = currentRows.length >= 20;
    const parts = currentRows.map((row, index) => {
      const remove = row.querySelector<HTMLButtonElement>("[data-remove]");
      if (remove) {
        row.querySelector("legend")!.textContent = `Area ${index + 1}`;
        remove.disabled = currentRows.length === 1;
        remove.setAttribute("aria-label", `Remove area ${index + 1}`);
      }
      return readRow(row, index);
    });
    const base = parts.reduce((sum, part) => sum + part.total, 0);
    const waste = control(form, "waste") as HTMLInputElement;
    const percent = numberFrom(waste.value);
    const validWaste = percent >= 0 && percent <= 100;
    showError(
      waste,
      validWaste ? "" : "Enter a percentage between 0 and 100.",
      "waste-error",
    );
    const adjusted = withAllowance(base, percent);
    const density = control(form, "density") as HTMLInputElement | null;
    const bulk = density ? numberFrom(density.value) : 0;
    const weight = gravelWeight(adjusted, bulk);
    const validDensity =
      !density ||
      (Number.isFinite(bulk) &&
        bulk > 0 &&
        (!Number.isFinite(adjusted) || Number.isFinite(weight)));
    if (density)
      showError(
        density,
        validDensity ? "" : "Enter a positive density within range.",
        "density-error",
      );
    const price = control(form, "price") as HTMLInputElement | null;
    const hasPrice = Boolean(price?.value.trim());
    const rate = hasPrice ? numberFrom(price!.value) : 0;
    const priceUnit = value(form, "priceUnit");
    const cost =
      rate *
      (priceUnit === "ton"
        ? weight
        : priceUnit === "yard"
          ? adjusted / 27
          : bagCount(adjusted, priceUnit as Bag));
    const validPrice =
      !hasPrice ||
      (Number.isFinite(rate) &&
        rate >= 0 &&
        (!Number.isFinite(adjusted) ||
          (priceUnit === "ton" && !validDensity) ||
          cost <= 1e12));
    if (price)
      showError(
        price,
        validPrice
          ? ""
          : "Enter a nonnegative price with a total of $1 trillion or less.",
        "price-error",
      );
    const valid = validWaste && Number.isFinite(adjusted) && adjusted > 0;
    shareable = valid && validDensity && validPrice;
    const lines: [string, string][] = [];
    const main = square ? "ft²" : "yd³";
    const divisor = square ? 1 : 27;
    primary.textContent = valid
      ? `${quantity(adjusted / divisor)} ${main}`
      : "—";
    if (valid) {
      lines.push(
        ["Before extra material", `${quantity(base / divisor)} ${main}`],
        ["Extra material", `${quantity(percent)}%`],
      );
      if (square)
        lines.push(
          ["Square yards", quantity(adjusted / 9)],
          ["Square meters", quantity(adjusted * 0.3048 ** 2)],
        );
      else lines.push(["Cubic feet", quantity(adjusted)]);
      if (tool === "cubic-yard")
        lines.push(["Cubic meters", quantity(adjusted * 0.3048 ** 3)]);
      if (gravel && validDensity) {
        lines.push(
          ["Estimated US short tons", quantity(weight)],
          ["Bulk density (short tons/yd³)", quantity(bulk)],
        );
      }
      if (concrete) {
        for (const bag of Object.keys(bagYields) as Bag[]) {
          lines.push([
            `${bag}-lb bags (${bagYields[bag]} ft³ each)`,
            quantity(bagCount(adjusted, bag)),
          ]);
        }
      }
      if (
        hasPrice &&
        validPrice &&
        Number.isFinite(cost) &&
        (priceUnit !== "ton" || validDensity)
      ) {
        lines.push(["Estimated material cost", dollars.format(cost)]);
      }
    }
    breakdown.replaceChildren();
    const spokenDetails = lines
      .filter(([label]) =>
        ["Estimated US short tons", "Estimated material cost"].includes(label),
      )
      .map(([label, result]) => `${label}: ${result}`);
    spokenEstimate = [
      `Estimate updated: ${primary.textContent}`,
      ...spokenDetails,
    ].join(". ");
    for (const [label, result] of lines) {
      const term = document.createElement("dt");
      const detail = document.createElement("dd");
      term.textContent = label;
      detail.textContent = result;
      breakdown.append(term, detail);
    }
    summary = valid
      ? [
          root.closest("main")!.querySelector("h1")!.textContent,
          ...parts.map((part) => part.description),
          `Adjusted total: ${primary.textContent}`,
          ...lines.map(([label, result]) => `${label}: ${result}`),
        ].join("\n")
      : "";
    for (const button of actions)
      button.disabled = button.hasAttribute("data-share") ? !shareable : !valid;
  }

  function shareUrl() {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set("v", "1");
    for (const row of rows()) {
      const shape = value(row, "shape");
      const fields = [
        ...row.querySelectorAll<HTMLElement>(
          "[data-measurement]:not([hidden])",
        ),
      ];
      url.searchParams.append(
        "area",
        [
          shape,
          ...fields.flatMap((field) => {
            const input = field.querySelector("input")!;
            const unit = field.querySelector("select")!.value as Unit;
            const original = stored.get(input);
            return [
              original === undefined
                ? input.value.trim()
                : String(original / units[unit]),
              unit,
            ];
          }),
        ].join(","),
      );
    }
    for (const name of optionNames) {
      const entry = value(form, name).trim();
      if (entry) url.searchParams.set(name, entry);
    }
    return url.href;
  }

  function restore(params: URLSearchParams) {
    const saved = params.getAll("area");
    if (
      params.get("v") !== "1" ||
      saved.length < 1 ||
      saved.length > (template ? 20 : 1)
    )
      return false;
    for (const [index, entry] of saved.entries()) {
      const [shape, ...fields] = entry.split(",");
      if (
        square
          ? !["rectangle", "circle", "triangle"].includes(shape)
          : shape !== ""
      )
        return false;
      const names = square
        ? shape === "circle"
          ? ["first"]
          : ["first", "second"]
        : ["first", "second", "depth"];
      if (fields.length !== names.length * 2) return false;
      const row = index === 0 ? rows()[0] : insertRow();
      if (square) control(row, "shape")!.value = shape;
      for (const [i, name] of names.entries()) {
        const [measurement, unit] = fields.slice(i * 2, i * 2 + 2);
        if (!Object.hasOwn(units, unit)) return false;
        control(row, name)!.value = measurement;
        control(row, `${name}-unit`)!.value = unit;
      }
    }
    for (const name of optionNames) {
      const input = control(form, name);
      const entry = params.get(name);
      if (!input || entry === null) continue;
      input.value = entry;
      if (input.value !== entry) return false;
    }
    update();
    return shareable;
  }

  const query = new URLSearchParams(location.search);
  if (query.has("v") || query.has("area")) {
    if (location.search.length <= 4096 && restore(query))
      root.querySelector<HTMLElement>("[data-example]")!.hidden = true;
    else {
      rows()
        .slice(1)
        .forEach((row) => row.remove());
      form.reset();
      status.textContent =
        "This shared link could not be loaded. The example is shown.";
    }
  }
  update();

  function refresh() {
    root.querySelector<HTMLElement>("[data-example]")!.hidden = true;
    fallback.hidden = true;
    update();
    window.clearTimeout(announcement);
    status.textContent = "";
    announcement = window.setTimeout(() => {
      status.textContent = summary
        ? spokenEstimate
        : "Complete the measurements to see an estimate.";
    }, 500);
  }

  for (const select of root.querySelectorAll<HTMLSelectElement>(
    "[data-measurement] select",
  ))
    select.dataset.previous = select.value;
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    stored.delete(target);
    if (target.name === "density") control(form, "material")!.value = "custom";
    refresh();
  });
  form.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    if (target.name.endsWith("-unit")) {
      const input = target.closest(".measurement")!.querySelector("input")!;
      const previous = target.dataset.previous as Unit;
      const original =
        stored.get(input) ?? numberFrom(input.value) * units[previous];
      if (Number.isFinite(original)) {
        stored.set(input, original);
        input.value = String(
          Number((original / units[target.value as Unit]).toPrecision(15)),
        );
      }
      target.dataset.previous = target.value;
    }
    if (target.name === "material" && Object.hasOwn(densities, target.value)) {
      control(form, "density")!.value = String(
        densities[target.value as keyof typeof densities],
      );
    }
    refresh();
  });
  add?.addEventListener("click", () => {
    const row = insertRow();
    for (const select of row.querySelectorAll<HTMLSelectElement>(
      "[data-measurement] select",
    ))
      select.dataset.previous = select.value;
    refresh();
    row.querySelector<HTMLElement>("select, input")!.focus();
  });
  areas.addEventListener("click", (event) => {
    if (
      !(event.target instanceof HTMLButtonElement) ||
      !event.target.hasAttribute("data-remove")
    )
      return;
    const row = event.target.closest<HTMLFieldSetElement>("[data-area]")!;
    const adjacent = row.nextElementSibling ?? row.previousElementSibling;
    row.remove();
    refresh();
    adjacent?.querySelector<HTMLElement>("select, input")?.focus();
  });

  async function copy(text: string, message: string) {
    window.clearTimeout(announcement);
    try {
      await navigator.clipboard.writeText(text);
      fallback.hidden = true;
      status.textContent = message;
    } catch {
      fallback.hidden = false;
      const textarea = fallback.querySelector("textarea")!;
      textarea.value = text;
      textarea.focus();
      textarea.select();
      status.textContent = "Select and copy the text manually.";
    }
  }
  root
    .querySelector("[data-copy]")!
    .addEventListener("click", () => void copy(summary, "Results copied."));
  root
    .querySelector("[data-share]")!
    .addEventListener("click", () => void copy(shareUrl(), "Link copied."));
  root
    .querySelector("[data-print]")!
    .addEventListener("click", () => window.print());
}
