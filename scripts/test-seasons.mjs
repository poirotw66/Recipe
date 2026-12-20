import assert from "node:assert/strict";
import { readFileSync,existsSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { searchUsage,recommendation } from "./search-usage.mjs";
const read=path=>readFileSync("dist/"+path,"utf8");
for(const slug of ["resources","seasonal"]){
  const url="https://recipe.bloss0m.com/"+slug+"/";
  assert(read("sitemap-pages.xml").includes("<loc>"+url+"</loc>"));
  assert(read(slug+"/index.html").includes('rel="canonical" href="'+url+'"'));
}
const seasonal=read("seasonal/index.html");
for(const type of ["recipes","ingredients"]){
  const paths=new Set([...seasonal.matchAll(new RegExp('href="/('+type+'/[a-z0-9-]+/)"','g'))].map(m=>m[1]));
  assert.equal(paths.size,8);
  for(const path of paths){
    const page=read(path+"index.html");
    if(type==="ingredients"){
      assert(page.includes("從市場到餐桌") && page.includes("中位數"));
      assert(page.includes('/seasonal/#'));
    } else assert(existsSync("dist/thumbs/"+path.split("/")[1]+".webp"));
  }
}
const rows=JSON.parse(read("recipe-data.json"));
const csv=read("recipe-data.csv").trim().split(/\r?\n/).slice(1);
assert.equal(rows.length,csv.length);
rows.forEach((row,i)=>assert(csv[i].endsWith('"https://recipe.bloss0m.com/recipes/'+row.slug+'/"')));
const header="event_name,event_count,search_surface,food_topic,session_source\n";
const [row]=searchUsage(header+"kitchen_search,20,list,tomato,organic\nkitchen_search_empty,8,list,tomato,organic\nkitchen_search,50,list,tomato,qa");
assert.equal(row.searches,20);
assert.match(recommendation(row),/別名/);
assert.match(recommendation({...row,searches:19}),/樣本少/);
assert.match(recommendation({...row,empty:0}),/排序/);
assert.equal(searchUsage(header+"kitchen_search,1,secret,private,qa2")[0].group,"unknown/unknown");
for(const search of ["?utm_source=qa",""]){
  const window={location:{search},sessionStorage:{getItem:()=>!search}};
  runInNewContext(read("scripts/search-signals.js"),{window,URLSearchParams});
  assert.equal(window.bloomSearch,undefined);
}
console.log("Seasonal links, CSV, QA exclusion and demand analysis passed");
