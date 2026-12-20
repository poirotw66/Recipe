# 035 · Bing、IndexNow、料理數據

## 料理時間專題

[晚餐多留 5 分鐘，能多煮幾道菜？](https://recipe.bloss0m.com/recipe-data/) 以繁中配方 slug 為單位。Astro 建置時從同一份集合產生靜態圖表、Dataset 結構化資料與[公開 JSON](https://recipe.bloss0m.com/recipe-data.json)。分類至少 10 筆才比較中位數，總時間直接讀取配方欄位，保留冷凍等等待時間。器具依原欄值比對，食材同一道內按名稱去重，排除調味料。這是本站配方資料的描述統計，沒有真人試煮或市場抽樣。

首版 289 筆，中位數 27 分鐘。15 分鐘內有 36 道，20 分鐘內有 94 道。新增的 58 道中有 43 道原為一人份，38 道一人份會用到平底鍋。窄版 360px 和桌面 1280px 驗證篩選、空結果、載入更多及無 JS 備援。首頁、知識庫、比較和成本工具提供入口。

## 搜尋通知

[Bing Webmaster Tools](https://www.bing.com/webmasters/) 只手動加入 https://recipe.bloss0m.com/ 。保留根目錄的 BingSiteAuth.xml 供日後重驗。此檔與 IndexNow 的公開金鑰證明各有用途。帳戶登入資訊、權杖和私有 API 金鑰不進版控。若改用 HTML 驗證，可在建置環境設定 PUBLIC_BING_VERIFICATION，僅首頁輸出格式合格的公開代碼。

- 沿用七組 [Sitemap 索引](https://recipe.bloss0m.com/sitemap-index.xml) 和 robots.txt。以 Sitemap 的 loc 為候選集合，不把圖片、替代語系連結或篩選參數列為頁面。
- 首次在新電腦部署前，先取得上一版已發佈的 dist，執行 `npm run indexnow -- --seed`。已有基準時不覆寫。保留本機 .local-reports/indexnow.json，不在不同發佈機之間交錯執行。
- 執行 `npm run deploy` 依序建置、測試、預覽異動、Wrangler 發佈與通知。手動使用 Wrangler 時，另跑 `npm run indexnow` 預覽，再執行 `npm run indexnow -- --send`。直接 git push 不會部署或通知。
- 雜湊比較 title、description 與 main，排除 script、style 和 Astro 的 CSS scope。共用頁尾或樣式改動不會觸發整站重送。若內容只在 JS 或圖片檔本身改變，這個比較不會偵測到。
- 通知前檢查正式站金鑰、狀態、標準網址與頁面內容。移出地圖但仍回 200 的頁面略過，404 或 410 才作刪除通知。未預期轉址及錯誤會中止。超過一萬筆會拒送，需另分批。
- 依 [IndexNow 協定](https://www.indexnow.org/documentation) 及 [Bing 提交說明](https://www.bing.com/webmasters/help/URL-Submission-62f2860b)，只送至 Bing 一個端點。200 表示收到，202 表示收到並待驗證，均不保證收錄。失敗不更新本機基準。若站已發佈但通知失敗，先核對上線內容或等待限流解除，再用 --send 重試，不必重部署。

## 2026-12-20 發布紀錄

正式站上線後確認公開 XML、金鑰文字檔、專題、JSON、頁面地圖與 robots.txt 均回 200。Bing 網站驗證成功，主地圖已提交，當時顯示 Processing，探索數仍為 0。站內地圖有 828 個不同網址。IndexNow 通知專題、首頁、指南、食譜比較與成本工具共 5 個網址，收到 HTTP 202，重新預覽沒有重複候選。正式站通過 79 項抽查。後續核對 Bing 的 Sitemaps 和 IndexNow 報表，分開記錄收到通知、探索與收錄。
