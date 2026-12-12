import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import ts from "typescript";
import { createHash } from "node:crypto";
import { createIngredientLookup, resolveInputIngredients, rankRecipesForFridge } from "../src/lib/fridge.js";

const read = path => readFileSync(path, "utf8");
const root = "https://recipe.bloss0m.com";
const html = path => read("dist" + path + "index.html");
const sitemap = read("dist/sitemap-pages.xml");
for (const path of ["/editorial/", "/weekly-menu/"]) {
  assert.ok(sitemap.includes(root + path + "</loc>"));
  const page = html(path);
  assert.ok(page.includes('rel="canonical" href="' + root + path + '"'));
  assert.ok(html("/").includes('href="' + path + '"'));
  assert.doesNotMatch(page, /name="robots"[^>]*noindex/);
}
assert.ok(html("/about/").includes('id="author"'));
assert.match(html("/editorial/"), /AI 生成草稿/);
assert.match(html("/privacy-policy/"), /本機儲存/);
const data = JSON.parse(html("/tools/fridge-recipe/").match(/<script[^>]*id="fridge-tool-data"[^>]*>(.*?)<\/script>/s)[1]);
const { matched } = resolveInputIngredients(["雞蛋", "豆腐", "番茄"], createIngredientLookup(data.ingredients));
const ranked = rankRecipesForFridge(data.recipes, matched);
assert.equal(ranked[0].slug, "garlic-tomato-tofu-eggs");
const roll = ranked.find(r => r.slug === "dh-truffle-cheese-egg-roll");
assert.ok(roll.missingIngredients.some(s => s.includes("起司")));
assert.ok(roll.missingIngredients.some(s => s.includes("松露")));
const quick = html("/quick-meals/");
for (const id of ["rice", "greens", "salad"]) {
  assert.ok(quick.includes(`href="#${id}"`) && quick.includes(`id="${id}"`), id);
}
let checked = 0;
let illustrated = 0;
const stories = JSON.parse(read("src/data/cooking-stories.json"));
const assets = new Set();
const fileDigests = new Map();
let pictureCount = 0;
let picturePages = 0;
for (const [slug, [, , count]] of Object.entries(stories)) {
  for (let n = 1; n <= count; n++) {
    const asset = "/steps/" + slug + "/" + n + ".webp";
    const bytes = readFileSync("dist" + asset);
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", asset);
    const digest = createHash("sha256").update(bytes).digest("hex");
    assert(!fileDigests.has(digest), "Repeated process image " + asset + " and " + fileDigests.get(digest));
    fileDigests.set(digest, asset);
    assets.add(asset);
  }
}
const decodeStep = html => html.replace(/<\/?mark>/g, "").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
assert.ok(readFileSync("dist/step-tools.webp").length > 0);
for (const prefix of ["", "/en", "/ja", "/ko"]) {
  const fridge = html(prefix + "/tools/fridge-recipe/");
  const pantry = new Set([...fridge.matchAll(/data-quick-ingredient="[^"]+"[^>]*data-slug="([^"]+)"/g)].map(m => m[1]));
  for (const slug of pantry) assert.ok(readFileSync("dist/pantry/" + slug + ".webp").length > 0, slug);
  assert.equal(pantry.size, JSON.parse(read("src/data/ingredients.json")).length, prefix + " pantry");
  assert.ok(fridge.includes("data-stock-note") && fridge.includes('form="fridge-form"'));
  const dishes = JSON.parse(html(prefix + "/").match(/data-choices="([^"]+)"/)[1].replaceAll("&#34;", '"').replaceAll("&amp;", "&"));
  const menu = JSON.parse(html(prefix + "/weekly-menu/").match(/id="weekly-data"[^>]*>(.*?)<\/script>/s)[1]);
  for (const dish of dishes) {
    assert.equal(dish.weekly, prefix + "/weekly-menu/?recipe=" + dish.slug);
    assert.equal(dish.cost, menu.find(item => item.slug === dish.slug)?.cost);
    assert.ok(dish.calories > 0 && dish.cost > 0);
  }
  for (const dir of readdirSync("dist" + prefix + "/recipes", { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const path = prefix + "/recipes/" + dir.name + "/";
    const page = html(path);
    if (!prefix) {
      for (const id of ["ingredients", "method", "tips"]) {
        assert.ok(page.includes(`href="#${id}"`) && page.includes(`id="${id}"`), path);
      }
      const recipe = [...page.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
        .map(match => JSON.parse(match[1])).find(entry => entry["@type"] === "Recipe");
      const list = page.match(/<form[^>]*class="cook-progress"[^>]*>(.*?)<\/form>/s)?.[1];
      assert.ok(list?.includes('type="reset"'), path);
      assert.equal(list.match(/type="checkbox"/g)?.length, recipe.recipeInstructions.length, path);
      for (const { position } of recipe.recipeInstructions) {
        assert.ok(list.includes(`id="step-${position}"`) && list.includes(`aria-label="完成第 ${position} 步"`), path);
      }
    }
    const credit = page.match(/<aside[^>]*data-recipe-credit[^>]*>[\s\S]*?<\/aside>/)?.[0];
    assert.ok(credit, path);
    assert.ok(credit.includes('href="' + prefix + '/about/"'), path);
    assert.ok(credit.includes(encodeURIComponent(root + path)), path);
    assert.match(credit, /AI/);
    const schema = [...page.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
      .map(match => JSON.parse(match[1])).find(s => s["@type"] === "Recipe");
    const scenes = [...page.matchAll(/<button class="step-open"[^>]*>[\s\S]*?data-tool="([a-z]+)"[\s\S]*?<label class="step-text">\s*<span>(.*?)<\/span>/gs)];
    assert.equal(scenes.length, schema.recipeInstructions.length, path);
    const labels = Array.from(page.matchAll(/class="step-copy">\s*<small>[^<]+<\/small>\s*<strong>([^<]+)<\/strong>/g), m => m[1]);
    assert.equal(labels.length, scenes.length, path);
    assert.equal(new Set(labels).size, labels.length, path + " repeated action");
    assert.equal((page.match(/class="food-icon"/g) ?? []).length, schema.recipeIngredient.length, path + " all ingredients illustrated");
    const pictures = Array.from(page.matchAll(/class="story-frame" src="([^"]+)"/g), m => m[1]);
    for (const pic of pictures) assert(assets.has(pic), path + " " + pic);
    if (pictures.length) picturePages++;
    pictureCount += pictures.length;
    assert(Object.hasOwn(stories, dir.name), "Missing cooking story for " + path);
    assert.equal(scenes.length, stories[dir.name][2], path);
    assert.deepEqual(pictures, scenes.map((_,i) => "/steps/" + dir.name + "/" + (i+1) + ".webp"), path);
    for (const [i, [,tool, text]] of scenes.entries()) {
      assert.ok(tool && tool !== "undefined", path);
      assert.equal(decodeStep(text).replace(/\s+/g, " "), schema.recipeInstructions[i].text.replace(/\s+/g, " "), path + " step " + (i+1));
      illustrated++;
    }
    assert.ok(credit.includes(schema.author.name) && credit.includes(schema.dateModified), path);
    if (!prefix) {
      assert.ok(credit.includes('href="/editorial/"'));
    }
    assert.ok(page.includes('href="' + prefix + '/weekly-menu/?recipe=' + dir.name + '"'), path);
    assert.ok(page.includes('class="cook-mode"') && page.includes('class="dish"'), path);
    for (const [, slug] of page.matchAll(/src="\/pantry\/([^"]+)\.webp"/g)) {
      assert.ok(readFileSync("dist/pantry/" + slug + ".webp").length > 0, path + " " + slug);
    }
    checked++;
  }
}
assert.equal(checked, Object.keys(stories).length * 4);
assert.equal(pictureCount, assets.size * 4);
assert.equal(picturePages, checked);
const js = ts.transpile(read("src/lib/fridge-indexing.ts"), { module: ts.ModuleKind.ESNext });
const { applyFridgeQueryRobots } = await import("data:text/javascript," + encodeURIComponent(js));
for (const [path, excluded] of [
  ["/ja/weekly-menu/?recipe=test", true], ["/ko/weekly-menu/", false], ["/en/weekly-menu/?recipe=test", true],
  ["/weekly-menu/", false], ["/weekly-menu/?recipe=test", true], ["/weekly-menu/?utm_source=test", false],
  ["/tools/fridge-recipe/?missing=0", true], ["/tools/fridge-recipe/?strict=1", true],
  ["/tools/fridge-recipe/?ingredients=egg", true], ["/recipes/?recipe=test", false]
]) {
  const result = applyFridgeQueryRobots(new Response("ok"), new URL(path, root));
  assert.equal(result.headers.get("X-Robots-Tag"), excluded ? "noindex, follow" : null);
}
assert.ok(JSON.parse(read("wrangler.jsonc")).assets.run_worker_first.includes("/weekly-menu/*"));
console.log("Cooking process artwork:", assets.size, "images on", picturePages, "pages,", pictureCount, "placements");
console.log("Illustrated cooking steps checked against Recipe JSON-LD:", illustrated);
console.log("Editorial credits, correction links and tool entry points verified on", checked, "recipes.");
