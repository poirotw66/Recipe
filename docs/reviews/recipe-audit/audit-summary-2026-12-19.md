# 2026-12-19 繁中相似食譜複查

嚴重 0 篇，注意 26 篇，通過 0 篇。26 篇的注意事項均為待實作驗證，尚無真人試做、成品原照或實測數據。全站 289 篇機械檢查為 0 警告。本批只審查繁中，其他語系請參照 dff1f32d 的紀錄。

## 步驟文字重疊

執行 `node scripts/check-recipe-similarity.mjs`。以 dff1f32d 為基準，串接各篇步驟，保留漢字與英文字母，依連續四字集合計算 Jaccard 相似度。41,616 對中達 0.50 者從 28 對降為 0 對，最高值從 0.917 降為 0.477。肯瓊與燒烤醬炸雞從 0.917 降到 0.024。下表列各篇與全站其他篇的最高值。門檻用於找出可複查的文字，無法判定收錄、料理品質或實測結果。

| 食譜與紀錄 | 狀態 | 原最高值 | 新最高值 | 待驗證問題 |
| --- | --- | ---: | ---: | --- |
| [醬味韓式炸雞](reports/dh-bbq-korean-fried-chicken.json) | 注意 | 0.917 | 0.150 | 蜂蜜燒烤醬能掛多厚？ |
| [肯瓊醬韓式炸雞](reports/dh-cajun-korean-fried-chicken.json) | 注意 | 0.917 | 0.080 | 肯瓊醬裹好後能保持酥脆多久？ |
| [起司泡菜鮮菇嫩豆腐煲](reports/dh-cheese-kimchi-mushroom-soondubu.json) | 注意 | 0.846 | 0.238 | 起司會蓋過泡菜的酸味嗎？ |
| [起司牛肉嫩豆腐煲](reports/dh-cheese-soondubu.json) | 注意 | 0.756 | 0.238 | 牛肉片會在起司底下結成團嗎？ |
| [起司年糕嫩豆腐煲](reports/dh-cheese-stuffed-rice-cake-soondubu.json) | 注意 | 0.567 | 0.215 | 年糕中心何時變軟又不爆餡？ |
| [海菜起司年糕鮮魚嫩豆腐煲](reports/dh-cheese-stuffed-rice-cake-with-fresh-fish-seaweed.json) | 注意 | 0.567 | 0.215 | 魚塊和年糕相差幾分鐘煮好？ |
| [起司野菜鮮菇嫩豆腐煲](reports/dh-cheese-vegetable-soondubu.json) | 注意 | 0.846 | 0.167 | 菜梗煮軟時葉片還有口感嗎？ |
| [經典嫩豆腐煲](reports/dh-classic-soondubu.json) | 注意 | 0.664 | 0.161 | 一盒豆腐能留下幾塊完整的大塊？ |
| [洋蔥白醬韓式炸雞](reports/dh-creamy-onion-korean-fried-chicken.json) | 注意 | 0.865 | 0.150 | 白醬加熱到哪一步能包住洋蔥絲？ |
| [咖哩豬肉嫩豆腐煲](reports/dh-curry-soondubu.json) | 注意 | 0.601 | 0.137 | 咖哩粉會在鍋底結團嗎？ |
| [鮮魚嫩豆腐煲](reports/dh-fish-soondubu.json) | 注意 | 0.639 | 0.170 | 鯛魚煎多久能完整翻面？ |
| [人蔘糯米燉雞](reports/dh-ginseng-chicken-clay-pot.json) | 注意 | 0.690 | 0.020 | 雞肉熟透時米心也軟了嗎？ |
| [人蔘雞年糕火鍋](reports/dh-ginseng-chicken-hot-pot.json) | 注意 | 0.690 | 0.020 | 加年糕後湯量剩多少？ |
| [泡菜香菇嫩豆腐煲](reports/dh-kimchi-mushroom-soondubu.json) | 注意 | 0.515 | 0.190 | 多厚的菇片能和泡菜梗一起煮軟？ |
| [泡菜豬肉嫩豆腐煲](reports/dh-kimchi-soondubu.json) | 注意 | 0.515 | 0.158 | 泡菜入鍋後豬肉還能保持嫩度嗎？ |
| [辣味韓式炸雞](reports/dh-spicy-korean-fried-chicken.json) | 注意 | 0.563 | 0.088 | 甜辣醬何時關火才容易拌開？ |
| [洋蔥香煎鮭魚排](reports/onion-salmon-pan-steak.json) | 注意 | 0.665 | 0.053 | 洋蔥墊底能讓魚皮保持乾爽嗎？ |
| [青蔥蒜香雞肉青花義大利麵](reports/pesto-chicken-broccoli-pasta.json) | 注意 | 0.562 | 0.159 | 花球瀝水多久拌麵才不積水？ |
| [青蔥蒜香雞肉菇類義大利麵](reports/pesto-chicken-mushroom-pasta.json) | 注意 | 0.562 | 0.082 | 菇片炒多久鍋底才乾？ |
| [青蔥蒜香雞胸義大利麵](reports/pesto-chicken-pasta.json) | 注意 | 0.582 | 0.132 | 手切蔥醬能均勻附在麵上嗎？ |
| [青蔥蒜香蝦仁義大利麵](reports/pesto-shrimp-pasta.json) | 注意 | 0.582 | 0.056 | 蝦仁回鍋多久中心才熟透？ |
| [蒜香鮭魚青花菜主菜](reports/salmon-broccoli-garlic-main.json) | 注意 | 0.665 | 0.024 | 蒜末上色時青花菜梗夠軟嗎？ |
| [橙香丹麥舒肥牛排荷包蛋早午餐盤](reports/sf-orange-danish-sous-vide-steak.json) | 注意 | 0.575 | 0.032 | 牛排橫切多薄容易咬斷？ |
| [橙香丹麥舒肥雞荷包蛋早午餐盤](reports/sf-orange-danish-sunny-sous-vide-chicken.json) | 注意 | 0.575 | 0.032 | 舒肥雞瀝汁後還會浸濕丹麥嗎？ |
| [台胃口水雞奶油炒菇班尼蛋](reports/sf-sichuan-chicken-mushroom-eggs-benedict.json) | 注意 | 0.524 | 0.055 | 口水雞要瀝掉多少紅油才能托穩蛋？ |
| [燻鮭魚奶油炒菇班尼蛋](reports/sf-smoked-salmon-mushroom-eggs-benedict.json) | 注意 | 0.524 | 0.035 | 酸豆瀝多乾才不會沖淡荷蘭醬？ |

## 第一輪試做

先從[經典嫩豆腐煲](/src/content/recipes/dh-classic-soondubu.md)、[青蔥蒜香雞肉菇類義大利麵](/src/content/recipes/pesto-chicken-mushroom-pasta.md)和[洋蔥香煎鮭魚排](/src/content/recipes/onion-salmon-pan-steak.md)開始，分別觀察豆腐破碎、菇類收水和魚皮脆度。量測所需器材包括秤、計時器、量匙、尺和食物溫度計。熟度判斷參考 [FoodSafety.gov](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)。

1. 從 /editorial/#trials 進到各道食譜。先讀觀察方法，確認拍照時機。記錄鍋具、實秤、各步驟時間、量測值及單位、口感與偏差。
2. 保存過程和成品原照各一張，下載 ZIP 到私有資料夾，不加入 Git。執行 `npm run trial:review -- "本機檔案路徑.zip"` 檢查版本、欄位與照片。舊版紀錄僅能做基本檢查。
3. 人工比對原照內容、拍攝步驟、數值合理性、食譜版本和分享範圍。未獲明確刊登授權前維持待試做。取得授權後另製移除定位、個資的公開副本，記明設備、試做次數與偏差。
