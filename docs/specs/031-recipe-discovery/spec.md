# 031 搜尋收錄與食譜探索

2026-12-19 台北時間複查。範圍限 https://recipe.bloss0m.com/ 。下列 Google 資料早於本次發布，不能用於判定本次修改的成效。

## 搜尋現況

- [網頁索引](https://search.google.com/search-console/index?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 更新至 12/14。已收錄 1，未收錄 1,360。原因表列已檢索未收錄 1,161、已找到未收錄 177、404 共 13、noindex 共 9、重新導向 2、替代頁 3。分類加總與總覽不一致，分欄保留畫面原值。
- [搜尋成效](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 的網頁搜尋在 11/20～12/17 共 0 曝光、0 點擊。9/18～12/17 共 3 曝光、0 點擊。沒有足夠資料比較各語系的點擊貢獻。
- [檢索統計](https://search.google.com/search-console/settings?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 截至 12/17 的 90 天有 523 次要求，平均 139 毫秒，主機正常。200 約 99%，圖片占 78%，HTML 占 9%。無證據顯示全站持續阻擋 Googlebot，仍不能排除個別存取失敗。
- [地圖](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 上次讀主地圖為 12/12，成功，探索 785 個網址。正式站目前為 827，其中一般頁 109。主地圖與一般頁地圖有重疊，不相加。這次保留主地圖和既有三篇試點的分組，沒有另行重送。

### 七次 Google 網址檢查

| 受檢頁 | 上次檢索時間 |
| --- | --- |
| / | 12/12 09:08:44 |
| /recipes/bento-stir-fried-cabbage/ | 12/12 09:43:01 |
| /recipes/garlic-tomato-tofu-eggs/ | 12/12 09:36:10 |
| /recipes/high-protein-egg-white-stirfry/ | 12/12 09:49:52 |
| /en/recipes/bento-stir-fried-cabbage/ | 06/09 08:18:37 |
| /ja/recipes/bento-stir-fried-cabbage/ | 07/23 01:01:05 |
| /ko/recipes/beef-carrot-soup/ | 08/20 06:27:18 |

七頁皆由 Googlebot 智慧型手機成功擷取，允許檢索與索引，Google 所選標準網址均為受檢測網址，個別狀態均為已檢索但尚未建立索引。韓文牛肉湯仍是 12/14 總覽的唯一收錄範例。兩份資料不一致，目前不能確認它仍在索引中。這次與[前次週檢](../021-kitchen-guides/2026-12-19.md)的採樣範圍不同。

繁中試點能被讀取，主要待觀察的是更新後何時再檢索、檢索後是否收錄。單靠現有報表無法確認是翻譯、內容來源或特定演算法造成。下一次依既有週檢分別記錄每頁最後檢索、索引狀態與 Google 選定網址。檢索早於發布時不判定改版無效。若已重爬仍未收錄，抽查 Google 抓到的 HTML 是否包含本批筆記，再逐頁評估內容重疊。若開始收錄，按語系與頁面看完整 28 天的曝光和點擊。

## 編輯與連結

289 道繁中食譜中，70 道原先沒有其他繁中食譜詳情頁直接連入，仍可能從指南、分類和食材頁到達。以共同材料、設備、料理情境挑選來源，再逐組撰寫搭配理由。維護 src/data/recipe-pairings.json。驗收只計算建置 HTML 中其他食譜的實際站內連結，不計自連、JS 資料、選單分類或 sitemap。

[本次精修 15 道](../../reviews/recipe-audit/audit-summary-2026-12-19-core.md)保留三篇搜尋追蹤試點，另選常見蛋飯、豆腐、蔬菜、義大利麵與三道原先缺少連入的氣炸配菜。依操作難點選題，沒有宣稱搜尋量排名。欄位 kitchenNote 包含問題及兩段操作建議。番茄豆腐湯先炒 2 分鐘、燉 8 分鐘、豆腐約 3 分鐘，另估加熱至沸騰等時間 5 分鐘，備料 6 分鐘，總計約 24 分鐘。

## 四語決策

四語各 289 道。保留繁中、英文全量與日韓各 15 篇的主動提交範圍。其餘日韓頁仍可索引。未因流量低而批次移除網頁、合併 canonical 或增加 noindex。每篇保留自身標準網址及四方語系連結。

英、日、韓各有 44 篇與繁中時間不同。核對預熱、壓水、翻面與蒜油順序後，同步三道氣炸食譜，另校正四語番茄豆腐湯。剩餘 [41 道時間差異](times.md)需按翻譯步驟逐道核對，優先處理雞肉、海鮮和復熱。四語份數、步驟數、主料和調味料項數均一致，並不代表翻譯逐句正確。三語各有 18 篇提示數與繁中不同。英文 5 篇、日韓各 149 篇問答數不同，日韓各有 41 篇無問答。先補會影響操作的缺漏，再決定是否擴大提交，不用固定題數衡量品質。

## 驗收

執行 npm run build、npm run typecheck、npm test。若需差異明細，執行 node scripts/audit-recipe-discovery.mjs --details。部署後執行 node scripts/prd007-live.mjs 和 node scripts/check-discovery-live.mjs。公開 HTTP 檢查只驗證網站回應與內容，收錄須另查 GSC。
