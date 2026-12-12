import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";

const ingredientItems = JSON.parse(await readFile("src/data/ingredients.json", "utf8"));

// Each row follows the visual order of its source sheet. Only the requested tile ships to the browser.
const sheets = {
  "dinner-ingredients": [
    "- - - onion", "broccoli beef mushroom chicken-breast",
    "salmon - rice -", "shrimp basil-taiwan kimchi canned-tuna"
  ],
  "pantry-staples": [
    "tofu pasta noodles udon", "guanmiao-noodles cabbage carrot daikon",
    "potato bacon cod chicken-wings", "sweet-potato okra corn mackerel"
  ],
  "pantry-fresh": [
    "pork green-pepper cucumber zucchini", "ginger shallot ham fish-ball",
    "cheese instant-noodles bok-choy dried-tofu", "pumpkin clam green-bean cherry-tomato"
  ],
  "pantry-market": [
    "milk squid preserved-radish rice-vermicelli", "cured-pork water-spinach chives-garlic eggplant",
    "bean-sprouts fried-tofu chicken-thigh glass-noodles", "dumplings sausage milkfish whitebait"
  ],
  "pantry-kitchen": ["flat-rice-noodles bamboo-shoot bitter-melon", "thousand-layer-tofu water-lily-stem egg", "tomato scallion garlic"]
};

function catalog() {
  const tiles = new Map();
  for (const [sheet, rows] of Object.entries(sheets)) {
    rows.join(" ").split(" ").forEach((slug, index) => {
      if (slug === "-") return;
      if (tiles.has(slug)) throw new Error("Duplicate pantry illustration: " + slug);
      tiles.set(slug, { sheet, index, side: rows.length });
    });
  }
  return ingredientItems.map(({slug}) => {
    const props = tiles.get(slug);
    if (!props) throw new Error("Missing pantry illustration: " + slug);
    return {slug, ...props};
  });
}

await mkdir("public/pantry", {recursive:true});
for (const { slug, sheet, index, side } of catalog()) {
  const source = sharp("src/assets/" + sheet + ".png");
  const { width, height } = await source.metadata();
  if (!width || width !== height) throw new Error("Invalid sheet: " + sheet);
  const size = width / side;
  await source.extract({
    left: Math.round(index % side * size),
    top: Math.round(Math.floor(index / side) * size),
    width: Math.floor(size), height: Math.floor(size)
  }).resize(256,256).webp({quality:85}).toFile("public/pantry/" + slug + ".webp");
}

// Recipe-only items do not need an ingredient guide of their own.
const recipeSheets = {
  "liquids": "stock water lemon lemon-juice oil butter flour sugar spinach lettuce mixed-greens avocado bread bun fries rigatoni",
  "east": "rice-cakes wood-ear wakame napa ginseng jujube oyster roe surimi tofu-skin sticky-rice loofah diced-peppers peas salted-egg chili",
  "protein": "whole-chicken half-chicken cooked-chicken karaage pork-chop pork-knuckle - ground-pork brisket bone ground-beef - meatballs pastrami white-fish smoked-salmon",
  "brunch": "breadcrumbs croutons danish orange-danish tortilla pita pastry pizza ink-pasta wedges nuggets cheese-sticks yolk egg-white yogurt cream",
  "fruit": "banana peach mango pineapple berries apricot acai honey nuts oats granola quinoa brown-sugar boba cinnamon cookie",
  "condiments": "mayo bbq hot-sauce truffle mustard salsa caesar tahini jalapeno capers pickles sauerkraut chickpeas mixed-veg red-pepper romaine",
  "more": "brownie cake ice-cream cream-cheese starch taco raw-rice saffron-rice cooked-mushrooms sundried cauliflower-rice shredded-cheese parmesan curds mozzarella sliced-mushrooms",
  "spices": "salt black-pepper white-pepper garlic-powder olive-oil soy rice-wine oyster-sauce ginger-slices rock-sugar anise sesame chili-powder curry paprika chili-flakes",
  "sauces": "sesame-oil gochujang cajun rose honey-garlic vinegar sweet-sour jajang mirin miso dark-vinegar balsamic pepper-sauce vodka chocolate white-sauce",
  "dressings": "guacamole sour-cream hollandaise pesto pine-nuts cocktail oregano maple ragu honey-mustard black-curry salted-yolk-sauce garlic-butter cumin turmeric sichuan",
  "extras": "truffle-cream white-wine douban dry-chili olives truffle-oil ketchup onion-sauce cheese-sauce tomato-juice tomato-paste gravy cheddar pork-slices mushroom-mix shimeji",
  "specials": "cauliflower kernels peeled-shrimp king-oyster pork-balls shucked diced-ham sausage-slices beef-slices sous-vide chili-chicken small-buns minced-garlic crushed-nuts - duck-jerky"
};

// Normalize the alpha on sheets with residual translucent backgrounds.
const matte = { liquids: 202, east: 88, condiments: 155 };
const seen = new Set(ingredientItems.map(item => item.slug));
for (const [sheet, labels] of Object.entries(recipeSheets)) {
  const {data, info: {width, height, channels}} = await sharp("src/assets/pantry-" + sheet + ".png")
    .raw().toBuffer({resolveWithObject: true});
  if (width !== height || channels !== 4) throw Error("Invalid pantry source: " + sheet);
  const floor = matte[sheet] ?? 18;
  for (let i = 3; i < data.length; i += 4)
    data[i] = Math.max(0, Math.min(255, (data[i] - floor) * 255 / (249 - floor)));

  // Find transparent gutters near cell boundaries to avoid cutting handles.
  function gutter(index, horizontal, start, end) {
    const expected = Math.round(index * width / 4);
    if (index === 0 || index === 4) return expected;
    let cut = expected, score = Infinity;
    for (let i = expected - 24; i <= expected + 24; i++) {
      let value = Math.abs(expected - i);
      for (let j = start; j < end; j++) {
        const offset = horizontal ? i * width + j : j * width + i;
        value += data[offset * 4 + 3] / 12;
      }
      if (value < score) { score = value; cut = i; }
    }
    return cut;
  }
  const source = sharp(data, {raw: {width, height, channels}});
  for (const [i, slug] of labels.split(" ").entries()) {
    if (slug === "-") continue;
    if (seen.has(slug)) throw Error("Duplicate pantry slug " + slug);
    seen.add(slug);
    const row = Math.floor(i / 4), col = i % 4;
    const top = gutter(row, true, 0, width);
    const bottom = gutter(row + 1, true, 0, width);
    const left = gutter(col, false, top, bottom);
    const right = gutter(col + 1, false, top, bottom);
    const clear = {r:0,g:0,b:0,alpha:0};
    await source.clone().extract({left, top, width:right-left, height:bottom-top})
      .resize(244,244,{fit:"contain", background:clear})
      .extend({top:6,right:6,bottom:6,left:6,background:clear})
      .webp({quality:85}).toFile("public/pantry/" + slug + ".webp");
  }
}
