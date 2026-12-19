import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { runInNewContext } from "node:vm";
import yaml from "js-yaml";
import { searchUsage } from "./search-usage.mjs";

const [summary] = searchUsage("# Test only\n事件名稱,事件計數,search_surface,food_topic\nkitchen_search,\"1,000\",list,egg\nkitchen_search_empty,200,list,egg\nkitchen_search_open,400,list,egg");
assert.equal(summary.emptyRate,"20%");
assert.equal(summary.openRateWhenMatched,"50%");
assert.equal(searchUsage("Event name,Event count\nkitchen_search_empty,2")[0].emptyRate,null);
assert.throws(()=>searchUsage("Event name,Event count\npage_view,100"));

const read = path => readFileSync(path, "utf8");
const topics = JSON.parse(read("src/data/troubleshooting.json"));
const swaps = JSON.parse(read("src/data/ingredient-swaps.json"));
const pages = read("dist/sitemap-pages.xml");
const home = read("dist/index.html");
const recipes = new Map(readdirSync("src/content/recipes").filter(f=>f.endsWith(".md")).map(f =>
  [f.slice(0,-3),yaml.load(read("src/content/recipes/"+f).split("---")[1])]));
function check(path) {
  const html = read("dist"+path+"index.html");
  const url = "https://recipe.bloss0m.com"+path;
  assert(pages.includes("<loc>"+url+"</loc>"),path);
  assert(html.includes('rel="canonical" href="'+url+'"'),path);
  assert(!html.includes('content="noindex'),path);
  return html;
}
for (const url of ["/tools/substitutions/","/troubleshooting/"]) assert(home.includes('href="'+url+'"'));
const hub = check("/troubleshooting/");
const tool = check("/tools/substitutions/");
assert.equal(new Set(topics.map(t=>t.slug)).size,topics.length);
assert(topics.length>=15);
for (const t of topics) {
  const url = "/troubleshooting/"+t.slug+"/";
  assert(hub.includes('href="'+url+'"'));
  const html = check(url);
  assert.equal(t.cases.length,2);
  for (const text of [t.title,t.lead,t.done,t.next,...t.cases.flat()]) assert(text && html.includes(text),text);
  if (t.guide) assert(html.includes("/guides/"+t.guide+"/"));
  assert(t.recipes.length>=2);
  for (const id of t.recipes) {
    assert(recipes.has(id) && html.includes("/recipes/"+id+"/#method"));
    assert(read("dist/recipes/"+id+"/index.html").includes(url));
  }
}
for (const rule of swaps) {
  assert(rule.to && rule.how && rule.ratio && rule.recipes.length && rule.from.length);
  assert(tool.includes(rule.how) && tool.includes(rule.ratio));
  assert.equal(new Set(rule.recipes).size,rule.recipes.length);
  for (const id of rule.recipes) {
    const r=recipes.get(id);
    assert(r && tool.includes("/recipes/"+id+"/#tips"),id);
    const names = [...r.ingredients,...r.seasonings].map(item=>item.name);
    assert(rule.from.some(x=>names.includes(x)) && !names.includes(rule.to),id);
    if (rule.ratio.includes("限蔥油麵")) assert.match(r.title,/蔥油.*麵/,id);
    if (rule.ratio.includes("限薯條")) assert.match(r.title,/薯條/,id);
    if (rule.ratio.includes("限煙燻魚")) assert.match(r.title,/煙燻鮭魚/,id);
    if (rule.ratio.includes("限氣炸秋葵")) assert.match(r.title,/氣炸.*秋葵/,id);
    if (rule.ratio.includes("限鹹味麵醬")) assert.match(r.title,/麵/,id);
    if (rule.to==="同厚度鱸魚排") assert.doesNotMatch(r.title,/燻鮭魚/,id);
  }
}
assert(!swaps.some(rule=>rule.recipes.includes("dh-seafood-pancake") && rule.to==="紅蔥頭"));
for (const id of recipes.keys()) {
  const html=read("dist/recipes/"+id+"/index.html");
  const choices=swaps.filter(s=>s.recipes.includes(id));
  assert(choices.length && html.includes("data-swaps"),id);
  for (const rule of choices) assert(html.includes(rule.how) && html.includes(rule.ratio),id);
}

const events=[];
let click, scheduled;
class Element {
  closest() {return {pathname:"/recipes/tomato-egg-rice/"};}
}
const window={bloomTrack:(event,data)=>events.push([event,data])};
runInNewContext(read("public/scripts/search-signals.js"),{
  Element,window,document:{addEventListener(type,handler){if(type==="click")click=handler;}},
  clearTimeout(){scheduled=null;},setTimeout(fn){scheduled=fn;return 1;}
});
const report=window.bloomSearch;
report("list","私密",1);
report("list","",0);
assert.equal(scheduled,null);
report("list","qa@example.org",0);
report("list","雞胸肉 qa@example.org",2);
click({target:new Element()});
click({target:new Element()});
assert.equal(scheduled,null);
assert.equal(events[0][1].food_topic,"chicken");
report("fridge","qa@example.org",0,"unknown",true);
assert.equal(events.at(-1)[1].search_outcome,"unrecognized");
report("swaps","私人",0);
scheduled();
report("list","",0,"filters",true);
assert.equal(events.at(-1)[1].search_outcome,"filtered_out");
report("bad","ignore",2,"",true);
assert.deepEqual(events.map(([name])=>name),["kitchen_search","kitchen_search_open",
  ...Array(3).fill(["kitchen_search","kitchen_search_empty"]).flat()]);
assert.doesNotMatch(JSON.stringify(events),/私人|雞胸|example|ignore/);
console.log("Kitchen help passed",recipes.size,"recipes,",swaps.length,"rules,",topics.length,"topics and search privacy");
