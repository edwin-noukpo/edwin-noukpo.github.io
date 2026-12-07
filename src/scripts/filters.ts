/**
 * Generic list filters (spec §5.2, also used by /experience). Plain
 * TypeScript, no framework.
 *
 * Markup contract:
 * - <form data-filters> contains checkboxes; each checkbox `name` is a filter
 *   group (e.g. "category") and its `value` an option.
 * - Each item has data-filter-item and, per group, data-filter-<group>
 *   holding its value(s), space-separated (e.g. data-filter-category="a b").
 * - Optional: [data-count] inside the form (with data-count-one /
 *   data-count-other on the form, "{n}" = number) and [data-empty].
 *
 * Rules: OR within a group, AND across groups, an empty group does not
 * filter. State is mirrored in the URL (?category=a,b) and restored on load.
 * Without JavaScript the form stays hidden and every item is visible.
 */

type Selection = Map<string, Set<string>>;

export function initFilters(): void {
  const form = document.querySelector<HTMLFormElement>("[data-filters]");
  const items = [
    ...document.querySelectorAll<HTMLElement>("[data-filter-item]"),
  ];
  if (!form || items.length === 0) return;
  const filterForm: HTMLFormElement = form;

  const inputs = [
    ...form.querySelectorAll<HTMLInputElement>("input[type=checkbox]"),
  ];
  const groups = [...new Set(inputs.map((input) => input.name))];
  const count = form.querySelector<HTMLElement>("[data-count]");
  const empty = document.querySelector<HTMLElement>("[data-empty]");

  readUrl(inputs);
  form.hidden = false;
  update();

  form.addEventListener("change", update);
  // "reset" fires before the checkboxes are cleared: update afterwards.
  form.addEventListener("reset", () => setTimeout(update));

  function update(): void {
    const selection = currentSelection(inputs, groups);
    let visible = 0;
    for (const item of items) {
      const show = matches(item, selection);
      item.hidden = !show;
      if (show) visible += 1;
    }
    if (count) count.textContent = countLabel(filterForm, visible);
    if (empty) empty.hidden = visible > 0;
    writeUrl(selection);
  }
}

function currentSelection(
  inputs: HTMLInputElement[],
  groups: string[],
): Selection {
  const selection: Selection = new Map(groups.map((g) => [g, new Set()]));
  for (const input of inputs) {
    if (input.checked) selection.get(input.name)?.add(input.value);
  }
  return selection;
}

function matches(item: HTMLElement, selection: Selection): boolean {
  return [...selection].every(([group, wanted]) => {
    if (wanted.size === 0) return true;
    const values = (item.getAttribute(`data-filter-${group}`) ?? "").split(" ");
    return values.some((value) => wanted.has(value));
  });
}

function readUrl(inputs: HTMLInputElement[]): void {
  const params = new URLSearchParams(window.location.search);
  for (const input of inputs) {
    const values = params.get(input.name)?.split(",") ?? [];
    input.checked = values.includes(input.value);
  }
}

function writeUrl(selection: Selection): void {
  const params = new URLSearchParams(window.location.search);
  for (const [group, values] of selection) {
    if (values.size > 0) params.set(group, [...values].join(","));
    else params.delete(group);
  }
  const query = params.toString().replaceAll("%2C", ",");
  const next = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  window.history.replaceState(null, "", next);
}

function countLabel(form: HTMLFormElement, n: number): string {
  const one = form.dataset["countOne"] ?? "1";
  const other = form.dataset["countOther"] ?? "{n}";
  return n === 1 ? one : other.replace("{n}", String(n));
}
