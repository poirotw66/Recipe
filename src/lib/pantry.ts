import type { IngredientItem } from "./taxonomy";

const colors: Record<string, string> = {
  蛋類:"#ffce42", 豆製品:"#ffba87", 肉類:"#ffa496", 蔬菜:"#b9e782",
  主食:"#ffdc70", 辛香料:"#f9a8bf", 海鮮:"#86ded7", 加工品:"#ffbe69"
};

export function pantryColor(item: IngredientItem) {
  if (["tomato","cherry-tomato","carrot","pumpkin"].includes(item.slug)) return "#ffda21";
  if (["eggplant","shallot","onion","sweet-potato"].includes(item.slug)) return "#ffaac5";
  return colors[item.category] ?? "#ffe19b";
}
