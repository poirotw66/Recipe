// Only fixed labels and counts leave this closure. Never emit the term or a URL.
(() => {
  if (window.location && new URLSearchParams(window.location.search).get("utm_source") === "qa") return;
  try {
    if (window.sessionStorage?.getItem("bloom-qa")) return;
  } catch { /* Storage may be disabled. */ }
  const topics = [
    ["broccoli", /青花菜|[青綠]花椰菜|broccoli/i],
    ["cabbage", /高麗菜|甘藍菜?$|cabbage/i],
    ["tomato", /[番蕃]茄|tomato/i],
    ["cucumber", /小黃瓜|cucumber/i],
    ["bitter_melon", /苦瓜|bitter melon/i],
    ["onion", /洋蔥|onion/i],
    ["carrot", /紅蘿蔔|胡蘿蔔|carrot/i],
    ["mushroom", /菇|mushroom/i],
    ["dessert", /蛋糕|巧克力|布丁|甜點|甜品|cake|dessert|ケーキ|케이크/i],
    ["vegetarian", /素食|全素|vegan|vegetarian|채식/i],
    ["air_fryer", /氣炸|air fryer|エアフライヤー|에어프라이어/i],
    ["rice_cooker", /電鍋|電子鍋|炊飯器|rice cooker|밥솥/i],
    ["pumpkin", /南瓜|pumpkin|かぼちゃ|호박/i],
    ["taro", /芋頭|taro|里芋|토란/i],
    ["sweet_potato", /地瓜|番薯|蕃薯|sweet potato|さつまいも|고구마/i],
    ["oats", /燕麥|oatmeal|オートミール|오트밀/i],
    ["chicken", /雞肉|雞排|雞腿|雞胸|雞翅|chicken|鶏|닭/i],
    ["egg", /雞蛋|蛋花|炒蛋|蒸蛋|^蛋$|\beggs?\b|卵|계란/i],
    ["tofu", /豆腐|tofu|두부/i],
    ["seafood", /魚|蝦|蛤|海鮮|fish|salmon|shrimp|鮭|새우|생선/i],
    ["beef", /牛肉|牛排|beef|steak|소고기/i],
    ["pork", /豬|pork|豚|돼지/i],
    ["noodles", /麵|麺|pasta|noodle|면/i],
    ["rice", /飯|米食|炒飯|\brice\b|밥/i],
    ["vegetables", /菜|菇|瓜|番茄|蕃茄|洋蔥|玉米|蔬|tomato|cabbage|野菜|채소/i],
    ["dairy", /奶|起司|乳酪|butter|milk|cheese|チーズ|치즈/i],
    ["sauce", /醬|油|味噌|醋|sauce|된장/i],
  ];
  const targets = {
    list: "[data-recipe-grid] a.recipe-card__link",
    fridge: "[data-fridge-results] a.recipe-card__link",
    swaps: "[data-swap-list] a[href]"
  };
  let pending, timer, current;
  function send(name, fields) {
    try { window.bloomTrack?.(name, fields); } catch { /* Do not interrupt navigation. */ }
  }
  function flush() {
    clearTimeout(timer);
    if (!pending) return;
    current = pending;
    pending = null;
    send("kitchen_search", current);
    if (!current.result_count) send("kitchen_search_empty", current);
  }
  window.bloomSearch = (source, term, count, reason, immediate = false) => {
    if (!Object.hasOwn(targets, source) || !Number.isInteger(count) || count < 0) return;
    clearTimeout(timer);
    current = pending = null;
    if (!term && reason !== "filters") return;
    const topic = term ? topics.find(([,pattern]) => pattern.test(term))?.[0] ?? "other" : "filters";
    pending = {
      search_surface: source, food_topic: topic, result_count: count,
      search_outcome: count ? "results" : reason === "filters" ? "filtered_out" :
        reason === "unknown" ? "unrecognized" : "no_match"
    };
    if (immediate) flush();
    else timer = setTimeout(flush, 800);
  };
  document.addEventListener("click", event => {
    const fields = pending || current;
    if (!fields?.result_count || !(event.target instanceof Element)) return;
    const link = event.target.closest(targets[fields.search_surface]);
    if (!link) return;
    const match = link.pathname.match(/^\/(?:(?:en|ja|ko)\/)?recipes\/([a-z0-9-]+)\/$/);
    if (!match) return;
    flush();
    send("kitchen_search_open", {...fields, recipe_slug:match[1]});
    current = null;
  }, true);
})();
