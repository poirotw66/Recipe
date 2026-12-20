import { recipeData } from "../lib/recipe-data";
import { absoluteUrl } from "../lib/seo";

function cell(value: string | number) {
  const text = String(value).replace(/^([\s]*[=+@-])/, "'$1").replaceAll('"', '""');
  return '"' + text + '"';
}

export async function GET() {
  const rows = (await recipeData()).map(r=>[r.title,r.category,r.servings,r.prep,r.cook,r.minutes,r.updated,absoluteUrl("/recipes/"+r.slug+"/")]);
  rows.unshift(["食譜","分類","份數","備料分鐘","烹調分鐘","總分鐘","更新日期","來源"]);
  return new Response("\uFEFF"+rows.map(row=>row.map(cell).join(",")).join("\r\n")+"\r\n", {
    headers: {"Content-Type":"text/csv; charset=utf-8"}
  });
}
