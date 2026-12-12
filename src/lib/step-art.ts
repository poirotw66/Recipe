import { captions, techniques } from "../data/step-captions";
import stories from "../data/cooking-stories.json";
import type { Locale } from "./i18n";
import { ingredientItems, getIngredientMatchNames } from "./taxonomy";

// Row-major order of the illustrated sheet. Each caption names an action,
// never a temperature, time or quantity inferred from the illustration.
const tools = {
  board:["備料","Prep","下ごしらえ","재료 준비"],
  rinse:["清理食材","Prep ingredients","食材の準備","재료 손질"],
  bowl:["拌勻","Mix","混ぜる","섞기"],
  sauce:["調醬","Make the sauce","たれ作り","소스 만들기"],
  pan:["煎炒","Pan cook","フライパン調理","팬 조리"],
  pot:["煮製","Boil or simmer","鍋で調理","끓이기"],
  steam:["蒸製","Steam","蒸す","찌기"],
  cooker:["電鍋料理","Rice cooker","炊飯器","밥솥 조리"],
  air:["氣炸","Air fryer","エアフライヤー","에어프라이어"],
  oven:["烘烤","Bake","オーブン調理","오븐 조리"],
  microwave:["微波","Microwave","レンジ加熱","전자레인지"],
  blend:["攪打","Blend","ミキサー","갈기"],
  serve:["盛盤","Serve","盛り付け","담아내기"],
  oil:["熱油","Heat oil","油を熱する","기름 데우기"],
  wait:["靜置","Rest","休ませる","기다리기"],
  season:["調味","Season","味付け","간하기"]
};
type Tool = keyof typeof tools;
const order = Object.keys(tools);
const tones = ["#ffcd66","#8ae0cd","#ffb8cb","#ffb485","#ffcf43","#98dfdd","#ffc48f","#c0e794","#ff9976","#ffbd72","#8de1d4","#ffacbf","#c6e67c","#ffac90","#ffdc66","#aedeae"];

const actions:[Tool,RegExp][] = [
  ["serve",/^(?:起鍋|盛盤|裝盤|盛入|上桌|serve\b|plate\b|盛り付|器に盛|그릇에 담)/i],
  ["serve",/移到盤中|盛入盤|分裝|裝入便當|擺盤|鋪在白飯/],
  ["air",/續炸|再炸|氣炸籃/],
  ["wait",/^(?:關火後)?(?:靜置|放涼|冷藏|浸泡)/],
  ["board",/拍薄|去筋|去殼|切(?:成|絲|條|塊|丁|片|末|碎|段|半|小|薄)|去皮|去蒂|逆紋|砧板|\b(?:cut|dice|chop|slice|peel|mince)\b|切る|切りに|다진다|썰어|썬다/i],
  ["microwave",/微波|microwave|電子レンジ|전자레인지/i],
  ["air",/氣炸|炸籃|air[ -]?fr(y|ier)|エアフライヤー|에어프라이어/i],
  ["oven",/烤箱|烤盤|\boven\b|オーブン|오븐/i],
  ["cooker",/電鍋|外鍋|rice cooker|炊飯器|밥솥/i],
  ["blend",/果汁機|調理機|blender|ミキサー|믹서기/i],
  ["steam",/蒸籠|蒸鍋|隔水蒸|蒸熟|\bsteam(?:er)?\b|蒸し器|찜기/i],
  ["sauce",/調(?:成|勻|好).*醬|碗.{0,7}(?:醬油|調勻)|mix .*sauce in a bowl|たれを作|소스를 만들/i],
  ["pan",/炒|煎|爆香|平底鍋|鍋鏟|同鍋|不沾鍋|鍋邊|\b(?:pan|skillet|wok|sear|sauté|saute|fry|stir-fry)\b|フライパン|炒め|焼き色|팬에|볶|굽/i],
  ["pot",/燉|煮|汆燙|川燙|滾水|水滾|\b(?:pot|boil|simmer|blanch)\b|煮る|茹で|ゆで|끓|삶/i],
  ["rinse",/洗淨|沖洗|瀝乾|沖水|rinse|wash|drain|洗い|水気を切|씻|물기를 빼/i],
  ["wait",/靜置|醃|浸泡|放涼|冷藏|\b(?:rest|marinate|soak|chill)\b|漬け|休ませ|재워|식혀/i],
  ["bowl",/拌|打散|攪|混合|揉|抓勻|\b(?:mix|whisk|beat|combine|toss|stir)\b|混ぜ|和え|섞|버무/i],
  ["season",/調味|試味|撒上|season (?:to|with)|味を調|간을/i],
  ["serve",/盛盤|裝盤|享用|上桌|serve|召し上が|盛り付|담아/i],
  ["oil",/熱油|油熱|heat .*oil|油を熱|기름을 두/i]
];
const extra:Record<string,string[]> = {
  egg:["蛋液","炒蛋","蛋白","蛋黃","eggs"], tomato:["番茄丁","tomatoes"], rice:["飯粒","冷飯","rice","ご飯","밥"],
  garlic:["蒜末","蒜片","garlic"], scallion:["蔥白","蔥綠","蔥花","scallions"],
  "chicken-breast":["雞胸","雞丁","雞片","chicken breast"], mushroom:["菇片","mushrooms"],
  "canned-tuna":["鮪魚餡","鮪魚","tuna"], shrimp:["蝦仁","shrimp"], pasta:["義大利麵","pasta"]
};
const terms = new Map(ingredientItems.map(item => [item.slug,
  [...getIngredientMatchNames(item), ...extra[item.slug] ?? []]
    .filter(Boolean).map(term => term.toLowerCase())]));

function fallbackIngredients(available: string[], sentence: string) {
  const words = " " + sentence.replace(/[^a-z]+/g, " ") + " ";
  const chinese = sentence.replaceAll("番茄醬", "");
  return available.filter(slug => terms.get(slug)?.some(term =>
    /^[a-z ]+$/.test(term) ? words.includes(" " + term + " ") : chinese.includes(term)
  )).slice(0, 3);
}

const languageIndex = { "zh-TW": 0, en: 1, ja: 2, ko: 3 } as const;

export function storyboard(steps: string[], slugs: (string | undefined)[], locale: Locale, slug: string, original?: string[]) {
  const lang = languageIndex[locale];
  const story = Object.hasOwn(stories, slug) ? stories[slug as keyof typeof stories] : null;
  const hasPictures = story?.[2] === steps.length;
  const custom = Object.hasOwn(captions, slug) && captions[slug].length === steps.length ? captions[slug] : undefined;
  const available = hasPictures ? [] : [...new Set(slugs)].filter((s): s is string => !!s);
  let previous: Tool | undefined;
  return steps.map((text, index) => {
    const manual = custom?.[index];
    const technique = manual && techniques[manual[0]];
    const source = original?.length === steps.length ? original[index] : text;
    // New or revised recipes without a matching set still get the tool artwork.
    const tool: Tool = technique?.[0] ?? actions.find(([, re]) => re.test(source))?.[0] ?? (index === 0 ? "board" : "wait");
    const position = order.indexOf(tool);
    const tint = previous === tool ? ["#ffb985", "#ffccd7", "#a8e3d1", "#ffdd70"][index % 4] : tones[position];
    previous = tool;
    const title = manual && technique
      ? lang === 0 ? manual[1] : technique[lang]
      : tools[tool][lang];
    const picture = hasPictures ? `/steps/${slug}/${index + 1}.webp` : undefined;
    const ingredients = picture ? [] : fallbackIngredients(available, (text + " " + source).toLowerCase());
    return { tool, position, title, tint, ingredients, picture };
  });
}
