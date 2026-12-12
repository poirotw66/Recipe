import type { Locale } from "../lib/i18n";

interface DinnerPickerCopy {
  title: string;
  hint: string;
  timeLabel: string;
  minutes: string;
  ingredients: string;
  cook: string;
  another: string;
  suggestion: string;
  explore: string;
  previous: string;
  next: string;
  calories: string;
  cost: string;
  any: string;
  week: string;
  none: string;
  spin: string;
  single: string;
}

export const dinnerPickerCopy: Record<Locale, DinnerPickerCopy> = {
  "zh-TW": {
    explore: "轉盤條件與食材搜尋",
    calories: "每份熱量上限",
    cost: "每人預算上限（估算）",
    any: "不限",
    week: "排入一週菜單",
    none: "沒有符合的料理，請放寬條件。",
    spin: "轉出晚餐",
    single: "看這道料理",
    previous: "上一道",
    next: "下一道",
    title: "還沒想好？今晚就煮這道",
    hint: "選個時間，晚餐幫你想。",
    timeLabel: "你有多少時間？",
    minutes: "分鐘內",
    ingredients: "主要食材",
    cook: "今晚煮這道",
    another: "轉一下",
    suggestion: "晚餐提案"
  },
  en: {
    explore: "Wheel filters & ingredient search",
    calories: "Max calories per serving",
    cost: "Max cost per person (est.)",
    any: "Any",
    week: "Add to weekly menu",
    none: "No matches. Try a higher limit.",
    spin: "Spin for dinner",
    single: "Show the dish",
    previous: "Previous dish",
    next: "Next dish",
    title: "Dinner, decided.",
    hint: "Set your time. Find your next meal.",
    timeLabel: "How much time do you have?",
    minutes: "min or less",
    ingredients: "Main ingredients",
    cook: "Cook this tonight",
    another: "Spin again",
    suggestion: "Dinner suggestion"
  },
  ja: {
    explore: "ルーレットの条件と食材検索",
    calories: "1人分のカロリー上限",
    cost: "1人分の予算上限（目安）",
    any: "指定なし",
    week: "週間献立に追加",
    none: "条件を少し緩めてみてください。",
    spin: "回して決める",
    single: "料理を見る",
    previous: "前の料理",
    next: "次の料理",
    title: "迷ったら、今夜はこれ",
    hint: "使える時間から、晩ごはんを提案。",
    timeLabel: "何分で作りたい？",
    minutes: "分以内",
    ingredients: "主な材料",
    cook: "今夜はこれを作る",
    another: "もう一度回す",
    suggestion: "晩ごはんの提案"
  },
  ko: {
    explore: "룰렛 조건과 재료 검색",
    calories: "1인분 최대 열량",
    cost: "1인당 예산 상한 (예상)",
    any: "제한 없음",
    week: "주간 식단에 추가",
    none: "맞는 요리가 없어요. 조건을 바꿔 보세요.",
    spin: "룰렛 돌리기",
    single: "요리 보기",
    previous: "이전 요리",
    next: "다음 요리",
    title: "오늘 저녁, 이 요리 어때요?",
    hint: "가능한 시간을 고르면 저녁을 추천해요.",
    timeLabel: "요리할 시간이 얼마나 있나요?",
    minutes: "분 이내",
    ingredients: "주요 재료",
    cook: "오늘 저녁은 이걸로",
    another: "다시 뽑기",
    suggestion: "저녁 메뉴 추천"
  }
};
