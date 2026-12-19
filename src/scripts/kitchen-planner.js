import { portion } from "../lib/portion.js";
import { commonNames, suggestPair, usedAmount, lineCost, summarize } from "../lib/kitchen-math.js";

const planner = document.querySelector("[data-planner]");
const compare = planner.dataset.planner === "compare";
const catalog = JSON.parse(document.querySelector("#kitchen-catalog").textContent);
const find = slug => catalog.find(r => r.slug === slug);
const hash = new URLSearchParams(location.hash.slice(1));
const [first, second] = (hash.get("recipes") || "").split(",");
let a = find(first) || find("tomato-egg-rice") || catalog[0];
let b = find(second);
if (!b || b === a) b = suggestPair(a,catalog);
const diners = planner.querySelector("#diners");
let people = Number(hash.get("people"));
if (!Number.isInteger(people) || people < 1 || people > 12) people = a.servings;
diners.value = people;
const result = planner.querySelector("#meal-result");
const pickers = [...planner.querySelectorAll(".picker")];
const quotes = new Map();

function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function link(title,href) {
  const node = el("a",title);
  node.href = href;
  return node;
}
function tool(mode,recipe) {
  return "/tools/"+mode+"/#recipes="+recipe.slug+"&people="+people;
}
function amount(item,r) {
  return portion(item.name,item.amount,item.unit,r.servings,people);
}
function options(index) {
  const picker = pickers[index];
  const search = picker.querySelector("input");
  const select = picker.querySelector("select");
  const term = search.value.trim().toLowerCase();
  const matches = catalog.filter(r => (!index || r !== a) &&
    [r.title,...r.ingredients.map(i=>i.name)].some(s => s.toLowerCase().includes(term)));
  const current = index ? b : a;
  select.replaceChildren(...matches.map(r => new Option(r.title,r.slug,false,r === current)));
  if (!matches.includes(current)) {
    select.prepend(new Option(matches.length ? "請選擇食譜" : "沒有符合的食譜",""));
    select.value = "";
    select.options[0].disabled = true;
  }
  select.disabled = !matches.length;
}
pickers.forEach((picker,index)=>{
  const search = picker.querySelector("input");
  const select = picker.querySelector("select");
  search.addEventListener("input",()=>options(index));
  select.addEventListener("change",()=>{
    if (index) b = find(select.value);
    else {
      a = find(select.value);
      if (compare) {
        b = suggestPair(a,catalog);
        pickers[1].querySelector("input").value = "";
        options(1);
      }
    }
    search.value = "";
    options(index);
    render();
  });
  options(index);
});
diners.addEventListener("change",()=>{
  people = Number(diners.value);
  render();
});

