import { getCollection } from "astro:content";

export async function recipeData() {
  return (await getCollection("recipes")).map(({slug,data})=>({
    slug, title:data.title, category:data.category, servings:data.servings,
    minutes:data.totalTime, prep:data.prepTime, cook:data.cookTime,
    equipment:[...new Set(data.equipment)],
    ingredients:[...new Set(data.ingredients.map(item=>item.name.trim()))],
    updated:data.updatedAt.toISOString().slice(0,10)
  })).sort((a,b)=>a.minutes-b.minutes || a.slug.localeCompare(b.slug));
}

export function median(values: number[]) {
  if (!values.length) throw new Error("No recipe times");
  const sorted = [...values].sort((a,b)=>a-b);
  return (sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])/2;
}
