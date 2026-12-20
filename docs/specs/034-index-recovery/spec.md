# 034 · 搜尋收錄與內容治理

2026-12-20 在正式站發布前查看網址前置字元資源 https://recipe.bloss0m.com/ 。Google 資料日期早於本次發布。

## Google 搜尋診斷

- [網頁索引](https://search.google.com/search-console/index?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 仍停在 12/14。已收錄 1，未收錄 1,360。已檢索未收錄 1,161、已找到未收錄 177、404 有 13、noindex 有 9、重新導向 2、替代頁 3。各列與總覽無法相加，保留報表原值。對照 [12/7 的匯出](../021-kitchen-guides/search-baseline.md)，已收錄仍為 1，未收錄從 1,432 減少 72，已檢索未收錄減少 44，已找到未收錄增加 30。未收錄數下降不等於已收錄增加。與[前次檢查](../031-recipe-discovery/spec.md)是同一個資料日。
- [成效](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 的網頁搜尋 12/12–18 和 11/21–12/18 均為 0 點擊、0 曝光。9/19–12/18 為 0 點擊、3 曝光。前次 90 天區間截至 12/17，也是 3 次曝光。這些視窗重疊，不能相加。
- [人工判決處罰](https://search.google.com/search-console/manual-actions?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F)與[安全性問題](https://search.google.com/search-console/security-issues?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F)都顯示未偵測到問題。
- [檢索統計](https://search.google.com/search-console/settings/crawl-stats?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 更新至 12/18。90 天 522 次要求，平均 139 ms，主機正常，99% 回應 200，圖片約 78%。HTML 僅 48 次，平均 93 ms。10 筆最近示例包含 12/12 首頁、三篇快炒指南及三篇核心食譜，12/16 高麗菜豆腐蛋花湯。要求次數不是不同網頁數。
- 逐一用「網址檢查」核對蒜香番茄豆腐炒蛋、便當炒高麗菜、小黃瓜炒蛋白。檢索時間分別為 12/12 09:36、09:43、09:49。皆允許擷取與編入索引、手機 Googlebot 擷取成功、已檢索未收錄。前兩者顯示 Sitemap 暫時性處理錯誤，蛋白顯示未偵測到參照 Sitemap。蛋花湯同樣未收錄，網址檢查仍顯示 8/6，與統計示例不同。兩份報表分開追蹤。
- [Sitemap](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 在此次檢查時主地圖成功，最後讀取 12/12，探索 785 筆。另列的一般地圖 67 筆有重疊。正式站目前七組共 827 個不同網址，一般地圖 109 筆。差額 42 不代表漏收錄 42 頁。
- Cloudflare Analytics 以台北日界查 12/13–19，執行 `node scripts/traffic-quality.mjs 2026-12-19`。HTML 估算 47,328 次，403 共 63，5xx 為 0。自稱 Googlebot、GoogleOther 或 Google Inspection Tool 的合計 6 次，其中 403 為 0。每天均未碰到分組上限。這是依 User-Agent 分組的請求估算，無法驗證身分或推論真人流量，亦非完整防火牆日誌。

優先觀察新版本是否被重新檢索。現有證據支持 HTML 檢索稀疏、部分內容重複與翻譯缺失並存，無法證明單一拒收原因。避免因資料尚未刷新而大量更換網址、刪文或重複要求收錄。參考 [Google 重新檢索指南](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl?hl=zh-tw)。

## 內容修復與語系策略

[2026 年 6–8 月十個查詢](../../ops/gsc-query-priority-2026-08-25.md)內的品牌詞對應首頁，其餘九個詞按名稱對應八道菜。未取得查詢與著陸頁的聯合報表，不能聲稱某頁確實得到那些點擊。後來已解除餐廳風食譜的 noindex，沿用原網址與現行政策。

- 苦瓜奶油飯說明全熟蛋版本，巴西莓碗提供不用果汁機的做法。鹹蛋苦瓜麵及曙光汁雞蝦麵補上掛醬判斷，水波蛋早午餐盤與鹽水雞沙拉說明分區擺盤與瀝水。保留實際食材名稱，沒有冒稱餐廳配方。
- 蕃茄豆腐炒蛋補上茄汁收乾判斷，炒蛋白同步四語瓜丁先炒的順序。修復 17 道菜共 68 份缺漏的提示，另處理同名鮭魚沙拉、日文標題、制式摘要與引言。
- 素材已有當地語言描述的食材頁優先使用該語描述。修正搭配與替代食材名稱、DefinedTerm 名稱和詞典網址、三語首頁標題。提交前比對來源、標題、摘要、步驟、總時間、份量與封面。若有異常便中止建置，不默默移除舊網址。
- 12/12 匯出的已檢索未收錄樣本共 1,000 列，繁中 246、英文 251、日文 286、韓文 217。其中路徑含 /recipes/ 的各有 178、214、241、183 列。這是 12/7 狀態的部分列，含查詢參數與舊網址。分母、抽樣方式與目前地圖不同，不能換算語系拒收率。
- 繁中 289、英文 289、日韓各 15 道主動提交。其他日韓頁仍可索引，保留各自 canonical 及語系連結。檢索太少，尚無根據判定某語系稀釋排名。優先檢查缺問答的日韓頁是否漏掉實際操作資訊，待品質與收錄有證據再擴大試點。

## 驗收與編輯分流

- 共修訂 36 道料理的 111 份語系檔。35 道的第一輪修訂完成後，複核主動提交的日韓樣本，發現香菇牛肉蓋飯缺問答。原繁中問答另有味醂、米酒、洋蔥及不同醬油量，與配方不合。四語統一為醬油分半及 60 毫升水，保留原步驟。
- 兩份豆腐煲的繁中步驟相似度為 0.477。蛤蜊鮮蝦版先燜蛤蜊，海陸版先炒牛肉再煮海鮮。保留獨立頁，各補一則因應鍋中配料的提示。仍列入相似度追蹤。
- 首輪建置有 114 頁共用摘要，8 頁共用標題。比較僅限非 noindex HTML 的 title 與 meta description 完全相同。另檢查同語系食譜將菜名與數字抽掉後的摘要、導言是否完全相同，避免只換菜名。
- 最終建置 1,495 份 HTML，重複標題及摘要各 0。A 有 21 頁，B 有 1,398 頁，C 有 72 頁，D 是四個語系的 404 頁。C 含上述兩份豆腐煲，以及未主動提交的日韓各 35 頁缺問答，暫不擴大提交。這是規則掃描，不等同逐篇人工認證。
- 執行 npm run build、npm run typecheck、npm test、npm run index:weekly。上線後執行 node scripts/prd007-live.mjs 及 node scripts/check-discovery-live.mjs。報表清單輸出在 .local-reports，原始 GSC 匯出與流量資料不進版控。

正式站已通過 79 項檢查、120 個修訂相關網址檢查及 202 個食譜頁檢查，各組有重疊。12/20 重新提交主 Sitemap 一次，GSC 顯示已成功提交，當下最後讀取仍列 12/12、探索 785 筆。未重複送出個別網址要求。

## 每週複查

在 [observations.json](observations.json) 依日期追加 GSC 快照。web 陣列依序為點擊與曝光，inspected 是網址檢查所示的檢索日。缺值留空，不把未知填成零。先執行 `npm run build`，再執行 `npm run index:weekly` 匯出本機清單。此指令讀手動核對的資料，本次沒有另開排程或修改既有週檢。週報找至少相隔七天的紀錄及不同資料日，避免把同一份報表當成新結果。下次先查主地圖是否讀到新版本，再查三篇試點與蛋花湯的檢索日、Google 標準網址及是否收錄。

A 代表優先追蹤有料理筆記的頁面，B 代表本輪規則未發現問題，C 列出待編輯檢查的原因，D 是既有排除項目。分級不等於 Google 評分。繁中步驟以四字片段集合比較，0.45 起進人工複查，沿用 0.50 的發布門檻。缺 FAQ 是編輯線索，不作為 noindex 依據。
