import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  budgets, defaults, planWeek, restoreWeek, shoppingList, swapChoices,
  timeLimits, toMeal, weeklyCost
} from "../src/lib/weekly-menu.js";

function meal(name, index = 0) {
  return toMeal({
    slug: name + index,
    data: {
      title: name, category: "飯麵", equipment: ["平底鍋"], totalTime: 12, servings: 1,
      ingredients: [{ name, amount: "1", unit: "份" }], seasonings: []
    }
  });
}

for (const food of ["牛奶", "奶油", "牛番茄", "牛蒡", "雞蛋", "肉桂粉"]) assert.equal(meal(food).cost, 40);
assert.equal(meal("牛絞肉").cost, 120);
const catalog = [
  ...Array.from({length: 8}, (_, i) => meal("豆腐", i)),
  meal("牛肉"), meal("雞胸肉"), meal("雞腿肉"),
  { ...meal("蛋糕"), dinner: false }, { ...meal("燉飯"), minutes: 40 }
];
const strict = { people: 4, budget: 280, minutes: 15 };
const week = planWeek(catalog, strict, () => 0.999);
assert.equal(weeklyCost(week), 280);
assert.equal(new Set(week.map(meal => meal.slug)).size, 7);
assert.deepEqual(swapChoices(catalog, strict, week, 3), [catalog[0]]);
assert.equal(planWeek(catalog.slice(2), strict), undefined);
assert.equal(weeklyCost(planWeek(catalog, defaults, () => 0.999)), 420);
assert.equal(planWeek(catalog.slice(0, 6), defaults), undefined);

const recipes = [
  { servings: 2, food: [["豆腐","150","公克"],["水","1/2","公升"],["蛋","1","顆"]],
    pantry: [["鹽","少許",""],["蒜頭","2","瓣"],["醬油","1/3","大匙"]] },
  { servings: 1, food: [["豆腐","0.5","盒"],["豆腐","40","克"],["蒜頭","2","瓣"],["水","250","毫升"]],
    pantry: [["鹽","少許",""],["醬油","1/3","大匙"]] }
];
const list = shoppingList(recipes, 2);
const item = name => list.find(row => row.name === name);
assert.equal(item("豆腐").quantity, "230克 ＋ 1盒");
assert.equal(item("蒜頭").quantity, "6瓣");
assert.equal(item("蒜頭").pantry, false);
assert.equal(item("水").quantity, "1000毫升");
assert.equal(item("鹽").quantity, "少許");
assert.equal(item("醬油").quantity, "1大匙");
assert.equal(item("醬油").pantry, true);
const merged = shoppingList([{ servings: 1, pantry: [], food: [
  ["Tomato", "0.3", "kg"], ["Tomatoes", "120", "g"], ["Egg", "1", ""], ["Eggs", "2", ""]
] }], 1, "en");
assert.deepEqual(merged.map(row => row.quantity), ["3", "420 g"]);
assert.ok(!shoppingList(recipes, 3).some(row => row.key === item("蛋").key));
assert.equal(shoppingList([{ servings: 2, food: [["歐包","2","片（共約 100 克）"]], pantry: [] }], 1)[0].quantity, "1片");

const stored = { ...strict, slugs: week.map(meal => meal.slug), checked: ["abc"] };
assert.deepEqual(restoreWeek(JSON.stringify(stored), catalog), { limits: strict, week, checked: new Set(["abc"]) });
for (const data of [null, "{", "[]", JSON.stringify({...stored, minutes: 5}), JSON.stringify({...stored, slugs: Array(7).fill("bad")})]) {
  assert.equal(restoreWeek(data, catalog), undefined);
}

if (!process.argv.includes("--unit-only")) {
  const html = readFileSync("dist/weekly-menu/index.html", "utf8");
  assert.match(html, /rel="canonical" href="https:\/\/recipe\.bloss0m\.com\/weekly-menu\/"/);
  for (const locale of ["zh-TW","en","ja","ko"]) {
    const prefix = locale === "zh-TW" ? "" : "/" + locale;
    const localized = readFileSync("dist" + prefix + "/weekly-menu/index.html", "utf8");
    assert.ok(localized.includes('href="' + prefix + '/tools/fridge-recipe/"'));
    assert.ok(localized.includes('href="' + prefix + '/recipes/garlic-tomato-tofu-eggs/"'));
    const context = JSON.parse(localized.match(/<script[^>]*id="weekly-context"[^>]*>(.*?)<\/script>/s)[1]);
    assert.equal(context.locale, locale);
    assert.ok(context.ingredients.some(item => item.slug === "egg"));
    const localizedMeals = JSON.parse(localized.match(/<script[^>]*id="weekly-data"[^>]*>(.*?)<\/script>/s)[1]);
    const names = new Set(localizedMeals.flatMap(meal => [...meal.food, ...meal.pantry].map(([name]) => name)));
    assert.deepEqual(new Set(Object.keys(context.pictures)), names, locale + " grocery illustrations");
    for (const slug of new Set(Object.values(context.pictures))) {
      assert.ok(readFileSync("dist/pantry/" + slug + ".webp").length > 0, slug);
    }
  }
  const meals = JSON.parse(html.match(/<script[^>]*id="weekly-data"[^>]*>(.*?)<\/script>/s)[1]);
  const demo = [...html.matchAll(/<li[^>]*data-slug="([^"]+)"/g)].map(match => meals.find(meal => meal.slug === match[1]));
  assert.equal(demo.length, 7);
  assert.ok(demo.every(meal => meal.dinner && meal.minutes <= defaults.minutes));
  assert.ok(weeklyCost(demo) <= defaults.budget);
  for (const minutes of timeLimits) for (const budget of budgets) {
    const plan = planWeek(meals, { people: 2, minutes, budget }, () => 0.9999);
    assert.equal(new Set(plan.map(meal => meal.slug)).size, 7);
    assert.ok(plan.every(meal => meal.dinner && (!minutes || meal.minutes <= minutes)));
    assert.ok(!budget || weeklyCost(plan) <= budget);
  }
}
console.log("Weekly menu checks passed.");
