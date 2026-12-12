import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import sharp from "sharp";

const items = JSON.parse(await readFile("src/data/ingredients.json", "utf8"));
const labels = JSON.parse(await readFile("src/data/pantry-labels.json", "utf8"));
const slugs = new Set([...items.map(item => item.slug), ...Object.keys(labels)]);
const files = await readdir("public/pantry");
assert.deepEqual(new Set(files.filter(file => file.endsWith(".webp"))), new Set([...slugs].map(slug => slug + ".webp")));
for (const slug of slugs) {
  const illustration = sharp(`public/pantry/${slug}.webp`);
  const { format, width, height, hasAlpha } = await illustration.metadata();
  assert.equal(format, "webp", slug);
  assert.equal(width, height, slug);
  assert.ok(hasAlpha, `Missing transparency for ${slug}`);
  const alpha = await illustration.extractChannel("alpha").raw().toBuffer();
  assert.ok(alpha.includes(0) && alpha.includes(255), `Missing cutout for ${slug}`);
}
const lookup = new Map();
for (const [slug, names] of Object.entries(labels)) {
  for (const name of names) {
    assert.equal(name, name.trim().toLowerCase(), name);
    assert(!lookup.has(name), "Ambiguous food illustration for " + name);
    lookup.set(name, slug);
  }
}
assert.equal(lookup.get("牛絞肉"), "ground-beef");
assert.equal(lookup.get("雞腿肉"), "chicken-thigh");
assert.equal(lookup.get("韓式地瓜冬粉（乾）"), "glass-noodles");
assert.equal(lookup.get("玉米粉"), "starch");
console.log(`Verified ${slugs.size} pantry illustrations for ${lookup.size} names.`);
