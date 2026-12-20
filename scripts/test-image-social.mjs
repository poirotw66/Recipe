import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import sharp from "sharp";

const read = path => readFileSync("dist/" + path, "utf8");
const listed = new Map();
for (const group of ["core-recipes", "other-zh-recipes", "en-recipes", "ja-ko-pilot"]) {
  const xml = read("sitemap-" + group + ".xml");
  assert.match(xml, /xmlns:image="http:\/\/www.google.com\/schemas\/sitemap-image\/1.1"/);
  for (const [entry, loc] of xml.matchAll(/<url><loc>(.*?)<\/loc>.*?<\/url>/gs)) {
    const page = new URL(loc);
    const slug = page.pathname.split("/").at(-2);
    const image = page.origin + "/images/recipes/" + slug + ".webp";
    assert.ok(entry.includes("<image:image><image:loc>" + image + "</image:loc></image:image>"), loc);
    assert.ok(!listed.has(page.pathname), loc);
    listed.set(page.pathname, image);
  }
}
const files = readdirSync("dist/images/recipes").filter(name => name.endsWith(".webp"));
assert.equal(new Set(listed.values()).size, files.length);
for (const file of files) {
  const slug = file.slice(0,-5);
  const base = "/recipe-images/" + slug + "-";
  const variants = [["square.webp",560,560],["classic.webp",720,540],["wide.jpg",800,450]];
  for (const [suffix,width,height] of variants) {
    const meta = await sharp("dist" + base + suffix).metadata();
    assert.deepEqual([meta.width,meta.height,meta.format],[width,height,suffix.endsWith(".jpg")?"jpeg":"webp"], slug);
  }
  for (const prefix of ["","/en","/ja","/ko"]) {
    const path = prefix + "/recipes/" + slug + "/";
    const page = read(path.slice(1) + "index.html");
    const og = new URL(page.match(/property="og:image" content="([^"]+)"/)[1]);
    assert.equal(og.pathname, base + "wide.jpg");
    assert.ok(page.includes('name="twitter:image" content="' + og.href + '"'));
    const excluded = /<meta name="robots" content="[^"]*noindex/.test(page);
    if (listed.has(path)) assert.ok(!excluded,path);
    assert.equal(page.includes("max-image-preview:large"),!excluded,path);
    const schema = Array.from(page.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs),
      match => JSON.parse(match[1])).find(data => data["@type"] === "Recipe");
    assert.deepEqual(schema.image,[og.origin + "/images/recipes/" + file,
      ...variants.map(([suffix]) => og.origin + base + suffix)],path);
    if (!prefix) for (const source of ["line","instagram","threads","pinterest"]) {
      assert.ok(page.includes('value="' + source + '"'),path);
    }
  }
}
assert.doesNotMatch(read("index.html"),/fonts.googleapis.com/);
assert.match(read("_headers"),/max-age=31536000, immutable/);
console.log("Image discovery and social previews verified", { listed: listed.size, recipes: files.length });
