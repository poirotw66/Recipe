/** @param {{ ingredients: {name:string}[], seasonings: {name:string}[], steps: string[] }} recipe */
export function trialFields(recipe) {
  return [
    "試做日期", "鍋具、內徑與火力", "實際份數與成品重量",
    ...[...recipe.ingredients, ...recipe.seasonings].map(item => item.name + "實際用量"),
    "備料時間", ...recipe.steps.map((_, i) => "步驟 " + (i + 1) + " 耗時與變動"),
    "總耗時（含等待）", "本次量測數據與單位", "過程照拍攝步驟與畫面重點",
    "觀察結果、口感與遇到的問題", "這次如何調整、下次想改什麼", "過程與成品原始照片檔名"
  ];
}
