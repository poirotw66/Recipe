import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import yaml from "js-yaml";
import { compareRecipes, readRecipes } from "./check-recipe-similarity.mjs";

const read = path => readFileSync(path,"utf8");
const dir = "docs/specs/034-index-recovery/";
const history = JSON.parse(read(dir+"observations.json"));
for(const row of history) {
  for(const [clicks,impressions] of Object.values(row.web)) {
    assert(Number.isInteger(clicks) && Number.isInteger(impressions) && clicks>=0 && impressions>=clicks,row.checked);
  }
}
const current = history.at(-1);
const previous = history.slice(0,-1).reverse().find(row => row.indexAsOf < current.indexAsOf);
const queries = read("docs/ops/gsc-query-priority-2026-08-25.md");
const demand = new Map();
for (const [,query,clicks,views,slug] of queries.matchAll(/^\| ([^|]+) \| (\d+) \| (\d+) \| `([a-z0-9-]+)` \|/gm)) {
  const terms = demand.get(slug) ?? [];
  terms.push(query+" ("+clicks+"/"+views+")");
  demand.set(slug,terms);
}
assert.equal(demand.size,8);
const pairs = compareRecipes(readRecipes());
const neighbors = new Map();
for (const {a,b,score} of pairs) {
  for (const [slug,other] of [[a,b],[b,a]]) {
    if (!neighbors.has(slug)) neighbors.set(slug,{other,score});
  }
}
const listed = new Set();
for (const [,name] of read("dist/sitemap-index.xml").matchAll(/<loc>https:\/\/recipe\.bloss0m\.com\/(.*?)<\/loc>/g)) {
  for (const [,url] of read("dist/"+name).matchAll(/<loc>(.*?)<\/loc>/g)) listed.add(new URL(url).pathname);
}
const ingredients = JSON.parse(read("src/data/ingredients.json"));
const pages = readdirSync("dist",{recursive:true}).filter(f=>f.endsWith(".html")).map(f=>{
  const html = read("dist/"+f);
  const path = "/"+f.replaceAll("\\","/").replace(/index\.html$/,"");
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  const excluded = /<meta name="robots" content="[^"]*noindex/.test(html);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const ingredient = path.match(/^\/(en|ja|ko)\/ingredients\/([a-z0-9-]+)\/$/);
  if(ingredient) {
    const [,locale,slug] = ingredient;
    const item = ingredients.find(i=>i.slug===slug);
    const copy = item.localeCopy[locale];
    assert(html.includes((copy.intro || copy.description).trim().slice(0,16).split(/[&'"<>]/)[0]),path);
    const term = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
      .map(match => JSON.parse(match[1])).find(data => data["@type"]==="DefinedTerm");
    assert.equal(term.name,item.labels[locale],path);
    assert.equal(term.description,(copy.intro || copy.description).trim(),path);
    assert.equal(new URL(term.inDefinedTermSet).pathname,"/"+locale+"/ingredients/",path);
    assert(description && description!==item.intro && description!==item.description,path);
  }
  return {path,title,description,excluded,canonical};
});
const counts = key => {
  const map = new Map();
  for(const row of pages.filter(p=>!p.excluded)) map.set(row[key],(map.get(row[key])??0)+1);
  return map;
};
const titles = counts("title"), descriptions = counts("description");
const grades = {A:0,B:0,C:0,D:0};
const rows = [];
const found = new Set();
const byLocale = {};
const patterns = new Map();
for (const {path,title,description,excluded,canonical} of pages) {
  const submitted = listed.has(path);
  const issues = [];
  const match = path.match(/^\/(?:(en|ja|ko)\/)?recipes\/([a-z0-9-]+)\/$/);
  const locale = path.match(/^\/(en|ja|ko)\//)?.[1] ?? "zh";
  const slug = match?.[2];
  const terms = locale==="zh" && demand.get(slug);
  let priority = false;
  let similar = "";
  if(submitted) assert(!excluded && canonical==="https://recipe.bloss0m.com"+path,path);
  if(!excluded) {
    if(!title || !description) issues.push("缺標題或描述");
    if(titles.get(title)>1) issues.push("標題重複");
    if(descriptions.get(description)>1) issues.push("摘要重複");
    if(!canonical || new URL(canonical).pathname!==path) issues.push("核對標準網址");
  }
  if(slug) {
    const data = yaml.load(read("src/content/recipes"+(locale==="zh"?"":"-"+locale)+"/"+slug+".md").split("---")[1]);
    for(const field of ["intro","description"]) {
      const pattern = locale+"|"+field+"|"+data[field].replace(data.title,"_").replace(/\d+/g,"#");
      assert(!patterns.has(pattern), "Repeated "+field+": "+patterns.get(pattern)+" and "+path);
      patterns.set(pattern,path);
    }
    assert(data.tips?.length,path+" has no cooking tips");
    if(slug==="high-protein-egg-white-stirfry") {
      assert.match(data.steps[1],/小黃瓜|cucumber|きゅうり|오이/,path);
      assert.match(data.steps[4],/瓜丁|cucumber|きゅうり|오이/,path);
      assert.match(data.steps[5],/71/,path);
    }
    if(slug==="mushroom-beef-rice-bowl") {
      const [ratio] = data.faqs;
      assert.match(ratio.answer,/60/,path);
      assert.doesNotMatch(ratio.answer,/味醂|米酒|mirin|みりん|맛술/i,path);
      assert(read("dist"+path+"index.html").includes(ratio.question),path);
    }
    const stats = byLocale[locale] ??= {pages:0,submitted:0,review:0};
    stats.pages++;
    if(submitted) stats.submitted++;
    if(!data.faqs?.length) issues.push("核對問答是否缺少操作資訊");
    if(locale==="zh") {
      const {other,score} = neighbors.get(slug);
      similar = other+" "+score.toFixed(3);
      if(score>=0.45) issues.push("比對相似步驟");
      priority = !!data.kitchenNote;
      if(terms) {
        found.add(slug);
        assert(priority && read("dist"+path+"index.html").includes(data.kitchenNote[0]),path);
      }
    }
    if(issues.length) stats.review++;
  }
  if(excluded && !/^\/(?:(en|ja|ko)\/)?404(?:\.html|\/)$/.test(path)) issues.push("核對排除原因");
  const grade = excluded ? "D" : issues.length ? "C" : priority ? "A" : "B";
  grades[grade]++;
  rows.push([grade,path,submitted?"是":"否",issues.join("、") || ({D:"排除索引，確認用途",A:"追蹤料理筆記",B:"保留"})[grade],terms?terms.join("、"):"",similar].join(" | "));
}
assert.equal(found.size,demand.size);
assert.equal(pages.filter(p=>listed.has(p.path)).length,listed.size);
assert.equal(new Set(pages.filter(p=>/^\/(en|ja|ko)\/$/.test(p.path)||p.path==="/").map(p=>p.title)).size,4);
const duplicatePages = counts => [...counts.values()].filter(n=>n>1).reduce((sum,n)=>sum+n,0);
const duplicateTitles = duplicatePages(titles);
const duplicateDescriptions = duplicatePages(descriptions);
const summary = {duplicateTitles,duplicateDescriptions,pages:pages.length,submitted:listed.size,grades,byLocale};
console.log(summary);
if(process.argv.includes("--write")){
  const delta = previous ? "相對前次有效更新的收錄差額為 "+(current.indexed-previous.indexed) : "索引資料日尚未更新";
  const previousWeek = history.slice(0,-1).reverse().find(row =>
    Date.parse(row.checked) <= Date.parse(current.checked)-7*86400000);
  const compare = previousWeek
    ? "對照 "+previousWeek.checked+"，"+(current.indexAsOf===previousWeek.indexAsOf
      ? "索引資料日相同，尚無新數據。"
      : "收錄差額 "+(current.indexed-previousWeek.indexed)+"，已檢索未收錄差額 "+(current.crawledNotIndexed-previousWeek.crawledNotIndexed)+"。")
    : "尚無相隔至少七天的快照。";
  const lines = ["# 收錄週報 · "+current.checked,"",
    "索引報表 "+current.indexAsOf+"，已收錄 "+current.indexed+"，未收錄 "+current.excluded+"。"+delta+"。",
    compare,
    "已檢索未收錄 "+current.crawledNotIndexed+"，已找到未收錄 "+current.discovered+"。分類按 GSC 原值列出，不加總。",
    "主地圖最後讀取 "+current.mapRead+"，當時發現 "+current.discoveredInMap+" 筆。目前建置提交 "+listed.size+" 筆。","",
    "網頁成效截至 "+current.through+"，以下依序為點擊與曝光。",
    ...[7,28,90].map(n=>"- "+n+" 天　"+(current.web[n]?.join(" / ")??"無資料")),"",
    "過去 90 天檢索 "+current.requests+" 次，HTML "+(current.html??"未知")+" 次。","",
    ...Object.entries(current.inspected??{}).map(([slug,date])=>"- "+slug+"　網址檢查所列檢索日 "+date),"",
    "## 全站清單","",
    "共 "+pages.length+" 頁，"+Object.entries(grades).map(([grade,count])=>grade+" 級 "+count+" 頁").join("、")+"。",
    "可收錄頁面中，重複標題涉及 "+duplicateTitles+" 頁，重複描述涉及 "+duplicateDescriptions+" 頁。",
    "A 追蹤專題筆記，B 保留，C 編輯複核，D 已排除。未主動提交與禁止收錄分開統計。","",
    ...Object.entries(byLocale).map(([lang,row])=>"- "+lang+" 食譜 "+row.pages+"，主動提交 "+row.submitted+"，待查 "+row.review),"",
    "歷史查詢依菜名推定落點，括號為點擊／曝光。相似度只比較繁中步驟。","",
    "等級 | 路徑 | 列入地圖 | 追蹤重點 | 歷史查詢 | 最接近食譜及相似度",
    "--- | --- | --- | --- | --- | ---",...rows.sort(),""];
  mkdirSync(".local-reports",{recursive:true});
  writeFileSync(".local-reports/index-"+current.checked+".md",lines.join("\n"));
}
