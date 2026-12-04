import {
  boardFeet,
  concreteCosts,
  fenceRun,
  gardenVolume,
  paverLayers,
} from "./estimates";
import type { Dimensions } from "./estimates";
import {
  bagCount,
  dollars,
  gravelWeight,
  numberFrom,
  quantity,
  units,
  wholeUnits,
} from "./math";
import type { Bag, Unit } from "./math";

type Line = [label: string, value: string];
type Control = HTMLInputElement | HTMLSelectElement;
const cubicMeters = 0.3048 ** 3;
const amount = (value: number, unit: string) => `${quantity(value)} ${unit}`;
const feet = (value: number) => amount(value, "ft³");
const yards = (value: number) => amount(value / 27, "yd³");

function render(list: HTMLElement | null, lines: Line[]) {
  if (!list) return;
  list.replaceChildren();
  for (const [label, value] of lines) {
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = label;
    detail.textContent = value;
    list.append(term, detail);
  }
}

export function setupProjectEstimate(root: HTMLElement) {
  const tool = root.dataset.projectEstimate;
  const form = root.querySelector("form")!;
  const entries = root.querySelector("[data-entries]")!;
  const template = root.querySelector("template");
  const add = root.querySelector<HTMLButtonElement>("[data-add]");
  const status = root.querySelector<HTMLElement>("[role=status]")!;
  const fallback = root.querySelector<HTMLElement>("[data-fallback]")!;
  const primary = root.querySelector<HTMLElement>("[data-primary]")!;
  const buttons = root.querySelectorAll<HTMLButtonElement>(".actions button");
  const rows = () => [...entries.querySelectorAll<HTMLElement>("[data-entry]")];
  const controls = () => [...form.querySelectorAll<Control>("input, select")];
  const control = (name: string, scope: ParentNode = form) =>
    scope.querySelector<Control>(`[name="${name}"]`)!;
  let valid = true;
  let summary = "";
  let announcement: number | undefined;
  const previousUnits = new WeakMap<HTMLSelectElement, Unit>();

  function error(input: Control, message: string) {
    const node = (input.closest(".measurement") ??
      input.closest("label"))!.querySelector<HTMLElement>(".error")!;
    node.id = `estimate-error-${controls().indexOf(input)}`;
    node.textContent = message;
    node.hidden = !message;
    input.toggleAttribute("aria-invalid", Boolean(message));
    if (message) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", node.id);
      valid = false;
    } else input.removeAttribute("aria-describedby");
  }

  function read(
    name: string,
    options: {
      scope?: ParentNode;
      min?: number;
      max?: number;
      optional?: boolean;
      integer?: boolean;
      unit?: boolean;
    } = {},
  ) {
    const {
      scope = form,
      min = 0,
      max = 1e6,
      optional,
      integer,
      unit,
    } = options;
    const input = control(name, scope);
    const raw = input.value.trim();
    const value =
      numberFrom(raw) *
      (unit ? units[control(`${name}-unit`, scope).value as Unit] : 1);
    const message =
      (optional && !raw) ||
      (value >= min && value <= max && (!integer || Number.isInteger(value)))
        ? ""
        : `Enter ${integer ? "a whole number" : "a value"} from ${min} to ${max}${unit ? " ft (or equivalent)" : ""}.`;
    error(input, message);
    return message || !raw ? undefined : value;
  }

  const length = (
    name: string,
    scope: ParentNode = form,
    min = 0.001,
    max = 10000,
  ) => read(name, { scope, min, max, unit: true }) ?? NaN;
  const rate = (name: string) => read(name, { optional: true });
  const allowance = () => read("waste", { max: 100 }) ?? NaN;
  const bag = () => control("concreteBag").value as Bag;
  const cost = (
    lines: Line[],
    label: string,
    units: number,
    price?: number,
  ) => {
    if (price !== undefined) lines.push([label, dollars.format(units * price)]);
  };

  function calculate(lines: Line[], bulk: Line[], bagged: Line[]) {
    if (tool === "mulch" || tool === "soil") {
      const coverage = tool === "soil" && control("mode").value === "garden";
      const areas = rows().map((row): Dimensions => {
        const depth = control("depth", row).closest(".measurement")!;
        const label =
          tool === "mulch"
            ? "Mulch depth"
            : coverage
              ? "Added soil layer depth"
              : "Soil fill depth";
        depth.querySelector("[data-label]")!.textContent = label;
        depth.querySelector("[data-unit-label]")!.textContent = `${label} unit`;
        return [
          length("length", row),
          length("width", row),
          length("depth", row, 0.001, 100),
        ];
      });
      const total = gardenVolume(areas, allowance());
      const bags = wholeUnits(total, Number(control("gardenBag").value));
      lines.push(
        ["Volume before allowance", feet(gardenVolume(areas, 0))],
        ["Cubic feet", feet(total)],
        ["Cubic meters", amount(total * cubicMeters, "m³")],
      );
      bulk.push(["Order volume", yards(total)]);
      bagged.push(["Whole bags", quantity(bags)]);
      cost(bulk, "Material cost", total / 27, rate("bulkRate"));
      cost(bagged, "Material cost", bags, rate("bagRate"));
      return yards(total);
    }
    if (tool === "board-foot") {
      let total = 0;
      rows().forEach((row, index) => {
        const each = boardFeet(
          length("thickness", row),
          length("width", row),
          length("length", row),
        );
        const count =
          read("boards", { scope: row, min: 1, max: 100000, integer: true }) ??
          NaN;
        total += each * count;
        lines.push(
          [`Entry ${index + 1}, per board`, amount(each, "bd ft")],
          [`Entry ${index + 1}, total`, amount(each * count, "bd ft")],
        );
      });
      lines.push(["Dimension basis", control("basis").value]);
      cost(lines, "Estimated lumber cost", total, rate("boardRate"));
      return amount(total, "bd ft");
    }
    if (tool === "concrete-cost") {
      const result = concreteCosts(
        length("length"),
        length("width"),
        length("depth", form, 0.001, 100),
        allowance(),
        bag(),
        rate("bulkRate"),
        rate("bagRate"),
      );
      lines.push(
        ["Cubic feet", feet(result.cubicFeet)],
        ["Cubic meters", amount(result.cubicFeet * cubicMeters, "m³")],
      );
      bulk.push(["Order volume", yards(result.cubicFeet)]);
      bagged.push(["Whole bags", quantity(result.bags)]);
      for (const [output, material, suffix] of [
        [bulk, result.bulk, "Bulk"],
        [bagged, result.bagged, "Bags"],
      ] as const) {
        const delivery = rate(`delivery${suffix}`);
        const labor = rate(`labor${suffix}`);
        cost(output, "Material only", 1, material);
        cost(output, "Delivery", 1, delivery);
        cost(output, "Labor", 1, labor);
        if (
          material !== undefined &&
          (delivery !== undefined || labor !== undefined)
        ) {
          cost(
            output,
            "Estimated project total",
            1,
            material + (delivery ?? 0) + (labor ?? 0),
          );
        }
      }
      return yards(result.cubicFeet);
    }
    if (tool === "paver-base") {
      const enabled = (control("countPavers") as HTMLInputElement).checked;
      const size = form.querySelector<HTMLElement>("[data-paver-size]")!;
      size.hidden = !enabled;
      const result = paverLayers(
        length("length"),
        length("width"),
        length("base", form, 0.001, 100),
        length("sand", form, 0.001, 100),
        enabled
          ? [
              length("paverLength"),
              length("paverWidth"),
              length("joint", form, 0, 1),
            ]
          : undefined,
      );
      lines.push(["Surface area", amount(result.surface * 0.3048 ** 2, "m²")]);
      for (const [label, volume] of [
        ["Gravel", result.gravel],
        ["Sand", result.sand],
      ] as const) {
        const name = label.toLowerCase();
        lines.push([
          `${label} volume`,
          `${yards(volume)} · ${feet(volume)} · ${amount(volume * cubicMeters, "m³")}`,
        ]);
        const density = read(`${name}Density`, {
          optional: true,
          min: 0.001,
          max: 100,
        });
        if (density !== undefined)
          lines.push([
            `${label} weight`,
            amount(gravelWeight(volume, density), "US short tons"),
          ]);
        cost(lines, `${label} cost`, volume / 27, rate(`${name}Rate`));
      }
      if (result.pavers !== undefined) {
        lines.push(["Estimated pavers", quantity(result.pavers)]);
        cost(lines, "Paver cost", result.pavers, rate("paverRate"));
      }
      return amount(result.surface, "ft²");
    }
    const result = fenceRun(
      length("length"),
      length("spacing"),
      length("diameter"),
      length("depth", form, 0.001, 100),
      length("postWidth"),
      length("postThickness"),
    );
    if (valid && !Number.isFinite(result.perHole)) {
      error(
        control("diameter"),
        "Enter a hole diameter greater than the post’s corner-to-corner width.",
      );
    }
    const bags = bagCount(result.total, bag());
    lines.push(
      ["Post intervals", quantity(result.intervals)],
      ["Even spacing", amount(result.spacing, "ft")],
      ["Hole volume before post", feet(result.hole)],
      ["Post displacement", feet(result.displaced)],
      ["Concrete per hole", feet(result.perHole)],
      [
        "Total concrete",
        `${feet(result.total)} · ${yards(result.total)} · ${amount(result.total * cubicMeters, "m³")}`,
      ],
      ["Whole concrete bags", quantity(bags)],
    );
    const bagPrice = rate("bagRate");
    const postPrice = rate("postRate");
    cost(lines, "Concrete cost", bags, bagPrice);
    cost(lines, "Post cost", result.posts, postPrice);
    if (bagPrice !== undefined && postPrice !== undefined) {
      cost(
        lines,
        "Posts and concrete",
        1,
        bags * bagPrice + result.posts * postPrice,
      );
    }
    return amount(result.posts, "posts");
  }

  function update() {
    const current = rows();
    if (add) add.disabled = current.length >= 20;
    current.forEach((row, index) => {
      const remove = row.querySelector<HTMLButtonElement>("[data-remove]");
      if (!remove) return;
      const label = `${tool === "board-foot" ? "Lumber entry" : "Area"} ${index + 1}`;
      row.querySelector("legend")!.textContent = label;
      remove.disabled = current.length === 1;
      remove.setAttribute("aria-label", `Remove ${label.toLowerCase()}`);
    });
    valid = true;
    const lines: Line[] = [];
    const bulk: Line[] = [];
    const bagged: Line[] = [];
    const result = calculate(lines, bulk, bagged);
    primary.textContent = valid ? result : "—";
    render(root.querySelector("[data-breakdown]"), valid ? lines : []);
    render(root.querySelector("[data-bulk]"), valid ? bulk : []);
    render(root.querySelector("[data-bagged]"), valid ? bagged : []);
    summary = valid
      ? [
          document.querySelector("h1")!.textContent,
          result,
          ...lines.map(([label, value]) => `${label}: ${value}`),
          ...[bulk, bagged].flatMap((group, index) =>
            group.map(
              ([label, value]) =>
                `${index === 0 ? "Bulk" : "Bagged"} ${label.toLowerCase()}: ${value}`,
            ),
          ),
        ].join("\n")
      : "";
    buttons.forEach((button) => {
      button.disabled = !valid;
    });
  }

  function insertRow() {
    entries.append(template!.content.cloneNode(true));
    return rows().at(-1)!;
  }

  function rememberUnits() {
    for (const select of form.querySelectorAll<HTMLSelectElement>(
      "select[name$='-unit']",
    )) {
      previousUnits.set(select, select.value as Unit);
    }
  }

  const encode = (input: Control) =>
    input instanceof HTMLInputElement && input.type === "checkbox"
      ? String(input.checked)
      : input.value.trim();
  const url = new URL(location.href);
  const query = url.searchParams;
  if (query.has("estimate")) {
    try {
      if (url.search.length > 20000) throw new Error();
      const count = Number(query.get("rows"));
      if (!Number.isInteger(count) || count < 1 || count > (template ? 20 : 1))
        throw new Error();
      for (let i = 1; i < count; i++) insertRow();
      const values = query.getAll("estimate");
      const inputs = controls();
      if (values.length !== inputs.length) throw new Error();
      inputs.forEach((input, index) => {
        const value = values[index];
        if (input instanceof HTMLInputElement && input.type === "checkbox")
          input.checked = value === "true";
        else input.value = value;
        if (
          encode(input) !== value ||
          (input instanceof HTMLSelectElement && input.selectedIndex < 0) ||
          (input instanceof HTMLInputElement &&
            input.type !== "checkbox" &&
            value.length > input.maxLength)
        )
          throw new Error();
      });
      update();
      if (!valid) throw new Error();
    } catch {
      rows()
        .slice(1)
        .forEach((row) => row.remove());
      form.reset();
      status.textContent =
        "This shared link could not be loaded. The example is shown.";
    }
  }
  rememberUnits();
  update();

  function refresh() {
    fallback.hidden = true;
    update();
    window.clearTimeout(announcement);
    announcement = window.setTimeout(() => {
      status.textContent = valid
        ? `Estimate updated: ${primary.textContent}`
        : "Check the highlighted inputs.";
    }, 500);
  }

  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", (event) => {
    if (event.target instanceof HTMLInputElement) refresh();
  });
  form.addEventListener("change", (event) => {
    const select = event.target;
    if (!(select instanceof HTMLSelectElement)) return;
    const previous = previousUnits.get(select);
    if (previous) {
      const input = select.closest(".measurement")!.querySelector("input")!;
      const value =
        (numberFrom(input.value) * units[previous]) /
        units[select.value as Unit];
      if (Number.isFinite(value))
        input.value = String(Number(value.toPrecision(15)));
      previousUnits.set(select, select.value as Unit);
    }
    refresh();
  });
  add?.addEventListener("click", () => {
    const row = insertRow();
    rememberUnits();
    refresh();
    row.querySelector("input")!.focus();
  });
  entries.addEventListener("click", (event) => {
    if (
      !(event.target instanceof HTMLButtonElement) ||
      !event.target.hasAttribute("data-remove")
    )
      return;
    const row = event.target.closest("[data-entry]")!;
    const neighbor = row.nextElementSibling ?? row.previousElementSibling;
    row.remove();
    refresh();
    neighbor?.querySelector("input")?.focus();
  });

  async function copy(value: string, message: string) {
    window.clearTimeout(announcement);
    try {
      await navigator.clipboard.writeText(value);
      fallback.hidden = true;
      status.textContent = message;
    } catch {
      fallback.hidden = false;
      const textarea = fallback.querySelector("textarea")!;
      textarea.value = value;
      textarea.focus();
      textarea.select();
      status.textContent = "Select and copy the text manually.";
    }
  }

  root
    .querySelector("[data-copy]")!
    .addEventListener("click", () => void copy(summary, "Results copied."));
  root.querySelector("[data-share]")!.addEventListener("click", () => {
    const share = new URL(location.pathname, location.origin);
    share.searchParams.set("rows", String(rows().length));
    for (const input of controls())
      share.searchParams.append("estimate", encode(input));
    void copy(share.href, "Link copied.");
  });
  root
    .querySelector("[data-print]")!
    .addEventListener("click", () => window.print());
}
