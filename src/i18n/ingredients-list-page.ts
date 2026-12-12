import type { Locale } from "../lib/i18n";

export interface IngredientsListPageContent {
  empty: string;
  title: string;
  description: string;
  eyebrow: string;
  pageCopy: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchSubmit: string;
  categoriesEyebrow: string;
  popularEyebrow: string;
  relatedScenariosEyebrow: string;
  featuredRecipesEyebrow: string;
}

const zhTW: IngredientsListPageContent = {
  empty: "找不到符合的食材，試試其他名稱。",
  title: "食材列表",
  description: "從冰箱裡的食材找台灣家常料理，看看常見搭配、保存方法和食譜。",
  eyebrow: "Ingredients",
  pageCopy: "點選手邊的食材，看看怎麼保存、怎麼搭配，還有今晚能煮的料理。",
  searchLabel: "搜尋食材",
  searchPlaceholder: "搜尋食材，例如 雞蛋",
  searchSubmit: "搜尋食材",
  categoriesEyebrow: "依種類找食材",
  popularEyebrow: "熱門食材",
  relatedScenariosEyebrow: "相關情境入口",
  featuredRecipesEyebrow: "熱門食譜"
};

const en: IngredientsListPageContent = {
  empty: "No ingredients found. Try a different name.",
  title: "Ingredient index",
  description: "Start with common Taiwanese ingredients—categories, popular picks, and scenario entry points.",
  eyebrow: "Ingredients",
  pageCopy: "Browse by category, popular ingredients, and related scenarios, then narrow down what to cook tonight.",
  searchLabel: "Search ingredients",
  searchPlaceholder: "Search ingredients, e.g. eggs",
  searchSubmit: "Search",
  categoriesEyebrow: "By category",
  popularEyebrow: "Popular ingredients",
  relatedScenariosEyebrow: "Related scenarios",
  featuredRecipesEyebrow: "Popular recipes"
};

const ja: IngredientsListPageContent = {
  empty: "食材が見つかりません。別の名前で検索してください。",
  title: "食材一覧",
  description: "台湾の身近な食材からレシピを探す。分類、人気食材、シナリオ入口から始められます。",
  eyebrow: "Ingredients",
  pageCopy: "分類、人気食材、関連シナリオから入って、今夜の料理を絞り込みましょう。",
  searchLabel: "食材を検索",
  searchPlaceholder: "食材を検索（例：卵）",
  searchSubmit: "検索",
  categoriesEyebrow: "カテゴリ別",
  popularEyebrow: "人気食材",
  relatedScenariosEyebrow: "関連シナリオ",
  featuredRecipesEyebrow: "人気レシピ"
};

const ko: IngredientsListPageContent = {
  empty: "재료를 찾을 수 없어요. 다른 이름으로 검색해 보세요.",
  title: "재료 목록",
  description: "대만 흔한 재료부터 레시피를 찾아보세요. 분류, 인기 재료, 상황별 입구가 있습니다.",
  eyebrow: "Ingredients",
  pageCopy: "분류, 인기 재료, 관련 상황에서 시작해 오늘 저녁 요리를 좁혀 보세요.",
  searchLabel: "재료 검색",
  searchPlaceholder: "재료 검색, 예: 달걀",
  searchSubmit: "검색",
  categoriesEyebrow: "분류별",
  popularEyebrow: "인기 재료",
  relatedScenariosEyebrow: "관련 상황",
  featuredRecipesEyebrow: "인기 레시피"
};

const byLocale: Record<Locale, IngredientsListPageContent> = {
  "zh-TW": zhTW,
  en,
  ja,
  ko
};

export function getIngredientsListPage(locale: Locale): IngredientsListPageContent {
  return byLocale[locale];
}
