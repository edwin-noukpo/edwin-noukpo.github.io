/**
 * /print: keep the projects listed in ?projects=a,b,c, in that order, in the
 * contents and in the pages. The checkboxes (screen only) build the list:
 * the order of the clicks is the order of the pages.
 * No parameter = every project, in the site's default order.
 */
export function initPrintSelection(): void {
  const choices = document.querySelector<HTMLElement>("[data-print-choices]");
  const button = document.querySelector<HTMLButtonElement>(
    "[data-print-button]",
  );
  const containers = [
    document.querySelector<HTMLElement>("[data-print-toc]"),
    document.querySelector<HTMLElement>("[data-print-projects]"),
  ].filter((el): el is HTMLElement => el !== null);
  if (!choices || containers.length === 0) return;
  const choiceList: HTMLElement = choices;

  const inputs = [
    ...choiceList.querySelectorAll<HTMLInputElement>("input[type=checkbox]"),
  ];
  const known = new Set(inputs.map((input) => input.value));
  let selection = (
    new URLSearchParams(window.location.search).get("projects") ?? ""
  )
    .split(",")
    .filter((id) => known.has(id));

  choiceList.hidden = false;
  if (button) {
    button.hidden = false;
    button.addEventListener("click", () => window.print());
  }

  choiceList.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    selection = input.checked
      ? [...selection, input.value]
      : selection.filter((id) => id !== input.value);
    update();
  });

  update();

  function update(): void {
    const shown = selection.length > 0 ? selection : [...known];
    for (const container of containers) {
      const items = [
        ...container.querySelectorAll<HTMLElement>(":scope > [data-print-id]"),
      ];
      for (const item of items) {
        item.hidden = !shown.includes(item.dataset["printId"] ?? "");
      }
      // Reorder following the selection.
      for (const id of shown) {
        const item = items.find((el) => el.dataset["printId"] === id);
        if (item) container.append(item);
      }
    }
    for (const input of inputs) {
      const rank = selection.indexOf(input.value);
      input.checked = rank >= 0;
      const label = input.parentElement?.querySelector("[data-print-rank]");
      if (label) label.textContent = rank >= 0 ? `#${rank + 1}` : "";
    }
    const url = new URL(window.location.href);
    if (selection.length > 0)
      url.searchParams.set("projects", selection.join(","));
    else url.searchParams.delete("projects");
    window.history.replaceState(
      null,
      "",
      url.toString().replaceAll("%2C", ","),
    );
  }
}
