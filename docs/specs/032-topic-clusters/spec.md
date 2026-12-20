# 032 多語校正與台灣料理搜尋選題

2026-12-20。繁中優先。沿用四個食材網址，調整搜尋標題、摘要、首屏後的料理問題和選菜路線。首頁和指南索引各提供四個入口，每個主題有四道食譜、一篇操作指南及一篇失敗補救，食譜可回到食材頁的選菜段落。沿用既有 canonical、語系連結、Sitemap 與三篇索引試點。

## 台灣長尾查詢研究

以繁體中文搜尋，先按「食材＋器具或失敗原因＋料理情境」組合，再以台灣食譜網站結果交叉檢查。下列外部資料用於判斷選題和台灣慣用語。站內做法與用量依本站各篇配方。搜尋結果會因位置與時間而異，未模擬台灣地區的排名。

- **雞胸肉**　搜尋「雞胸肉 電鍋 外鍋 多少水 不柴 便當」。[愛料理電鍋雞胸](https://icook.tw/recipes/123067/)同時提到外鍋水量和便當，[小磨坊電鍋料理](https://www.tomax.com.tw/recommend/ins.php?index_id=63)以工作日備餐切入。主題頁先限定兩份、肉片與機型，再引導比較鍋具。
- **高麗菜**　搜尋「高麗菜 炒出水 怎麼炒清脆」和「高麗菜 菇 炊飯 水量」。[自由食譜的快炒做法](https://food.ltn.com.tw/article/1239)與[愛料理的炊飯做法](https://icook.tw/recipes/449321/)對菜汁用途不同。依瀝汁裝盒、保留脆度、調整內鍋水分拆開回答。
- **豆腐**　搜尋「板豆腐 怎麼煎不破 氣炸豆腐」。[自由食譜](https://food.ltn.com.tw/article/10405)與[楊桃美食網](https://www.ytower.com.tw/movie/play.asp?id=M-3661)都聚焦煎製失敗，[愛料理](https://icook.tw/recipes/373245/)另有氣炸做法。將壓水、翻面和裹粉拆成不同操作問題。
- **雞蛋**　搜尋「電鍋蒸蛋 比例 孔洞」和「雞蛋料理 電鍋蒸蛋 蜂巢 蛋花湯」。[茶碗蒸](https://food.ltn.com.tw/article/10413)與[醬油蒸蛋](https://food.ltn.com.tw/article/11766)都涉及口感及比例。主題頁區分蛋液用水和蒸煮用水，再分流到淺碗深度和蜂窩補救。
- 安全溫度參照 [FoodSafety.gov](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)。烹調時間是配方估算，仍須檢查熟度。

## 24 組候選查詢與主頁

[先前 GSC 紀錄](../031-recipe-discovery/spec.md)的 28 天全站曝光為零。此表是選題假設，沒有單詞搜尋量、競爭分數或本站排名。A 先觀察能直接回答操作問題的頁面，B 用於分流到特定料理和補救。每個問題選一個主要落點，其他頁面用連結補充。

| 順序 | 候選查詢 | 讀者要決定的事 | 主要落點 |
| --- | --- | --- | --- |
| A | 電鍋蒸雞胸肉外鍋幾杯水 | 加水與蒸煮起點 | /ingredients/chicken-breast/ |
| A | 雞胸肉便當怎麼切才不柴 | 找肉紋方向 | /guides/chicken-grain/ |
| A | 電鍋青花菜雞胸便當兩人份 | 同盤鋪法 | /recipes/electricpot-broccoli-chicken-bento/ |
| B | 雞胸肉太乾怎麼救 | 已煮熟的補救 | /troubleshooting/dry-chicken/ |
| B | 雞胸菇菇便當電鍋怎麼蒸 | 菇與肉的順序 | /recipes/electricpot-mushroom-chicken-bento/ |
| B | 氣炸雞胸青花菜可以一起炸嗎 | 分區和翻面 | /recipes/airfryer-garlic-chicken-broccoli/ |
| A | 高麗菜吃不完怎麼煮 | 依剩餘量選菜 | /ingredients/cabbage/ |
| A | 炒高麗菜便當怎麼不出水 | 裝盒前瀝汁 | /recipes/bento-stir-fried-cabbage/ |
| A | 高麗菜菇菇炊飯內鍋水量 | 米水比例 | /recipes/cabbage-mushroom-rice/ |
| B | 高麗菜炒蛋先炒菜還是蛋 | 下鍋順序 | /recipes/cabbage-egg-stir-fry/ |
| B | 炒高麗菜水太多怎麼辦 | 當下救鍋 | /troubleshooting/watery-cabbage/ |
| B | 一顆高麗菜分幾餐 | 分餐規劃 | /guides/cabbage-five-meals/ |
| A | 板豆腐要壓多久才好煎 | 厚片與切丁差異 | /ingredients/tofu/ |
| A | 煎豆腐怎麼翻面不破 | 看底面是否定形 | /guides/pan-fried-tofu/ |
| A | 氣炸豆腐玉米粉有白粉 | 乾粉與濕糊 | /recipes/air-fryer-crispy-tofu-cubes/ |
| B | 半盒板豆腐炒蛋 | 用完剩料 | /recipes/tofu-scrambled-eggs/ |
| B | 豆腐煎破了怎麼救 | 保留碎塊 | /troubleshooting/broken-tofu/ |
| B | 番茄豆腐湯兩人份水量 | 調整湯量 | /recipes/tomato-tofu-soup/ |
| A | 兩顆蛋電鍋蒸蛋加多少水 | 分清兩種用水 | /ingredients/egg/ |
| A | 蒸蛋中間不熟碗太深 | 調整容器深度 | /guides/steamed-egg-depth/ |
| A | 蒸蛋蜂窩怎麼辦 | 找出孔洞原因 | /troubleshooting/pitted-custard/ |
| B | 電鍋豆腐蒸蛋便當比例 | 適合裝盒的水量 | /recipes/electricpot-tofu-egg-bento-side/ |
| B | 味噌蛋花湯先放蛋還是味噌 | 加熱順序 | /recipes/instant-miso-egg-soup/ |
| B | 電子鍋蒸蛋蓋飯要多久 | 起算點與熟度 | /recipes/microwave-steamed-egg-rice/ |

後續以 GSC 台灣、網頁搜尋、同一完整 28 天為範圍，分別看 A、B 落點最後一次檢索和索引狀態。收錄後記錄頁面曝光、點擊和可見查詢。若同一詞分散到多個網址，先核對頁面回答的差別與內部連結。查詢明細缺漏保留未知，零基期不算成長百分比。


## 多語校正範圍

依[上一批時間差異清單](../031-recipe-discovery/times.md)逐一核對 [41 道食譜](reviewed.json)的英文、日文與韓文，共 123 份翻譯。數值沿用繁中版的預估時程，並校正會導致做法或時間矛盾的說明。這批沒有新試做資料。下列是檢查時可直接對照的例子。

| 類型 | 問題 | 修正 |
| --- | --- | --- |
| 氣炸食譜 | 預熱、醃製、靜置與加熱時間混用 | 分開計算準備與烹調，鮭魚青花菜摘要同步改為 23 分鐘 |
| 紅蘿蔔牛肉湯 | 初燉 20 分鐘和新配方不同 | 初燉約 40 分鐘，再按軟硬加蔬菜續燉 15～20 分鐘，另計汆燙及煮滾 |
| 海菜鮮蚵嫩豆腐煲 | 舊英文問答寫 45 秒及餘熱 | 與正文一致，去殼鮮蚵入鍋後重新沸騰起至少煮 3 分鐘並熟透。依據 [CDC 弧菌防護指引](https://www.cdc.gov/vibrio/prevention/index.html) |
| 海陸飯 | 提示中的蝦、起司與高湯用量不同 | 蝦 70 克、起司 15 克、備用高湯 60 毫升，視米粒狀態逐匙添加 |
| 烏斯特肉醬歐姆蕾 | 問答與步驟的起司量不同 | 起司 20 克，分配熟肉醬至內餡和馬鈴薯 |
| 蒸蛋蓋飯及泡菜炒飯 | 出現不相關的麵條說明，部分步驟遺漏起算點或鹹度控制 | 明列蛋液用水、冒蒸氣後的檢查時間與泡菜汁用量 |
| 起司香腸奶油麵及費氏鮮蝦長管麵 | 外語版缺少完整收尾 | 明列離火拌起司、加入九層塔及熟蝦回鍋時機 |

## 校正後基準

- 289 道食譜四語的備料、烹調、總時間與人份差異均為 0。這批 123 份譯文合計 252 組 FAQ，逐頁檢查頁面輸出的食譜步驟與問答 JSON-LD。
- 其餘食譜仍有英文 5 篇、日韓各 126 篇的 FAQ 數量與繁中不同，日韓各 36 篇沒有 FAQ。三語各有 13 篇提示數與繁中不同。此處記錄的是數量差異，不能據此判定內容必須擴寫。
- 本批調整的 41 道之外，未逐句校訂其他譯文。未更動廣告、機器人規則或語系提交範圍。

## 驗收程序

1. npm run build、npm run typecheck、npm test。執行 node scripts/audit-recipe-discovery.mjs --details 可列出各語系差異。全站人份及備料、烹調、總時間若再有差異會中止測試。
2. node scripts/check-topic-clusters.mjs 驗證 123 份翻譯的步驟、時間及 FAQ 結構化資料，四個食材頁的雙向連結和 24 組候選詞的落點。以 360px 與 1280px 檢查食材頁、進出食譜、三語牛肉湯步驟。
3. 發布後執行 node scripts/check-topic-clusters.mjs --live 與 node scripts/prd007-live.mjs。公開頁面檢查無法判定 Google 是否收錄。
