import type { Locale } from "../lib/i18n";

export const cooking = {
  "zh-TW": {
    open:"開啟料理模式", close:"關閉", done:"已完成", complete:"全部完成，開飯囉！", undo:"✓ 已完成，可取消", check:"標記這步完成",
    timer:"步驟計時", min:"分", sec:"秒", start:"開始", pause:"暫停", reset:"重設", resume:"繼續",
    alert:"時間到，請檢查", paused:"已暫停", invalid:"請輸入 1 秒至 24 小時，秒數須小於 60。",
    hint:"時間範圍取較早的檢查點，可自訂分秒。請保持此頁開啟，鎖屏或切到背景可能收不到提醒。",
    amounts:"查看食材用量", original:"步驟用量依原配方", prev:"上一步", next:"下一步", back:"回到食譜", step:"步驟",
    portions:"今天煮幾人份？", serving:"人份", less:"減少一人份", more:"增加一人份", range:"可選 1 至 12 人份。下方食材和調味料會一起換算。",
    note:"調味先留一部分，鍋子太小就分批做，時間和火力不按比例增加。", batch:"（每鍋）"
  },
  en: {
    open:"Start cooking", close:"Close", done:"Completed", complete:"All done! Enjoy your meal.", undo:"✓ Done · Undo", check:"Mark step done",
    timer:"Timer", min:"min", sec:"sec", start:"Start", pause:"Pause", reset:"Reset", resume:"Resume",
    alert:"Time to check", paused:"Paused", invalid:"Enter 1 second to 24 hours. Seconds must be under 60.",
    hint:"Set your own time. Keep this page open and your screen awake to receive the alert.",
    amounts:"Ingredient amounts", original:"Steps use the original quantities for", prev:"Previous", next:"Next", back:"Back to recipe", step:"Step",
    portions:"How many servings?", serving:"servings", less:"One less serving", more:"One more serving", range:"Choose 1–12 servings to scale ingredients and seasonings.",
    note:"Season gradually. For baking, use the original quantities per batch. Keep cooking times and heat unchanged.", batch:" per batch"
  },
  ja: {
    open:"調理モードを開く", close:"閉じる", done:"完了", complete:"できあがり！いただきます。", undo:"✓ 完了を取り消す", check:"この手順を完了",
    timer:"タイマー", min:"分", sec:"秒", start:"開始", pause:"一時停止", reset:"リセット", resume:"再開",
    alert:"時間です。確認してください", paused:"一時停止中", invalid:"1秒から24時間まで、秒は60未満で入力してください。",
    hint:"時間を設定し、通知のために画面を開いたままにしてください。",
    amounts:"材料と分量", original:"手順に記載の分量は", prev:"前へ", next:"次へ", back:"レシピに戻る", step:"手順",
    portions:"何人分作りますか？", serving:"人分", less:"1人分減らす", more:"1人分増やす", range:"1〜12人分の材料と調味料を計算します。",
    note:"味付けは少しずつ。製菓は元の分量で分けて作り、時間や火力は倍にしないでください。", batch:"（1回分）"
  },
  ko: {
    open:"요리 모드 시작", close:"닫기", done:"완료", complete:"완성! 맛있게 드세요.", undo:"✓ 완료 취소", check:"이 단계 완료",
    timer:"타이머", min:"분", sec:"초", start:"시작", pause:"일시 정지", reset:"초기화", resume:"계속",
    alert:"시간이 됐어요. 확인하세요", paused:"일시 정지됨", invalid:"1초부터 24시간까지 입력하세요. 초는 60 미만이어야 해요.",
    hint:"시간을 설정하고 알림을 받으려면 이 화면을 켜 두세요.",
    amounts:"재료 분량 보기", original:"조리법의 기준 분량", prev:"이전", next:"다음", back:"레시피로", step:"단계",
    portions:"몇 인분을 만들까요?", serving:"인분", less:"1인분 줄이기", more:"1인분 늘리기", range:"1~12인분에 맞춰 재료와 양념을 계산해요.",
    note:"간은 조금씩 맞추세요. 베이킹은 원래 분량으로 나눠 만들고 조리 시간과 불 세기는 늘리지 마세요.", batch:" (한 번 분량)"
  }
} satisfies Record<Locale, Record<string,string>>;
