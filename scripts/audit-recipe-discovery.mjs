import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { load } from "js-yaml";

const read = file => readFileSync(file,"utf8");
const origin = "https://recipe.bloss0m.com";
const pairings = JSON.parse(read("src/data/recipe-pairings.json"));
const slugs = readdirSync("src/content/recipes").filter(f=>f.endsWith(".md")).map(f=>f.slice(0,-3));
const incoming = new Map(slugs.map(s=>[s,new Set()]));
const targets = new Set();
const locales = ["zh-TW","en","ja","ko"];
const paths = locale => locale==="zh-TW" ? "" : "/"+locale;
const maps = ["core-recipes","other-zh-recipes","en-recipes","ja-ko-pilot"];
const listed = new Set(maps.flatMap(map=>Array.from(read("dist/sitemap-"+map+".xml").matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1])));
const data = (slug,locale)=>load(read("src/content/recipes"+(locale==="zh-TW"?"":"-"+locale)+"/"+slug+".md").split(/^---\s*$/m)[1]);
const differences = [];
const translationStats = Object.fromEntries(locales.slice(1).map(locale => [locale,
  { times:0, servings:0, steps:0, ingredients:0, seasonings:0, tips:0, faqs:0, noFaq:0 }
]));
let count = 0;
for (const [from,{slug,reason}] of Object.entries(pairings)) {
  assert.ok(incoming.has(from) && incoming.has(slug) && from!==slug,from);
  assert.ok(!targets.has(slug) && reason.trim(),slug);
  targets.add(slug);
}
for (const slug of slugs) {
  const base = data(slug,"zh-TW");
  for (const locale of locales) {
    const path = paths(locale)+"/recipes/"+slug+"/";
    const html = read("dist"+path+"index.html");
    const url = origin+path;
    assert.ok(html.includes('rel="canonical" href="'+url+'"'),url);
    if (listed.has(url)) assert.doesNotMatch(html,/<meta[^>]*name="robots"[^>]*noindex/i,url);
    for (const peer of locales) {
      const alt = origin+paths(peer)+"/recipes/"+slug+"/";
      assert.ok(html.includes('hreflang="'+peer+'" href="'+alt+'"'),url+" → "+peer);
    }
    if (locale!=="zh-TW") {
      const translation = data(slug,locale);
      if (base.kitchenNote) {
        assert.ok(html.includes('"totalTime":"PT'+translation.totalTime+'M"'),url);
        if (slug==="air-fryer-garlic-mushrooms") {
          for (const index of [1,5]) assert.ok(html.includes(translation.steps[index]),url);
        }
      }
      const stats = translationStats[locale];
      for (const key of ["steps","ingredients","seasonings","tips","faqs"]) {
        if (base[key].length!==translation[key].length) stats[key]++;
      }
      if (translation.faqs.length===0) stats.noFaq++;
      if (base.servings!==translation.servings) stats.servings++;
      if (base.totalTime!==translation.totalTime) stats.times++;
      const changes = ["servings","prepTime","cookTime","totalTime"].filter(k=>base[k]!==translation[k]);
      if (changes.length) differences.push({slug,locale,changes,zh:base.totalTime,translated:translation.totalTime});

      continue;
    }
    for (const [,href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      const dest = new URL(href,url);
      const id = dest.pathname.match(/^\/recipes\/([^/]+)\/?$/)?.[1];
      if (dest.origin===origin && id && id!==slug) incoming.get(id)?.add(slug);
    }
    if (Object.hasOwn(pairings,slug)) {
      const pair = pairings[slug];
      assert.ok(html.includes(pair.reason) && html.includes('href="/recipes/'+pair.slug+'/"'),slug);
    }
    if (base.kitchenNote) {
      count++;
      assert.ok(html.includes('"totalTime":"PT'+base.totalTime+'M"'),url);
      for (const text of base.kitchenNote) assert.ok(html.includes(text),slug);
      assert.ok(html.includes('id="kitchen-question"'),slug);
    }
  }
}
assert.ok(count>=15);
const missing = [...incoming].filter(([,links])=>links.size===0).map(([slug])=>slug);
assert.deepEqual(missing,[],"Missing recipe inlinks: "+missing.join(", "));
console.log("Recipe discovery", {recipes:slugs.length, missing:missing.length, contextual:targets.size, notes:count, localePages:slugs.length*locales.length, metadataDifferences:differences.length});
if (process.argv.includes("--details")) {
  console.table(translationStats);
  console.table(differences);
}
assert.equal(differences.length,0,"Check translation timing and servings with --details");
