import assert from "node:assert/strict";
import { drawDinner, filterDinners, pickNextDinner, restoreDinnerSelection } from "../src/lib/dinner-picker.js";

const recipes = [
  { slug: "dinner", totalTime: 20 },
  { slug: "quick", totalTime: 10 },
  { slug: "slow", totalTime: 30 },
  { slug: "snack", totalTime: 5 }
];

assert.equal(pickNextDinner(recipes, 10)?.slug, "quick");
assert.equal(pickNextDinner(recipes, 10, "quick")?.slug, "snack");
assert.equal(pickNextDinner(recipes, 10, "snack")?.slug, "quick");
assert.equal(pickNextDinner(recipes, 20)?.slug, "dinner");
assert.equal(pickNextDinner(recipes, 30)?.slug, "slow");
assert.equal(pickNextDinner(recipes, 30, "quick")?.slug, "slow");
assert.equal(pickNextDinner(recipes, 10, "slow")?.slug, "quick");
assert.equal(pickNextDinner(recipes, 4), undefined);
assert.equal(pickNextDinner([], 30), undefined);
assert.equal(pickNextDinner([recipes[1]], 10, "quick")?.slug, "quick");
assert.equal(recipes[0].slug, "dinner", "Selection must not reorder the source data");

const saved = JSON.stringify({ budget: 10, slug: "snack" });
assert.deepEqual(restoreDinnerSelection(saved, recipes), { budget: 10, slug: "snack" });
assert.deepEqual(
  restoreDinnerSelection(saved, recipes.map((recipe) => ({ ...recipe, title: "Translated title" }))),
  { budget: 10, slug: "snack" },
  "Restore by stable slug across languages, independent of translated labels"
);
assert.deepEqual(
  restoreDinnerSelection(JSON.stringify({ budget: 20, slug: "dinner", unexpected: "discard" }), recipes),
  { budget: 20, slug: "dinner" },
  "Only restore the supported fields"
);
for (const invalid of [
  null, undefined, "", "broken JSON", "null", "[]", "true", '"snack"',
  JSON.stringify({ budget: 15, slug: "snack" }),
  JSON.stringify({ budget: "10", slug: "snack" }),
  JSON.stringify({ budget: 10 }),
  JSON.stringify({ budget: 10, slug: 1 }),
  JSON.stringify({ budget: 10, slug: "removed-recipe" }),
  JSON.stringify({ budget: 10, slug: "slow" })
]) {
  assert.equal(restoreDinnerSelection(invalid, recipes), undefined);
}
assert.equal(restoreDinnerSelection(saved, []), undefined);
assert.equal(restoreDinnerSelection(saved, recipes.filter((recipe) => recipe.slug !== "snack")), undefined);
assert.equal(
  restoreDinnerSelection(saved, [{ slug: "snack", totalTime: 12 }]),
  undefined,
  "Reject a recipe whose time no longer fits the stored budget"
);
console.log("Dinner picker: time limits, cycling, budget changes, empty states, and session restoration passed.");

assert.equal(drawDinner(recipes, 4, "dinner"), undefined);
assert.equal(drawDinner(recipes, 20, "quick", () => 0).slug, "dinner");
assert.equal(drawDinner(recipes, 20, "dinner", () => 0.99).slug, "snack");
assert.equal(drawDinner([recipes[0]], 20, "dinner").slug, "dinner");

const meals = [
  { slug: "rice", totalTime: 10, calories: 450, cost: 40 },
  { slug: "fish", totalTime: 15, calories: 390, cost: 120 },
  { slug: "meat", totalTime: 30, calories: 500, cost: 60 },
  { slug: "unknown", totalTime: 10 }
];
assert.deepEqual(filterDinners(meals, 10, 450, 40), [meals[0]]);
assert.deepEqual(filterDinners(meals, 20, 400), [meals[1]]);
assert.deepEqual(filterDinners(meals, 30, 0, 60), [meals[0], meals[2]]);
assert.deepEqual(filterDinners(meals, 30), meals);
assert.deepEqual(filterDinners(meals, 30, 400, 80), []);
const filters = { budget: 20, calories: 450, cost: 40, slug: "rice" };
assert.deepEqual(restoreDinnerSelection(JSON.stringify(filters), meals), filters);
for (const change of [{ slug: "fish" }, { calories: 400 }, { calories: "450" }, { cost: 95 }]) {
  assert.equal(restoreDinnerSelection(JSON.stringify({ ...filters, ...change }), meals), undefined);
}
console.log("Dinner wheel: combined filters, missing metadata and stored limits passed.");
