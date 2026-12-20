# 四季菜單、食材與搜尋需求

繁中 /seasonal/ 和 /resources/ 與食材頁共用 src/data/seasons.ts。按季編排家常菜，不推定當月最低價。時間用每個食材完整關聯清單的 totalTime 計算，與前六張卡片的排序無關。統計源自編輯標示，沒有新增實測宣稱。

## 搜尋基線

2026-12-20 查看 Bloom Kitchen GA4 事件報表，11/22 至 12/19 的 kitchen_search 共 2 次、kitchen_search_empty 和 kitchen_search_open 各 1 次，三列各顯示 1 人。與 [029 測試](../029-kitchen-help/spec.md) 數量一致，無法由總數證明是自然需求。另有 view_search_results 3 次，缺乏去重與觸發來源，不併入自訂事件。自訂量測未覆蓋整段期間。

用站內中文列表逐字比對的回歸案例，與訪客次數分開看。

|輸入|修改前命中|修改後命中|
|---|---:|---:|
|蕃茄|0|35|
|甘藍|0|26|
|青花椰菜|0|21|
|番薯|0|3|

每 28 天按同期間、相同篩選條件匯出 GA4 事件 CSV。在探索中使用 event_name、event_count、search_surface、food_topic 及 session_source。若缺少同名事件範圍自訂維度，先核對 GA4 設定，歷史總數不可拆猜。排除測試工作階段，檔案限放 .local-reports，執行 `npm run search:usage -- .local-reports/events.csv`。新 QA 工作階段用 utm_source=qa，站內搜尋腳本在該分頁略過自訂搜尋事件，不影響 GA4 自動事件。使用獨立分頁測試。

同入口與主題累積 20 次才給改善方向。零結果達四分之一先查別名、篩選或替代規則。有結果但開啟率低於兩成就檢查排序與標題。這些是編輯分流門檻，無統計顯著性推論。多詞按第一個符合的類別歸組，無法還原原詞。只記錄白名單標籤。分組缺失或漏斗不一致先修量測。

## 自然引用開發清單

以下是可評估的教材情境與草稿，未發信、未投稿、未取得對方背書。先核對各站是否接受外部材料及授權要求，獲站主同意再聯繫。只提供相關素材，不交換連結、不要求特定錨文字。

|候選場域|可使用的提案文字|
|---|---|
|[農業部學習資源](https://fae.moa.gov.tw/ws.php?id=4)|教師帶隊到市場前，可用[四季採買單](https://recipe.bloss0m.com/resources/#sheet)讓學生勾選看得到的菜，回班比較產地和季節。|
|[灃食食育教案](https://www.fullfoods.org/download_4.php?lesson_level=3)|備課若要示範同一顆蔬菜的不同切法，可搭配[春天菜單](https://recipe.bloss0m.com/seasonal/#spring)的青花菜梗與花球分鍋次練習。|
|[臺北市推薦教案](https://agri-edu.gov.taipei/resources/lesson-plans)|家政課安排兩人一組，從[料理時間表](https://recipe.bloss0m.com/resources/)篩出兩人份料理，試算備料占比，與實際上課時間比較。|

每月分開記錄 GA4 resource_copy、file_download、推薦流量到達頁和 Search Console 外部連結。僅在來源頁實際看見可點擊的引用時登錄來源網址、目標頁及查核日期。下載、複製及引薦流量皆不能單獨證明取得外鏈。
