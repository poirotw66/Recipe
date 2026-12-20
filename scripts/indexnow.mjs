import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const origin = "https://recipe.bloss0m.com";
const state = ".local-reports/indexnow.json";
export const key = "6661d4bd32024fa98e3fcf4341528c39";
const keyLocation = origin+"/"+key+".txt";
const read = file => readFileSync(file,"utf8");
const locations = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);

export function pagePath(url) {
  const path = new URL(url).pathname;
  assert(url===origin+path && /^\/(?:[a-z0-9-]+\/)*$/.test(path), "Unexpected page URL "+url);
  return path;
}

export function digest(html,url) {
  assert(html.includes('rel="canonical" href="'+url+'"') && !/<meta[^>]+name="robots"[^>]*noindex/i.test(html),url);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert(main,url);
  const body = main.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,"")
    .replace(/\sdata-astro-cid-[a-z0-9]+(?:="")?/gi,"")
    .replace(/\s+/g," ");
  return createHash("sha256").update(JSON.stringify([body,html.match(/<title>.*?<\/title>/s)?.[0],
    html.match(/<meta name="description"[^>]*>/)?.[0]])).digest("hex");
}

export function snapshot() {
  const pages = {};
  for (const url of locations(read("dist/sitemap-index.xml"))) {
    const path = new URL(url).pathname;
    assert(url===origin+path && /^\/sitemap-[a-z-]+\.xml$/.test(path));
    for (const page of locations(read("dist"+path))) {
      assert(!pages[page],page);
      pages[page] = digest(read("dist"+pagePath(page)+"index.html"),page);
    }
  }
  assert(pages[origin+"/"] && Object.keys(pages).length>1);
  return pages;
}

export function changes(before,after) {
  return [...new Set([...Object.keys(after),...Object.keys(before)])].filter(url=>{
    pagePath(url);
    return before[url]!==after[url];
  });
}

function save(pages) {
  mkdirSync(".local-reports",{recursive:true});
  writeFileSync(state+".tmp",JSON.stringify(pages,null,2));
  renameSync(state+".tmp",state);
}

export async function notify(urls,after,request=fetch) {
  if (!urls.length) return {sent:0};
  const get = url => request(url,{redirect:"error",signal:AbortSignal.timeout(20000)});
  const proof = await get(keyLocation);
  assert(proof.status===200 && (await proof.text()).trim()===key,"IndexNow key not live");
  const send = [];
  for (const url of urls) {
    pagePath(url);
    const response = await get(url);
    if (!after[url]) {
      // A language pilot may leave the sitemap without being deleted.
      if (response.status===200) continue;
      assert([404,410].includes(response.status),url);
    } else {
      assert(response.status===200 && !/noindex/i.test(response.headers.get("x-robots-tag")??""),url);
      assert.equal(digest(await response.text(),url),after[url],"Deployed content mismatch: "+url);
    }
    send.push(url);
  }
  if (!send.length) return {sent:0};
  assert(send.length<=10000);
  const response = await request("https://www.bing.com/indexnow",{
    method:"POST",headers:{"Content-Type":"application/json; charset=utf-8"},
    body:JSON.stringify({host:new URL(origin).host,key,keyLocation,urlList:send}),
    signal:AbortSignal.timeout(30000),redirect:"error"
  });
  assert([200,202].includes(response.status),"IndexNow HTTP "+response.status);
  return {sent:send.length,status:response.status};
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const after = snapshot();
  if (process.argv.includes("--seed")) {
    assert(!existsSync(state),"Baseline already exists");
    save(after);
    console.log("Seeded from previous release",Object.keys(after).length);
  } else {
    assert(existsSync(state),"Seed from the last deployed build with npm run indexnow -- --seed");
    const urls = changes(JSON.parse(read(state)),after);
    console.log("IndexNow candidates",urls.length,urls.slice(0,10));
    if (process.argv.includes("--send")) {
      console.log(await notify(urls,after));
      save(after);
    }
  }
}
