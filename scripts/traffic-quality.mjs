import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

export function classify(agent) {
  if (/googlebot|google-inspectiontool|googleother/i.test(agent)) return "google";
  if (/meta-webindexer|facebookexternalhit|meta-externalagent/i.test(agent)) return "meta";
  if (/^node$|^curl\/|^wget\/|python-requests|powershell|go-http-client|headlesschrome|playwright/i.test(agent)) return "automation";
  if (/bot\b|spider|crawl|scrapy|indexer|preview|slurp|GPTBot|chatgpt-user|perplexity-user/i.test(agent)) return "otherCrawler";
  return "unclassified";
}

export function summarize(totals,agents) {
  const result={html:0,status403:0,serverErrors:0,google:0,meta:0,automation:0,otherCrawler:0,unclassified:0};
  for (const {count, dimensions:{edgeResponseStatus:status}} of totals) {
    result.html+=count;
    if(status===403) result.status403+=count;
    if(status>=500 && status<600) result.serverErrors+=count;
  }
  for (const {count,dimensions} of agents) result[classify(dimensions.userAgent??"")]+=count;
  result.groupDifference=result.html-result.google-result.meta-result.automation-result.otherCrawler-result.unclassified;
  return result;
}

// A shared browser string cannot identify a person. Keep only grouped counts.
export function concentration(groups,html) {
  const peaks=groups.filter(row=>classify(row.dimensions.userAgent??"")==="unclassified")
    .slice(0,3).map(({count,dimensions:d})=>({
      hourUTC:d.datetimeHour,country:d.clientCountryName,count,
      shareOfDay:html ? Number((count/html).toFixed(4)) : null
    }));
  return peaks;
}

export async function traffic(end) {
  const last=Date.parse(end+"T00:00:00+08:00");
  assert(/^\d{4}-\d{2}-\d{2}$/.test(end) && new Date(last+28800000).toISOString().slice(0,10)===end,"Use YYYY-MM-DD");
  assert(last+86400000<=Date.now(),"Choose a completed Taipei day");
  const command=process.platform==="win32" ? "cmd.exe" : "node_modules/.bin/wrangler";
  const args=process.platform==="win32" ? ["/d","/c","node_modules\\.bin\\wrangler.cmd auth token"] : ["auth","token"];
  const token=process.env.CLOUDFLARE_API_TOKEN || execFileSync(command,args,{encoding:"utf8",stdio:["ignore","pipe","ignore"]}).trim().split(/\r?\n/).at(-1);
  async function api(path,body) {
    const res=await fetch("https://api.cloudflare.com/client/v4/"+path,{
      headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
      method:body?"POST":"GET",body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(30000)
    });
    assert(res.ok,"Cloudflare HTTP "+res.status);
    const data=await res.json();
    if(data.errors?.length) throw Error(data.errors[0].message.replace(/[0-9a-f]{32}/gi,"[zone]"));
    return data;
  }
  const zone=(await api("zones?name=bloss0m.com")).result.find(z=>z.name==="bloss0m.com");
  assert(zone,"No zone access");
  const query=`query($z:String!, $filter:ZoneHttpRequestsAdaptiveGroupsFilter_InputObject!){
    viewer{zones(filter:{zoneTag:$z}){
      totals:httpRequestsAdaptiveGroups(limit:100,filter:$filter){count dimensions{edgeResponseStatus}}
      agents:httpRequestsAdaptiveGroups(limit:1000,filter:$filter,orderBy:[count_DESC]){count dimensions{userAgent edgeResponseStatus}}
      peaks:httpRequestsAdaptiveGroups(limit:100,filter:$filter,orderBy:[count_DESC]){count dimensions{datetimeHour clientCountryName userAgent}}
    }}
  }`;
  const days=[];
  for(let offset=6;offset>=0;offset--) {
    const start=last-offset*86400000;
    const filter={datetime_geq:new Date(start).toISOString().slice(0,19)+"Z",
      datetime_lt:new Date(start+86400000).toISOString().slice(0,19)+"Z",requestSource:"eyeball",
      clientRequestHTTPHost:"recipe.bloss0m.com",edgeResponseContentTypeName:"html"};
    const response=await api("graphql",{query,variables:{z:zone.id,filter}});
    const {totals,agents,peaks}=response.data.viewer.zones[0];
    assert(totals.length<100,"Status groups truncated");
    const stats=summarize(totals,agents);
    days.push({date:new Date(start+28800000).toISOString().slice(0,10),agentLimit:agents.length===1000,
      ...stats,google403:agents.filter(({dimensions:d}) =>
        d.edgeResponseStatus===403 && classify(d.userAgent??"")==="google"
      ).reduce((sum,row)=>sum+row.count,0),unclassifiedPeaks:concentration(peaks,stats.html)});
  }
  const total=Object.fromEntries(Object.keys(summarize([],[])).map(k=>[k,days.reduce((s,d)=>s+d[k],0)]));
  return {host:"recipe.bloss0m.com",timezone:"Asia/Taipei",unit:"estimated HTML requests by declared user agent",days,total};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try {console.log(JSON.stringify(await traffic(process.argv[2]),null,2));}
  catch(e) {console.error(e.message);process.exitCode=1;}
}
