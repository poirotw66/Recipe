import { numeric, fixedPerBatch } from "./portion.js";

export function usedAmount(item, servings, people) {
  const amount = numeric(item.amount.trim());
  if (amount === undefined) return null;
  if (fixedPerBatch(item.name, item.amount, item.unit)) return amount;
  return amount * people / servings;
}

function number(value) {
  const text = String(value ?? "").trim();
  return /^(?:\d+\.?\d*|\.\d+)$/.test(text) && Number.isFinite(+text) ? +text : null;
}

// A blank quote is different from a deliberate zero (e.g. water).
export function lineCost(price, quantity, used) {
  const spend = number(price);
  const size = number(quantity);
  if (spend === null || size === null || size <= 0 || !Number.isFinite(used) || used < 0) return null;
  const result = spend * used / size;
  return Number.isFinite(result) ? result : null;
}

export function summarize(values, people) {
  if (!Number.isInteger(people) || people < 1 || people > 12) throw new RangeError("份數需介於 1 到 12");
  const valid = values.filter(Number.isFinite);
  const total = valid.reduce((sum,n)=>sum+n,0);
  return { total, each: total / people, missing: values.length-valid.length };
}

export function commonNames(a,b) {
  const names = new Set(b.ingredients.map(i=>i.name));
  return [...new Set(a.ingredients.map(i=>i.name).filter(name=>names.has(name)))];
}

export function suggestPair(a, catalog) {
  return catalog.filter(r=>r.slug!==a.slug).map(r=>{
    const shared=commonNames(a,r);
    const primary = a.ingredients.filter(i=>i.isCore && shared.includes(i.name)).length;
    const score = 4 * primary + shared.length * 2 / (a.ingredients.length+r.ingredients.length) +
      (a.category===r.category ? 1 : 0);
    return {r,score};
  }).sort((x,y)=>y.score-x.score ||
    Math.abs(a.totalTime-x.r.totalTime)-Math.abs(a.totalTime-y.r.totalTime) ||
    x.r.slug.localeCompare(y.r.slug))[0]?.r;
}
