import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
import { summarize, concentration } from "./traffic-quality.mjs";

const prod = "https://recipe.bloss0m.com";
const live = process.argv.includes("--live");
const read = async path => {
  if (!live) return readFileSync("dist" + path + (path.endsWith("/") ? "index.html" : ""), "utf8");
  const res = await fetch(prod+path,{signal:AbortSignal.timeout(20000)});
  assert.equal(res.status,200);
  return res.text();
};
const script = await read("/scripts/site-analytics.js");
for (const path of ["/","/recipes/bento-stir-fried-cabbage/","/tools/fridge-recipe/","/en/recipes/","/weekly-menu/"]) {
  const html = await read(path);
  assert.doesNotMatch(html,/<script[^>]+src="https:\/\/www\.googletagmanager\.com\/gtag/);
  const code = [...html.matchAll(/<script[^>]*>(.*?)<\/script>/gs)].map(m=>m[1]).filter(s=>s.includes("window.dataLayer"));
  if (!live && !code.length && !readFileSync("dist/index.html","utf8").includes("window.dataLayer")) {
    console.log("GA disabled in this build",path);
    continue;
  }
  assert.equal(code.length,1);
  for (const origin of [prod,"https://recipe.bloss0m.com.example.com","http://localhost:4321","http://127.0.0.1:4393","https://recipe.poirotw66.workers.dev"]) {
    const tags=[];
    const ctx={location:new URL(origin+path+"?ingredients=private&utm_source=demo#secret"),URL,URLSearchParams,
      document:{referrer:"https://example.org/?private=1",documentElement:{lang:"zh-Hant"},querySelector:()=>null,
        createElement:name=>({name}),head:{appendChild:el=>tags.push(el)},addEventListener:()=>{}}};
    ctx.window=ctx;
    // Execute only the local build, including Astro's wrapper. Reject any changed live script.
    if (live) assert.ok(readFileSync("dist"+path+"index.html","utf8").includes(code[0]));
    if (live) assert.equal(script,readFileSync("dist/scripts/site-analytics.js","utf8"));
    for(let i=0;i<2;i++)runInNewContext(code[0],ctx,{timeout:1000});
    runInNewContext(script,ctx,{timeout:1000});
    ctx.bloomTrack("recipe_save",{recipe_slug:"test"});
    if(origin!==prod) {
      assert.equal(tags.length,0);
      assert.equal(ctx.dataLayer,undefined);
      continue;
    }
    assert.equal(tags.length,1);
    assert.match(tags[0].src,/^https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-[A-Z0-9]+$/);
    assert.deepEqual(Array.from(ctx.dataLayer,item=>item[0]),["js","config","event"]);
    assert.equal(ctx.dataLayer[1][2].page_location,prod+path+"?utm_source=demo");
    assert.equal(ctx.dataLayer[2][1],"recipe_save");
    assert.doesNotMatch(JSON.stringify(ctx.dataLayer),/private|secret/);
  }
}
const totals=[{count:9,dimensions:{edgeResponseStatus:200}},{count:1,dimensions:{edgeResponseStatus:403}}];
const agents=["Googlebot","node","meta-webindexer","RiverBot/1.0","Chrome"].map(userAgent=>({count:2,dimensions:{userAgent}}));
const peaks=concentration(agents,10);
assert.equal(peaks.length,1);
assert.equal(peaks[0].shareOfDay,0.2);
assert.ok(!JSON.stringify(peaks).includes("Chrome"));
assert.deepEqual(summarize(totals,agents),{html:10,status403:1,serverErrors:0,google:2,meta:2,automation:2,otherCrawler:2,unclassified:2,groupDifference:0});
console.log("Analytics origin, duplicate load, privacy, event queue and agent checks passed.");
