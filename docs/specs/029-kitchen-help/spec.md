# 食材替換、料理救援與站內搜尋

## 食譜與查詢

首版涵蓋 289 篇繁中食譜，原本 108 篇沒有替換建議。現在有 74 條規則、614 筆食譜對應。維護 [ingredient-swaps.json](../../../src/data/ingredient-swaps.json) 的原料、替代品、估算比例、操作和適用食譜。繁中頁以這份規則為準，不顯示舊標籤。其他語系保留各自的替換說明。

同名原料可能對應不同烹調方式。生鮭魚和冷盤煙燻魚、煎炸豆腐和湯鍋豆腐、牛排和快炒肉片都應分開選用。新增時請確認配方有原料、替代品適用於料理設備和加熱方式。比例未經真人試做，不會連動營養估算或購物清單。食安參考 [FoodSafety.gov 中心溫度](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)。

[料理救援資料](../../../src/data/troubleshooting.json) 每篇列出兩個分支、停止條件、下次調整及食譜。從首頁、食譜補救欄及 /troubleshooting/ 可到達。繁中專頁使用獨立 canonical 和 sitemap-pages.xml。執行 npm run build 及 npm test 驗證所有對應、反向連結和追蹤。

## 每週搜尋檢查

在 GA4 探索選同一個完整期間和正式站主機，排除 qa 來源。列使用「事件名稱」、search_surface、food_topic，值使用「事件計數」。篩選 kitchen_search、kitchen_search_empty、kitchen_search_open 三種事件，匯出完整資料列為 CSV。不要使用僅列出空結果的報表作為分母。另看 kitchen_search_empty 的 search_outcome 拆解原因。

執行 `npm run search:usage -- .local-reports/search.csv`。支援繁中與英文事件欄名，若無自訂維度欄只算總計。各組依零結果次數排序。零結果率是空結果次數除以搜尋次數。有結果開啟率是首次點選數除以非空搜尋數。分母為零或計數矛盾時不推算。跨日期點擊、缺列和追蹤阻擋會影響比率。

- list 為食譜列表，fridge 含首頁轉入的食材與冰箱查詢，swaps 為替換工具。舊事件 fridge_search 不加入分母。
- filtered_out 優先看篩選限制，unrecognized 檢查食材詞庫，no_match 再評估內容缺口。food_topic 只取本機第一個命中的預設分類，other 無法反推出原始關鍵字。
- 這些數字是站內搜尋事件，無法直接推算人數、Google 自然搜尋點擊或收錄量。

## 上線驗收

2026-12-19 正式站替換工具以 utm_source=qa、utm_campaign=kitchen_help_20261219 測試一次空結果和一次有結果的搜尋，再開啟一道食譜。Bloom Kitchen 即時報表顯示 kitchen_search 2 次、kitchen_search_empty 1 次、kitchen_search_open 1 次，與本次操作一致。上述次數屬驗收，不列為自然流量成果。
