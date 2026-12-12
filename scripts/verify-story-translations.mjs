import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";

const base = "src/content/recipes";
const locales = ["en", "ja", "ko"];
const checks = [
  [/溫度計/, /thermometer|probe/i, /温度計|プローブ/, /온도계|탐침/],
  [/蒸架/, /rack|steamer/i, /蒸し台|ラック/, /찜기|받침|채반/],
  [/烤箱預熱|預熱烤箱/, /oven/i, /オーブン/, /오븐/],
  [/蛤蜊/, /clam/i, /あさり|アサリ|ハマグリ|はまぐり/, /조개|바지락/],
  [/貢丸/, /pork meatballs?/i, /豚肉団子/, /돼지고기 완자/],
];
const measures = {
  大匙: [/^tbsp$/i, /^大さじ$/, /^큰술$/],
  小匙: [/^tsp$/i, /^小さじ$/, /^작은술$/],
  毫升: [/^ml$/i, /^ml$/i, /^ml$/i],
  公克: [/^g$/, /^g$/, /^g$/],
  克: [/^g$/, /^g$/, /^g$/],
};

function recipe(folder, file) {
  const markdown = readFileSync(join(folder, file), "utf8");
  return load(markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/)[1]);
}

function amount(item) {
  // Japanese spoons may be written as 大さじ1 or as a separate unit.
  return String(item.amount).match(/\d+(?:[/.]\d+)?/)?.[0];
}

const errors = [];
const files = readdirSync(base).filter(file => file.endsWith(".md"));
let steps = 0;
let items = 0;
let cues = 0;
for (const file of files) {
  const source = recipe(base, file);
  for (const [index, locale] of locales.entries()) {
    const translation = recipe(base + "-" + locale, file);
    const error = message => errors.push([locale, file, message].join(" "));
    for (const field of ["ingredients", "seasonings"]) {
      const original = source[field] ?? [];
      const other = translation[field] ?? [];
      if (original.length !== other.length) error(field + " count mismatch");
      for (const [i, item] of original.entries()) {
        const target = other[i];
        if (!target) continue;
        items++;
        if (amount(item) !== amount(target)) error(item.name + " amount mismatch");
        const measure = measures[item.unit]?.[index];
        const unit = target.unit || String(target.amount).replace(/\d+(?:[/.]\d+)?/, "").trim();
        if (measure && !measure.test(unit)) error(item.name + " unit mismatch " + unit);
      }
    }
    if (source.steps.length !== translation.steps.length) error("step count mismatch");
    for (const [i, step] of source.steps.entries()) {
      const text = translation.steps[i] || "";
      steps++;
      if (!text.trim()) error("missing step " + (i + 1));
      for (const [original, ...terms] of checks) {
        if (!original.test(step)) continue;
        cues++;
        if (!terms[index].test(text)) error("step " + (i + 1) + " missing " + original);
      }
      for (const [, value] of step.matchAll(/(\d+)\s*(?:°C|℃)/gi)) {
        cues++;
        if (!new RegExp("\\b" + value + "\\s*(?:°C|℃)", "i").test(text)) {
          error("step " + (i + 1) + " missing " + value + "°C");
        }
      }
    }
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Story translation checks passed", { recipes: files.length, steps, items, cues });
}
