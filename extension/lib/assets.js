
// Asset ID extraction from text / HTML / Luau.
const PATTERNS=[
 /rbxassetid:\/\/(\d{5,})/g,
 /(?:assetid|assetId|AssetId)[\s=:"]+(\d{5,})/g,
 /roblox\.com\/(?:catalog|library)\/(\d{5,})/g,
 /[?&]id=(\d{5,})/g,
];
export function extractAssetIds(text){
  const out=new Map();
  for(const re of PATTERNS){ re.lastIndex=0; let m; while((m=re.exec(text))){ if(!out.has(m[1])) out.set(m[1],{id:m[1], context:text.slice(Math.max(0,m.index-24), m.index+m[0].length+24).trim()}); } }
  return [...out.values()];
}
// Public, permitted endpoints only. Thumbnails + assetdelivery metadata.
export async function fetchAssetMeta(id, fetchFn=fetch){
  const thumb=await fetchFn(`https://thumbnails.roblox.com/v1/assets?assetIds=${id}&size=420x420&format=Png&isCircular=false`).then(r=>r.json()).catch(()=>null);
  const t=thumb?.data?.[0]||{};
  return {id, imageUrl:t.imageUrl||null, state:t.state||"unknown",
    deliveryUrl:`https://assetdelivery.roblox.com/v1/asset/?id=${id}`,
    catalogUrl:`https://www.roblox.com/catalog/${id}`};
}
