import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";

// Accept aggregated events only. GA4 exports can have metadata above the header.
export function searchUsage(csv) {
  const lines=csv.replace(/^\uFEFF/,"").split(/\r?\n/).filter(line=>line.trim()&&!line.startsWith("#"));
  const split=line=>line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(x=>x.trim().replace(/^"|"$/g,""));
  const header=split(lines.shift()||"");
  const name=header.findIndex(x=>/^(事件名稱|Event name|event_name)$/i.test(x));
  const count=header.findIndex(x=>/^(事件計數|事件次數|Event count|event_count)$/i.test(x));
  assert(name>=0 && count>=0,"匯出資料必須有事件名稱與事件計數");
  const groups=["search_surface","food_topic"].map(k=>header.indexOf(k));
  const totals=new Map();
  for(const line of lines) {
    const cells=split(line);
    const event=cells[name];
    if(!/^kitchen_search(_open|_empty)?$/.test(event)) continue;
    const value=cells[count];
    assert(/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(value),"無法辨識事件計數");
    const key=groups.map(i=>i<0?"all":/^[a-z_]{1,24}$/.test(cells[i]||"")?cells[i]:"unknown").join("/");
    const row=totals.get(key)??{kitchen_search:0,kitchen_search_empty:0,kitchen_search_open:0};
    row[event]+=Number(value.replaceAll(",",""));
    totals.set(key,row);
  }
  assert(totals.size,"沒有搜尋事件，請檢查日期和匯出範圍");
  return Array.from(totals,([group,{kitchen_search:searches,kitchen_search_empty:empty,kitchen_search_open:opened}])=>{
    const valid=searches>0 && empty+opened<=searches;
    const rate=(a,b)=>valid&&b?Math.round(a/b*1000)/10+"%":null;
    return {group,searches,empty,opened,emptyRate:rate(empty,searches),openRateWhenMatched:rate(opened,searches-empty),
      check:valid?"":"請核對日期、篩選和資料完整性"};
  }).sort((a,b)=>b.empty-a.empty);
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  assert(process.argv[2],"請指定站內搜尋事件 CSV 檔案");
  console.table(searchUsage(readFileSync(process.argv[2],"utf8")));
}