function comparison() {
  const common = commonNames(a,b);
  const gap = Math.abs(a.totalTime-b.totalTime);
  const quicker = a.totalTime < b.totalTime ? a : b;
  const message = gap ? quicker.title+" 快 "+gap+" 分鐘。" : "兩道菜所需時間相同。";
  const note = el("div",message+(common.length ? "共用食材有 "+common.join("、")+"。" : "兩道菜沒有同名食材。"),"summary");
  note.role = "status";
  result.append(note);
  function pair(make) {
    const row = el("div",null,"duo row");
    row.append(make(a),make(b));
    result.append(row);
  }
  pair(r=>{
    const anchor = link(r.title,"/recipes/"+r.slug+"/");
    const img = el("img");
    img.src = r.coverImage;
    img.alt = "";
    anchor.prepend(img);
    return anchor;
  });
  function metric(title,format) {
    pair(r=>{
      const box = el("div");
      box.append(el("small",title),el("strong",format(r)));
      return box;
    });
  }
  metric("原食譜總時間",r=>r.totalTime+" 分鐘 · "+r.servings+" 人份");
  metric("備料 / 烹調",r=>r.prepTime+" / "+r.cookTime+" 分鐘");
  metric("難度",r=>r.difficulty);
  metric("器具",r=>r.equipment.join("、") || "未指定");
  function list(title,items) {
    result.append(el("h2",title));
    pair(r=>{
      const box = el("div");
      for (const i of items(r)) box.append(el("div",i.name+"　"+amount(i,r)));
      return box.childElementCount ? box : el("div","—");
    });
  }
  if (common.length) list("共用食材",r=>r.ingredients.filter(i=>common.includes(i.name)));
  list("各自需要",r=>r.ingredients.filter(i=>!common.includes(i.name)));
  list("調味料",r=>r.seasonings);
  pair(r=>link("算這道的成本",tool("cost",r)));
  result.append(el("p","只換算用量，時間沿用原食譜。分鍋烹調請另估時間與每鍋用油。"));
}
const currency = new Intl.NumberFormat("zh-TW",{minimumFractionDigits:2, maximumFractionDigits:2});
function cost() {
  const heading = link(a.title+" · 查看原食譜","/recipes/"+a.slug+"/");
  const summary = el("div",null,"summary");
  summary.role = "status";
  const footer = el("div",null,"summary");
  const rows = [];
  function refresh() {
    const values = rows.map(read=>read());
    const {total,each,missing} = summarize(values,people);
    footer.textContent = summary.textContent = (missing === rows.length ? "尚未計價" :
      (missing ? "已填小計" : "整道合計")+" NT$ "+currency.format(total)+" · 每人 NT$ "+currency.format(each))+
      (missing ? "　還有 "+missing+" 項未計入" : "　已全數計入");
  }
  const help = el("details");
  help.append(el("summary","怎麼填？看一個買菜例子"),el("p","例如一盒蛋 10 顆 80 元，包裝數量填 10、買價填 80。用 2 顆就計 16 元。若包裝單位不同，先換算成食譜單位。適量或少許請直接估整道費用，改人份後需重填這類估價。"));
  result.append(heading,summary,help,el("p","留白不計入，免費請填 0。報價只保留在目前頁面，重新整理就會清除。"));
  function group(title,items) {
    if (!items.length) return;
    result.append(el("h2",title));
    items.forEach((item,index)=>{
      const used = usedAmount(item,a.servings,people);
      const direct = used === null || !item.unit;
      const key = [a.slug,title,index,direct ? people : ""].join("/");
      const unit = item.unit.split("（")[0];
      if (!quotes.has(key)) quotes.set(key,{size:/^(公克|克|毫升)$/.test(unit)?"100":"1",price:""});
      const quote = quotes.get(key);
      const row = el("div",null,"row price");
      const output = el("output");
      const fields = el("div",null,direct?"":"duo");
      row.append(output,el("strong",item.name+"　"+amount(item,a)),fields);
      function field(name,label) {
        const wrap = el("label",label);
        const input = el("input");
        input.inputMode = "decimal";
        input.placeholder = "未填";
        input.value = quote[name];
        input.setAttribute("aria-label",item.name+" "+label);
        input.addEventListener("input",()=>{
          quote[name] = input.value;
          refresh();
        });
        wrap.append(input);
        fields.append(wrap);
        return input;
      }
      if (!direct) field("size","包裝數量（"+unit+"）");
      field("price",direct?"本次用量估價（元）":"整包買價（元）");
      rows.push(()=>{
        const value = lineCost(quote.price,direct?1:quote.size,direct?1:used);
        output.textContent = value === null ? (quote.price.trim() ? "請檢查數值" : "未計") : "$"+currency.format(value);
        return value;
      });
      result.append(row);
    });
  }
  group("食材",a.ingredients);
  group("調味料",a.seasonings);
  refresh();
  const clear = el("button","清除此道報價","button");
  clear.onclick = ()=>{
    for (const key of quotes.keys()) if (key.startsWith(a.slug+"/")) quotes.delete(key);
    render();
  };
  result.append(footer,clear,el("br"),link("與其他食譜比較",tool("compare",a)));
}
function render() {
  result.replaceChildren();
  if (compare) comparison();
  else cost();
  history.replaceState(history.state,"","#recipes="+a.slug+(compare?","+b.slug:"")+"&people="+people);
}
render();
