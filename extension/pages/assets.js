
import {extractAssetIds, fetchAssetMeta} from "../lib/assets.js"; const $=s=>document.querySelector(s);
async function run(text){ const ids=extractAssetIds(text); $("#out").innerHTML=ids.length?"":"No asset IDs found.";
  for(const {id,context} of ids){ const card=document.createElement("div"); card.className="card"; card.textContent="Loading "+id+"…"; $("#out").append(card);
    const m=await fetchAssetMeta(id).catch(()=>({id})); card.innerHTML=""; const b=document.createElement("b"); b.textContent=id; card.append(b,document.createElement("br"));
    if(m.imageUrl){const img=document.createElement("img");img.src=m.imageUrl;img.width=120;card.append(img,document.createElement("br"))}
    const a=document.createElement("a");a.href=m.catalogUrl||("#");a.textContent="Open in Catalog"; card.append(a,document.createTextNode(" · state: "+(m.state||"?"))); } }
$("#go").onclick=()=>run($("#src").value);
browser.storage.local.get("rofoxLastAssets").then(({rofoxLastAssets})=>{ if(rofoxLastAssets?.length){ $("#src").value=rofoxLastAssets.map(x=>x.id).join("\n"); run($("#src").value);} });
