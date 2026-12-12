import type { Locale } from "../lib/i18n";

const messages = {
  days: ["週一 週二 週三 週四 週五 週六 週日","Mon Tue Wed Thu Fri Sat Sun","月 火 水 木 金 土 日","월 화 수 목 금 토 일"],
  title: ["一週晚餐菜單","Weekly dinner planner","一週間の夕食献立","일주일 저녁 식단"],
  intro: ["選好七道菜，按人數合併用量，再扣掉已儲存的冰箱食材。","Plan seven dinners, combine quantities for your group and skip items saved in your fridge.","7日分の夕食を選び、人数に合わせて分量をまとめ、冷蔵庫に保存した食材を除きます。","저녁 메뉴 일곱 가지를 고르면 인원수에 맞춰 양을 합산하고 냉장고에 저장한 재료는 제외해요."],
  js: ["啟用 JavaScript 就能調整菜單與購物清單。","Enable JavaScript to edit meals and shop.","献立の編集と買い物には JavaScript が必要です。","메뉴 수정과 장보기를 위해 JavaScript를 켜 주세요."],
  day: ["排到哪天？","Which day?","何曜日にしますか？","어느 요일에 넣을까요?"],
  place: ["替換當天料理","Replace dinner","献立を変更","메뉴 바꾸기"],
  cancel: ["取消","Cancel","キャンセル","취소"],
  size: ["用餐人數","Servings","人数","인원"],
  people: ["% 人","% serving(s)","%人分","%인분"],
  budget: ["每人一週預算","Weekly budget per person","1人の週間予算","1인당 주간 예산"],
  time: ["每道料理時間","Time per meal","1品の調理時間","한 끼 조리 시간"],
  min: ["% 分鐘","% min","%分","%분"],
  any: ["不限","Any","指定なし","제한 없음"],
  generate: ["重排七天","Shuffle week","7日間を再作成","다시 짜기"],
  meals: ["七天吃什麼","This week","今週の献立","이번 주 메뉴"],
  swap: ["換一道","Swap","おまかせ","무작위 교체"],
  pick: ["自己選","Choose","自分で選ぶ","직접 선택"],
  each: ["每人約 NT$%","~NT$% each","1人約NT$%","1인 약 NT$%"],
  estimate: ["預算與時間怎麼算？","How are costs estimated?","予算と時間の目安","예산과 시간 기준"],
  pricing: ["按主要食材每人每道估 NT$40、60、80 或 120，混搭取較高者。不含調味與整包購買差額，非即時價格。時間採原食譜，增加份量可能更久。","We use the highest main ingredient tier per serving (NT$40, 60, 80 or 120). Estimates exclude seasonings and pack sizes. Larger portions may take longer.","主な食材で1人NT$40、60、80、120のうち高い方を使用。調味料やパック購入の差額は除きます。量が増えると時間も延びる場合があります。","주재료별 1인 예상액 NT$40, 60, 80, 120 중 최댓값을 적용해요. 양념과 포장 단위 차액은 제외하며 양이 많으면 더 오래 걸릴 수 있어요."],
  fridge: ["管理冰箱食材","Manage fridge","冷蔵庫の食材を管理","냉장고 관리"],
  shopping: ["購物清單","Shopping list","買い物リスト","장보기 목록"],
  copy: ["複製待買清單","Copy remaining","未購入分をコピー","남은 목록 복사"],
  reset: ["取消所有勾選","Uncheck all","全て解除","모두 해제"],
  fallback: ["手動複製待買清單","Copy manually","手動でコピー","직접 복사"],
  food: ["食材","Groceries","食材","식재료"],
  pantry: ["調味與備品","Pantry","調味料など","양념 및 기타"],
  close: ["關閉","Close","閉じる","닫기"],
  search: ["搜尋菜名或食材","Search meals or ingredients","料理名や食材で検索","메뉴 또는 재료 검색"],
  saved: ["已儲存在此瀏覽器。","Saved in this browser.","このブラウザーに保存しました。","이 브라우저에 저장했어요."],
  error: ["無法儲存，離開前記得複製清單。","Storage unavailable. Copy before leaving.","保存できません。移動前にコピーしてください。","저장할 수 없어요. 떠나기 전에 복사해 주세요."],
  left: ["待買 % 項","% left","残り%点","%개 남음"],
  done: ["已全部備齊","All set","買い物完了","준비 완료"],
  quantities: ["用量變動會重算勾選狀態。","Checks reset when quantities change.","分量の変更でチェックが外れます。","분량이 바뀌면 체크가 초기화돼요."],
  stocked: ["冰箱已有","In fridge","冷蔵庫にあり","냉장고에 있음"],
  skipped: ["已勾選 % 項冰箱食材，若份量不足請取消勾選。","% fridge matches prechecked. Uncheck if you need more.","冷蔵庫の%点をチェック済み。不足分はチェックを外してください。","냉장고 재료 %개를 미리 체크했어요. 부족하면 체크를 해제하세요."],
  noStock: ["在冰箱工具儲存食材，下次就能自動勾選。","Save fridge items to check them off automatically.","冷蔵庫に食材を保存すると自動でチェックします。","냉장고에 재료를 저장하면 자동으로 체크해요."],
  over: ["超出預算約 NT$%","~NT$% over budget","予算を約NT$%超過","예산 약 NT$% 초과"],
  long: ["超過時間限制","Over time limit","時間超過","시간 초과"],
  cost: ["共約 NT$%","~NT$% total","合計約NT$%","총 약 NT$%"],
  empty: ["找不到料理，試試其他食材。","No matches. Try another ingredient.","別の食材で検索してください。","다른 재료로 검색해 주세요."],
  relax: ["沒有符合的料理，請放寬時間或預算。","Try more time or a higher budget.","時間か予算を増やしてください。","시간이나 예산을 늘려 주세요."],
  recalc: ["已重新換算購物清單。","Shopping list updated.","買い物リストを更新しました。","장보기 목록을 업데이트했어요."],
  apply: ["按「重排七天」套用新條件。","Shuffle to apply changes.","再作成で条件を適用します。","다시 짜기를 눌러 적용하세요."],
  ready: ["已安排七道料理。","Seven dinners planned.","7日分の献立ができました。","일주일 식단이 완성됐어요."],
  copied: ["已複製 % 項。","Copied % items.","%点をコピーしました。","%개를 복사했어요."]
} satisfies Record<string, [string, string, string, string]>;

export type WeekLabels = Record<keyof typeof messages, string>;
export function weekLabels(locale: Locale) {
  const index = {"zh-TW":0, en:1, ja:2, ko:3}[locale];
  return Object.fromEntries(Object.entries(messages).map(([k, words]) => [k, words[index]])) as WeekLabels;
}
