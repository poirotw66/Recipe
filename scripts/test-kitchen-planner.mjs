import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {lineCost, usedAmount, summarize, suggestPair, commonNames} from "../src/lib/kitchen-math.js";

const file = path => readFileSync(path,"utf8");
const html = path => file("dist"+path+"index.html");
const lessons = JSON.parse(file("src/data/cooking-lessons.json"));
const classics = JSON.parse(file("src/data/kitchen-guides.json"));
const hub = html("/guides/");
const map = file("dist/sitemap-pages.xml");
const compare = html("/tools/compare/");
const catalog = JSON.parse(compare.match(/<script[^>]*id="kitchen-catalog"[^>]*>([^<]+)<\/script>/)[1]);
assert.ok(catalog.length>=289);
assert.equal(new Set([...classics,...lessons].map(l=>l.path)).size,20);
for (const path of ["/guides/","/tools/compare/","/tools/cost/",...lessons.map(l=>l.path)]) {
  assert.ok(map.includes(path+"</loc>"),path);
  const page = html(path);
  assert.ok(page.includes('rel="canonical" href="https://recipe.bloss0m.com'+path+'"'),path);
  assert.doesNotMatch(page,/hreflang="(en|ja|ko)"/);
}
const hasLink = (page,path)=>assert.ok(page.includes('href="'+path+'"'),path);
for (const lesson of [...classics,...lessons]) hasLink(hub,lesson.path);
for (const lesson of lessons) {
  const page = html(lesson.path);
  assert.equal(lesson.sections.length,4);
  assert.ok(lesson.sections.map(s=>s[1]).join("").length>=250);
  assert.ok(lesson.recipes.length>=2);
  for (const [kind,ids] of [["recipes",lesson.recipes],["ingredients",lesson.ingredients]]) {
    for (const slug of ids) {
      const path = "/"+kind+"/"+slug+"/";
      hasLink(page,path);
      hasLink(html(path),lesson.path);
    }
  }
  if (lesson.problem) hasLink(page,"/troubleshooting/"+lesson.problem+"/");
}
for (const r of catalog) {
  const other = suggestPair(r,catalog);
  assert.notEqual(other.slug,r.slug);
  assert.deepEqual(commonNames(r,other).sort(),commonNames(other,r).sort());
  const recipe = html("/recipes/"+r.slug+"/");
  for (const mode of ["compare","cost"]) hasLink(recipe,"/tools/"+mode+"/#recipes="+r.slug);
  for (const item of [...r.ingredients,...r.seasonings]) {
    const n = usedAmount(item,r.servings,12);
    assert.ok(n===null || Number.isFinite(n));
  }
}
assert.equal(usedAmount({name:"油",amount:"1/2",unit:"匙"},2,3),.75);
assert.equal(usedAmount({name:"炸油",amount:"1",unit:"公升"},2,8),1);
assert.equal(usedAmount({name:"鹽",amount:"少許",unit:""},2,3),null);
for (const invalid of ["",null,undefined,"-2","1e4","12元"," "]) {
  assert.equal(lineCost(invalid,3,1),null);
  assert.equal(lineCost(20,invalid,1),null);
}
assert.equal(lineCost(80,10,2),16);
assert.equal(lineCost("0","1",2),0);
assert.equal(lineCost(10,0,1),null);
assert.deepEqual(summarize([16,0,null,2.5],2),{total:18.5,each:9.25,missing:1});
assert.throws(()=>summarize([],0),RangeError);
console.log("Kitchen planner OK:",catalog.length,"recipes, 20 guides, portion and cost cases");
