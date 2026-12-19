import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

// Public HTTP observations only. Indexing and Google-selected canonicals require GSC.
const origin = "https://recipe.bloss0m.com";
const guides = JSON.parse(readFileSync("src/data/kitchen-guides.json", "utf8"));
const topics = JSON.parse(readFileSync("src/data/troubleshooting.json", "utf8"));
const helpPages = ["/tools/substitutions/", "/troubleshooting/"];
const topicPaths = topics.map(t => "/troubleshooting/" + t.slug + "/");
const pilot = guides.find(g => g.path === "/guides/stir-fry-moisture/");
const recipes = new Set(guides.flatMap(g => [...g.recipes, ...(g.comparisons ?? [])]));
const ingredients = new Set(guides.flatMap(g => g.ingredients));
const lessons = JSON.parse(readFileSync("src/data/cooking-lessons.json","utf8"));
const priority = ["/", "/guides/", "/tools/compare/", "/tools/cost/", ...lessons.map(lesson => lesson.path), ...guides.map(g => g.path), ...Array.from(recipes, s => "/recipes/" + s + "/"),
  ...Array.from(ingredients, s => "/ingredients/" + s + "/")];
async function get(path) {
  const response = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, path + " returned " + response.status);
  return { body: await response.text(), robots: response.headers.get("x-robots-tag") ?? "" };
}
async function locations(path) {
  const { body } = await get(path);
  const rows = Array.from(body.matchAll(/<loc>([^<]+)<\/loc>/g), ([, href]) => {
    assert.ok(href.startsWith(origin + "/"), href);
    return href.slice(origin.length);
  });
  assert.ok(rows.length, "Empty sitemap " + path);
  return rows;
}
const maps = await locations("/sitemap-index.xml");
const groups = await Promise.all(maps.map(locations));
const core = groups[maps.indexOf("/sitemap-core-recipes.xml")];
assert.deepEqual(core?.slice().sort(),pilot.recipes.map(s=>"/recipes/"+s+"/").sort());
const urls = new Set(groups.flat());
assert.equal(urls.size, groups.flat().length);
const states = ["/tools/fridge-recipe/?ingredients=egg", "/weekly-menu/?recipe=" + pilot.recipes[0]];
const paths = [...priority, ...helpPages, ...topicPaths, "/about/", "/editorial/", "/weekly-menu/", "/tools/fridge-recipe/", ...states];
const checks = await Promise.all(paths.map(async path => {
  const { body, robots } = await get(path);
  const clean = path.split("?")[0];
  if (path === "/") for (const target of [...core, ...helpPages]) assert.ok(body.includes('href="'+target+'"'), target);
  if (path === "/guides/") {
    for (const lesson of [...guides,...lessons]) assert.ok(body.includes('href="'+lesson.path+'"'),lesson.path);
  }
  if (path === "/tools/compare/" || path === "/tools/cost/") {
    assert.ok(body.includes('data-planner="'+path.split("/")[2]+'"') && body.includes('id="kitchen-catalog"'),path);
  }
  if (path === "/tools/substitutions/") assert.ok(body.includes('id="swap-search"') && body.includes("search-signals.js"),path);
  if (path === "/troubleshooting/") for (const target of topicPaths) assert.ok(body.includes('href="'+target+'"'),target);
  if (topicPaths.includes(path)) {
    const topic = topics[topicPaths.indexOf(path)];
    assert.ok(body.includes(topic.done),path);
    for (const slug of topic.recipes) assert.ok(body.includes('/recipes/'+slug+'/#method'),slug);
  }
  assert.ok(body.includes('rel="canonical" href="' + origin + clean + '"'), path);
  assert.ok(urls.has(clean), clean);
  const excluded = /noindex/i.test(robots) || /<meta[^>]+name="robots"[^>]+noindex/i.test(body);
  assert.equal(excluded, states.includes(path), path);
  for (const guide of guides) {
    const targets = [
      ...[...guide.recipes, ...(guide.comparisons ?? [])].map(slug => `/recipes/${slug}/`),
      ...guide.ingredients.map(slug => `/ingredients/${slug}/`)
    ];
    if (path === "/" || targets.includes(path)) {
      assert.ok(body.includes(`href="${guide.path}"`), path + " → " + guide.path);
    }
    if (path === guide.path) {
      for (const target of targets) assert.ok(body.includes(`href="${target}"`), path + " → " + target);
    }
  }
  if (path.startsWith("/recipes/")) {
    assert.ok(body.includes("data-swaps") && body.includes('href="/tools/substitutions/"'),path);
    assert.ok(body.includes("data-recipe-credit"), path);
    for (const mode of ["cost","compare"]) assert.ok(body.includes('href="/tools/'+mode+'/#recipes='+path.split("/")[2]+'"'),path);
    assert.ok(body.includes('href="/weekly-menu/?recipe=' + path.split("/")[2] + '"'), path);
  }
  return { path, status: 200, canonical: clean, excluded };
}));
console.log(JSON.stringify({
  observed: new Date().toISOString(),
  sitemaps: Object.fromEntries(maps.map((map, i) => [map, groups[i].length])),
  unique: urls.size, checks
}, null, 2));
