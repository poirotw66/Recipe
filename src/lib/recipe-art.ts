import labels from "../data/pantry-labels.json";
import { getIngredientMatchNames, ingredientItems } from "./taxonomy";
import type { LocalizedRecipeEntry } from "./recipe-locale";
import { pantryColor } from "./pantry";

// Exact recipe names take priority over broad guide aliases. For example,
// 牛絞肉 and 豬絞肉 both contain 絞肉 but need different illustrations.
const guides = new Map(ingredientItems.map(item => [item.slug, item]));
const artwork = new Map<string, string>();
for (const item of ingredientItems) {
  for (const name of getIngredientMatchNames(item)) artwork.set(name.trim().toLowerCase(), item.slug);
}
for (const [slug, names] of Object.entries(labels)) {
  for (const name of names) artwork.set(name, slug);
}

const staples = new Set(["water", "oil", "salt", "sugar", "black-pepper", "white-pepper"]);
const broccoliDishes = new Set(["sf-baked-thick-cut-pork-cream-rice", "sf-cheesy-chicken-egg-rice"]);

export function pantrySlug(name: string) {
  return artwork.get(name.trim().toLowerCase());
}

export function recipeArt(recipe: LocalizedRecipeEntry) {
  function illustration({ name }: { name: string }) {
    // The short shopping label can omit details in the recipe itself.
    if (name === "鮭魚" && recipe.slug.startsWith("smoked-salmon-")) return "smoked-salmon";
    if (name === "花椰菜" && broccoliDishes.has(recipe.slug)) return "broccoli";
    return pantrySlug(name);
  }
  const rows = recipe.data.ingredients.map(illustration);
  const seasonings = recipe.data.seasonings.map(illustration);
  const featured = [...rows, ...seasonings].filter((slug): slug is string => !!slug && !staples.has(slug));
  const pieces = [...new Set(featured)].slice(0, 4);
  const guide = pieces.map(slug => guides.get(slug)).find(item => !!item);
  return { rows, seasonings, pieces, tint: guide ? pantryColor(guide) : "#ffcf56" };
}
