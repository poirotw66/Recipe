import { readdirSync, readFileSync } from "node:fs";
import yaml from "js-yaml";
import { pathToFileURL } from "node:url";

export function compareRecipes(recipes) {
  const rows = recipes.map(({id, steps}) => {
    const text = steps.join("").replace(/[^a-zA-Z\u4e00-\u9fff]/g, "");
    const grams = new Set();
    for (let i = 0; i + 4 <= text.length; i++) grams.add(text.slice(i, i + 4));
    return {id, grams};
  });
  const pairs = [];
  for (const [i, a] of rows.entries()) {
    for (const b of rows.slice(0, i)) {
      let common = 0;
      for (const gram of a.grams) if (b.grams.has(gram)) common++;
      const score = common / (a.grams.size + b.grams.size - common || 1);
      pairs.push({a:a.id, b:b.id, score});
    }
  }
  return pairs.sort((x,y) => y.score - x.score);
}

export function readRecipes() {
  const dir = "src/content/recipes/";
  return readdirSync(dir).filter(file => file.endsWith(".md")).map(file => ({
    id: file.slice(0,-3),
    steps: yaml.load(readFileSync(dir + file,"utf8").split("---")[1]).steps
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const recipes = readRecipes();
  const pairs = compareRecipes(recipes);
  const flagged = pairs.filter(pair => pair.score >= 0.5);
  console.log({recipes:recipes.length, pairs:pairs.length, flagged:flagged.length,
    affected:new Set(flagged.flatMap(row => [row.a,row.b])).size, highest:pairs[0]});
  if (flagged.length) {
    console.table(flagged);
    process.exitCode = 1;
  }
}
