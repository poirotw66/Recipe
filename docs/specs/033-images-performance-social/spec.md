# 033 · 食譜圖片、載入效能與社群分享

## 圖片搜尋

沿用既有四組食譜 Sitemap，讓每一筆可收錄頁面指向站內原圖。不同語系共用同一道菜的封面。維持既有收錄規則，部分日韓頁可收錄但未主動提交，不另外提交重複清單。遵循 [Google 圖片 Sitemap 格式](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps) 與 [Recipe 圖片建議](https://developers.google.com/search/docs/appearance/structured-data/recipe)，在原圖之外提供 560×560、720×540 與 800×450 三種中央裁切。橫圖同時供社群預覽使用。新增原圖時檢查四邊食材有沒有被切掉，並執行 npm run build、npm test。

在 Search Console 成效報表選「圖片」，按頁面和查詢詞觀察曝光與點擊，與「網頁」分開記錄。以部署後完整 28 天對照前 28 天。若仍為零，先用網址檢查確認食譜頁可索引，再查原圖是否能公開讀取。提交筆數不代表索引數。

## 社群操作

[四週發文草稿與追蹤連結](calendar.md) 可直接配合繁中食譜頁的「製作食譜分享圖卡」使用。發文前先在平台確認封面與文字。LINE 分享網址，Threads 開啟文字編輯器，Pinterest 直接收藏原封面。Instagram 需自行上傳圖卡，連結貼紙可從分享文字取出網址。

GA4 流量開發報表依工作階段來源／媒介篩選 pinterest、instagram、threads、line 與 organic_social，活動名稱為 recipe_card。通用連結的來源為 social。再依到達網頁比較食譜收藏與開啟料理模式。social_share_open、social_caption_copy、social_card_download 附帶 share_platform，只代表站內動作。若要在 GA4 介面分組，需登錄事件範圍自訂維度。平台實際發文數與觸及量另外核對。

## 效能觀察

主題字型優先採用裝置現有字體。首頁縮小裝飾圖與餐盤圖片，指南列表沿用縮圖。帶內容雜湊的 Astro 檔案可快取一年，固定路徑的食譜圖片一天。更新同名圖片時需預留快取時間。

正式站啟用 GA 時載入 web-vitals。web_vital 事件以 metric_name 與 metric_rating 分組，value 為 LCP、INP 毫秒或 CLS 乘一千後的整數。分析 CLS 前先除以一千。收集時不附 DOM 選擇器或互動文字。依[指標定義](https://web.dev/articles/vitals)分裝置觀察第 75 百分位。GA4 可用自訂維度看評級分布，計算百分位需事件層級資料。樣本不足時不判定通過。

## 本機驗收

Chrome 冷啟動，390 × 844、DPR 2、CPU 降速 3 倍、延遲 80 ms、下載 500,000 B/s。以本機靜態伺服器壓縮 HTML、JS、CSS，關閉快取，套用降低動態效果偏好。各頁前後各三次，取中位數。載入後再等 1.3 秒，記錄使用者互動前的 LCP 及未伴隨輸入的版面位移累計。此測試沒有連到正式 GA，無法推論真人 INP 或 Google 評級。

| 頁面 | LCP 前 → 後（ms） | 位移累計前 → 後 |
| --- | --- | --- |
| 首頁 | 1492 → 860 | 0.0301 → 0.0269 |
| 番茄雞蛋飯 | 1760 → 912 | 0.0005 → 0 |
| 食譜列表 | 1284 → 812 | 0.0006 → 0 |

npm test 包含 scripts/test-image-social.mjs，逐頁檢查四語預覽、Recipe 圖片、變體尺寸與 Sitemap。另以 360、1280 像素寬度驗證平台切換、分享目標、剪貼簿、PNG 下載，模擬 GA 及離頁以檢查三項事件。未對外送出貼文，外部平台最後呈現仍由各平台決定。
