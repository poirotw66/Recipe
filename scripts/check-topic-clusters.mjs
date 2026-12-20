import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {load} from "js-yaml";

const read = file => readFileSync(file,"utf8");
const topics = JSON.parse(read("src/data/ingredient-clusters.json"));
const reviewed = JSON.parse(read("docs/specs/032-topic-clusters/reviewed.json"));
const origin = "https://recipe.bloss0m.com";
const live = process.argv.includes("--live");
const checks = new Map();
function check(path, validate) {
  if (!checks.has(path)) checks.set(path,[]);
  checks.get(path).push(validate);
}
function schema(html,type) {
  const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
  const item = blocks.map(m=>JSON.parse(m[1])).find(o=>o["@type"]===type);
  assert.ok(item,type);
  return item;
}
const href = (html,url)=>assert.ok(html.includes('href="'+url+'"'),url);
const source = (slug,suffix="")=>load(read("src/content/recipes"+suffix+"/"+slug+".md").split(/^---\s*$/m)[1]);
assert.equal(new Set(reviewed).size,41);
for (const slug of reviewed) {
  const base = source(slug);
  for (const lang of ["en","ja","ko"]) {
    const r=source(slug,"-"+lang);
    const path="/"+lang+"/recipes/"+slug+"/";
    for (const key of ["prepTime","cookTime","totalTime","servings"]) assert.equal(r[key],base[key],path+key);
    assert.equal(r.totalTime,r.prepTime+r.cookTime,path);
    assert.equal(r.faqs.length,base.faqs.length,path);
    assert.equal(r.steps.length,base.steps.length,path);
    assert.equal(new Set(r.faqs.map(q=>q.question)).size,r.faqs.length,path);
    const body=[...r.steps,...r.tips,...r.faqs.map(f=>f.answer)].join(" ");
    if(slug==="dh-seaweed-oyster-soondubu") {
      const minimum = /(?:at least 3 minutes|3分以上|최소 3분)/;
      assert.match(r.steps.at(-2),minimum,path);
      assert.match(r.faqs[0].answer,minimum,path);
      assert.doesNotMatch(body,/45\s*(?:seconds|秒|초)/,path);
    }
    if(slug==="sf-cheesy-local-sausage-cream-pasta") {
      assert.match(r.steps.at(-1),/basil|バジル|바질/,path);
      assert.match(r.steps.at(-1),/cheese|チーズ|치즈/,path);
    }
    if(slug==="sf-second-floor-fiesta-shrimp-penne") assert.match(r.steps.at(-1),/shrimp|えび|새우/,path);
    if(slug==="beef-carrot-soup") assert.match(r.steps[2],/40\s*(minutes|分|분)/);
    if(slug==="sf-spicy-spanish-surf-and-turf-rice") assert.doesNotMatch(body,/40\s*g|120\s*g|200\s*ml/i);
    if(slug==="sf-worcester-meat-sauce-omelette") assert.doesNotMatch(body,/40\s*g/i);
    check(path,html=>{
      const recipe=schema(html,"Recipe");
      for(const k of ["prepTime","cookTime","totalTime"]) assert.equal(recipe[k],"PT"+base[k]+"M",path);
      assert.deepEqual(recipe.recipeInstructions.map(item=>item.text),r.steps,path);
      const faq=schema(html,"FAQPage");
      assert.deepEqual(faq.mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),r.faqs.map(q=>[q.question,q.answer]),path);
    });
  }
}
assert.equal(new Set(topics.map(c=>c.slug)).size,4);
for (const c of topics) {
  const path="/ingredients/"+c.slug+"/";
  for(const site of ["/","/guides/"]) check(site,h=>href(h,path+"#choose"));
  assert.equal(new Set(c.choices.map(d=>d.recipe)).size,4);
  check(path,h=>{
    assert.ok(h.includes('id="choose"') && h.includes(c.title) && h.includes(c.answer),path);
    assert.equal(schema(h,"FAQPage").mainEntity[0].name,c.question);
    href(h,"/guides/"+c.guide+"/");
    href(h,"/troubleshooting/"+c.problem+"/");
    for(const d of c.choices) {
      href(h,"/recipes/"+d.recipe+"/");
      assert.ok(h.includes(d.reason),d.recipe);
    }
  });
  for(const d of c.choices) check("/recipes/"+d.recipe+"/",h=>href(h,path+"#choose"));
}
if (!live) {
  const research=read("docs/specs/032-topic-clusters/spec.md");
  const queries=[...research.matchAll(/^\| [AB] \| ([^|]+) \| [^|]+ \| (\/[^ ]+\/) \|/gm)];
  assert.equal(new Set(queries.map(m=>m[1])).size,24);
  for (const [,,path] of queries) {
    const page=read("dist"+path+"index.html");
    assert.ok(page.includes('rel="canonical" href="'+origin+path+'"'),path);
  }
}
const queue=[...checks];
async function worker() {
  while(queue.length) {
    const [path,validators]=queue.shift();
    let html;
    if (live) {
      const response=await fetch(origin+path,{redirect:"manual",signal:AbortSignal.timeout(20000)});
      assert.equal(response.status,200,path);
      assert.doesNotMatch(response.headers.get("x-robots-tag")??"",/noindex/i,path);
      html=await response.text();
    } else html=read("dist"+path+"index.html");
    assert.ok(html.includes('rel="canonical" href="'+origin+path+'"'),path);
    assert.doesNotMatch(html,/<meta[^>]*name="robots"[^>]*noindex/i,path);
    for(const validate of validators) validate(html);
  }
}
await Promise.all(Array.from({length:4},worker));
console.log(live?"Production":"Build","checked",checks.size,"pages,",reviewed.length*3,"translations,",topics.length,"ingredient clusters.");
