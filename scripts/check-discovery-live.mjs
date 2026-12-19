import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { load } from "js-yaml";

const origin = "https://recipe.bloss0m.com";
const pairs = JSON.parse(readFileSync("src/data/recipe-pairings.json","utf8"));
const folder = "src/content/recipes/";
const checks = new Map();
function expectText(path, text) {
  if (!checks.has(path)) checks.set(path,[]);
  checks.get(path).push(text);
}
for (const [slug,pair] of Object.entries(pairs)) {
  const path = "/recipes/"+slug+"/";
  expectText(path,pair.reason);
  expectText(path,'href="/recipes/'+pair.slug+'/"');
  expectText("/recipes/"+pair.slug+"/","<h1");
}
for (const file of readdirSync(folder).filter(f=>f.endsWith(".md"))) {
  const recipe = load(readFileSync(folder+file,"utf8").split(/^---\s*$/m)[1]);
  if (!recipe.kitchenNote) continue;
  const path = "/recipes/"+file.slice(0,-3)+"/";
  for (const text of recipe.kitchenNote) expectText(path,text);
  for (const locale of ["","/en","/ja","/ko"]) expectText(locale+path,'"totalTime":"PT'+recipe.totalTime+'M"');
}

const queue = [...checks];
async function worker() {
  while (queue.length) {
    const [path,texts] = queue.shift();
    const url = origin+path;
    const response = await fetch(url,{redirect:"manual", signal:AbortSignal.timeout(20000)});
    assert.equal(response.status,200,path);
    const html = await response.text();
    assert.ok(html.includes('rel="canonical" href="'+url+'"'),path);
    assert.doesNotMatch(response.headers.get("x-robots-tag")||"",/noindex/i,path);
    assert.doesNotMatch(html,/<meta[^>]*name="robots"[^>]*noindex/i,path);
    for (const text of texts) assert.ok(html.includes(text),path+" missing "+text);
  }
}
await Promise.all(Array.from({length:4},worker));
console.log("Verified production recipe pages:",checks.size);
