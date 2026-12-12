import { track } from "./engagement";
import { defaults, planWeek, restoreWeek, shoppingList, swapChoices, toMeal, weeklyCost } from "./weekly-menu.js";

import type { WeekLabels } from "../i18n/weekly-menu";
import { createIngredientLookup, resolveInputIngredients, splitIngredientInput } from "./fridge.js";

type Meal = ReturnType<typeof toMeal>;
const shoppingAliases: Record<string, string[]> = {
  pork: ["Ground pork", "豚ひき肉", "돼지고기 다짐"],
  udon: ["Udon noodles", "우동면"],
  pasta: ["スパゲッティ", "스파게티"],
  tofu: ["단단한 두부"]
};

export function startWeeklyMenu() {
  const root = document.querySelector<HTMLElement>(".weekly")!;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const catalog: Meal[] = JSON.parse(get("#weekly-data").textContent!);
  const { locale, prefix, w, ingredients, pictures }: {
    locale: string; prefix: string; w: WeekLabels;
    pictures: Record<string, string>;
    ingredients: {slug: string; name: string; aliases: string[]}[];
  } = JSON.parse(get("#weekly-context").textContent!);
  const weekdays = w.days.split(" ");
  const fmt = (text: string, n: number) => text.replace("%", String(n));
  const lookup = createIngredientLookup(ingredients.map(item => ({
    ...item, aliases: [...item.aliases, ...shoppingAliases[item.slug] ?? []]
  })));
  const storageKey = "bloom-weekly-menu-v1" + (prefix ? "-" + locale : "");
  const fridgeKey = "bloom-fridge-v1-" + locale;
  function stock() {
    try {
      const { ingredients } = JSON.parse(localStorage.getItem(fridgeKey) ?? "{}");
      return splitIngredientInput(typeof ingredients === "string" ? ingredients : "");
    } catch { return []; }
  }
  const days = [...root.querySelectorAll<HTMLElement>(".days li")];
  const findMeal = (slug: string | null | undefined) => catalog.find(meal => meal.slug === slug);
  const notice = get("#notice");
  const storage = get("#storage");
  const people = get<HTMLSelectElement>("#party-size");
  const budget = get<HTMLSelectElement>("#week-budget");
  const minutes = get<HTMLSelectElement>("#minutes");
  const target = get<HTMLSelectElement>("#target-day");
  const picker = get<HTMLDialogElement>("#picker");
  const search = get<HTMLInputElement>("#meal-search");
  const copy = get<HTMLButtonElement>("#copy");
  const manual = get<HTMLTextAreaElement>("#manual-copy");
  const copyStatus = get("#copy-status");
  const incoming = findMeal(new URLSearchParams(location.search).get("recipe"));
  let saved;
  try {
    saved = restoreWeek(localStorage.getItem(storageKey), catalog);
  } catch {
    // The planner also works without browser storage.
  }
  let week: Meal[] = saved?.week ?? days.map(day => findMeal(day.dataset.slug)!);
  const limits = saved?.limits ?? { ...defaults };
  const checked = new Set<string>(saved?.checked);
  const stocked = new Set<string>();
  const include = new Set<string>(saved?.include);
  let hasStock = false;
  const ready = (key: string) => checked.has(key) || (stocked.has(key) && !include.has(key));
  people.value = String(limits.people);
  budget.value = String(limits.budget);
  minutes.value = String(limits.minutes);
  let shopping: ReturnType<typeof shoppingList> = [];

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        ...limits, slugs: week.map(meal => meal.slug), checked: [...checked], include: [...include]
      }));
      storage.textContent = w.saved;
    } catch {
      storage.textContent = w.error;
    }
  }

  function updateProgress() {
    const left = shopping.filter(item => !ready(item.key)).length;
    const meter = get<HTMLProgressElement>("#shopping-meter");
    meter.max = shopping.length || 1;
    meter.value = shopping.length - left;
    get("#stock-message").textContent = hasStock ? fmt(w.skipped, stocked.size - include.size) : w.noStock;
    get("#progress").textContent = left ? fmt(w.left, left) : w.done;
    copy.disabled = !left;
    get<HTMLButtonElement>("#uncheck").disabled = left === shopping.length;
    manual.hidden = true;
    copyStatus.textContent = "";
    persist();
  }

  function showList() {
    shopping = shoppingList(week, limits.people, locale);
    stocked.clear();
    const tokens = stock();
    const { matched, unresolved } = resolveInputIngredients(tokens, lookup);
    const slugs = new Set(matched.map(item => item.slug));
    const other = new Set(unresolved.map(name => name.toLowerCase()));
    const find = (name: string) => lookup.get(name.normalize("NFKC").trim().toLowerCase());
    for (const item of shopping) {
      if (slugs.has(find(item.name)?.slug) || other.has(item.name.toLowerCase())) stocked.add(item.key);
    }
    for (const key of include) if (!stocked.has(key)) include.delete(key);
    hasStock = tokens.length > 0;
    for (const key of checked) {
      if (!shopping.some(item => item.key === key)) checked.delete(key);
    }
    const food = get("#food");
    const pantry = get("#pantry");
    food.replaceChildren();
    pantry.replaceChildren();
    for (const item of shopping) {
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = ready(item.key);
      box.addEventListener("change", () => {
        if (stocked.has(item.key)) {
          checked.delete(item.key);
          if (box.checked) include.delete(item.key);
          else include.add(item.key);
        } else if (box.checked) checked.add(item.key);
        else checked.delete(item.key);
        updateProgress();
      });
      const name = document.createElement("span");
      const amount = document.createElement("strong");
      name.textContent = item.name;
      amount.textContent = item.quantity;
      const art = pictures[item.name] ?? find(item.name)?.slug;
      const icon = document.createElement("span");
      icon.className = "grocery-art";
      if (art) {
        const img = new Image(48,48);
        img.alt = "";
        img.loading = "lazy";
        img.src = "/pantry/" + art + ".webp";
        icon.append(img);
      } else {
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = item.pantry ? "✳" : "✿";
      }
      if (stocked.has(item.key)) {
        const badge = document.createElement("small");
        badge.textContent = w.stocked;
        name.append(badge);
      }
      label.append(box, icon, name, amount);
      (item.pantry ? pantry : food).append(label);
    }
    get("#quantities").textContent = fmt(w.people, limits.people) + " · " + w.quantities;
    updateProgress();
  }

  function render(message: string) {
    notice.textContent = message;
    const cost = weeklyCost(week);
    const warnings = [];
    if (limits.budget && cost > limits.budget) warnings.push(fmt(w.over, (cost - limits.budget) * limits.people));
    const longDays = weekdays.filter((_, i) => limits.minutes && week[i].minutes > limits.minutes);
    if (longDays.length) warnings.push(w.long + " · " + longDays.join(", "));
    get("#caution").textContent = warnings.join(" · ");
    get("#cost").textContent = fmt(w.people, limits.people) + " · " + fmt(w.cost, cost * limits.people);
    const dayIndex = target.selectedIndex;
    target.replaceChildren();
    week.forEach((meal, i) => {
      const day = days[i];
      day.querySelector("a")!.href = prefix + "/recipes/" + meal.slug + "/";
      day.querySelector("img")!.src = meal.image;
      day.querySelector("strong")!.textContent = meal.title;
      day.querySelector("small")!.textContent = [fmt(w.min, meal.minutes), meal.equipment, fmt(w.each, meal.cost)].join(" · ");
      target.add(new Option(weekdays[i] + " ・ " + meal.title, String(i)));
    });
    target.selectedIndex = Math.max(dayIndex, 0);
    showList();
  }

  function replaceDay(index: number, meal: Meal) {
    week[index] = meal;
    render(weekdays[index] + " · " + meal.title);
  }

  let selectedDay = 0;
  function showResults() {
    const query = search.value.trim().toLowerCase();
    const results = get("#results");
    results.replaceChildren();
    for (const meal of catalog) {
      if (query && !meal.title.toLowerCase().includes(query)
        && !meal.food.some(([name]) => name.toLowerCase().includes(query))) continue;
      const choice = document.createElement("button");
      choice.type = "button";
      choice.textContent = meal.title;
      const meta = document.createElement("small");
      meta.textContent = fmt(w.min, meal.minutes) + " · " + fmt(w.each, meal.cost);
      choice.append(meta);
      choice.addEventListener("click", () => {
        replaceDay(selectedDay, meal);
        picker.close();
      });
      results.append(choice);
    }
    if (!results.childElementCount) results.textContent = w.empty;
    results.scrollTop = 0;
  }

  search.addEventListener("input", showResults);
  get("#close-picker").onclick = () => picker.close();
  days.forEach((day, i) => {
    day.querySelector<HTMLElement>(".actions")!.hidden = false;
    day.querySelector<HTMLButtonElement>("[data-swap]")!.onclick = () => {
      const choices = swapChoices(catalog, limits, week, i);
      if (!choices.length) {
        notice.textContent = w.relax;
        return;
      }
      replaceDay(i, choices[Math.floor(Math.random() * choices.length)]);
    };
    day.querySelector<HTMLButtonElement>("[data-pick]")!.onclick = () => {
      selectedDay = i;
      get("#pick-title").textContent = weekdays[i] + " · " + w.pick;
      search.value = "";
      showResults();
      picker.showModal();
    };
  });

  if (incoming) {
    get("#incoming").hidden = false;
    get("#incoming-title").textContent = incoming.title;
    const closeIncoming = () => {
      get("#incoming").hidden = true;
      const url = new URL(location.href);
      url.searchParams.delete("recipe");
      history.replaceState(history.state, "", url);
    };
    get("#dismiss-recipe").onclick = closeIncoming;
    get("#place-recipe").onclick = () => {
      replaceDay(target.selectedIndex, incoming);
      closeIncoming();
    };
  }

  people.onchange = () => {
    limits.people = Number(people.value);
    render(w.recalc);
  };
  budget.onchange = minutes.onchange = () => {
    limits.budget = Number(budget.value);
    limits.minutes = Number(minutes.value);
    render(w.apply);
  };
  get("#generate").onclick = () => {
    const next = planWeek(catalog, limits);
    if (!next) {
      notice.textContent = w.relax;
      return;
    }
    week = next;
    track("menu_generate");
    render(w.ready);
  };
  get("#uncheck").onclick = () => {
    checked.clear();
    for (const key of stocked) include.add(key);
    showList();
  };
  copy.onclick = async () => {
    const lines = shopping.filter(item => !ready(item.key)).map(item => item.name + " " + item.quantity);
    const text = w.shopping + " · " + fmt(w.people, limits.people) + "\n" + lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      track("shopping_copy");
      copyStatus.textContent = fmt(w.copied, lines.length);
    } catch {
      copyStatus.textContent = w.fallback;
      manual.value = text;
      manual.hidden = false;
      manual.select();
    }
  };

  get(".settings").hidden = false;
  get("#shopping").hidden = false;
  render("");
  window.addEventListener("storage", e => { if (e.key === fridgeKey) showList(); });
  window.addEventListener("pageshow", e => { if (e.persisted) showList(); });
}
