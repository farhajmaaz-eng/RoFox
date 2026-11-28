
// Roblox URL recognition — pure, tested.
export function parseRobloxUrl(raw){
  let u; try{u=new URL(raw)}catch{return null}
  const h=u.hostname.toLowerCase();
  if(!/(^|\.)roblox\.com$/.test(h) && h!=="devforum.roblox.com" && h!=="create.roblox.com" && h!=="apis.roblox.com") return null;
  const m=(re)=>{const x=u.pathname.match(re);return x?x[1]:null};
  if(h==="devforum.roblox.com") return {kind:"devforum-topic", id:m(/^\/t\/[^/]+\/(\d+)/)||m(/^\/t\/(\d+)/), url:u.href};
  if(h==="create.roblox.com") return {kind:"creator-dashboard", section:u.pathname.split("/").filter(Boolean)[0]||"home", url:u.href};
  const game=m(/^\/games\/(\d+)/); if(game) return {kind:"game", id:game, url:u.href};
  const user=m(/^\/users\/(\d+)/); if(user) return {kind:"user", id:user, url:u.href};
  const catalog=m(/^\/catalog\/(\d+)/); if(catalog) return {kind:"catalog-asset", id:catalog, url:u.href};
  const lib=m(/^\/library\/(\d+)/); if(lib) return {kind:"library-asset", id:lib, url:u.href};
  const group=m(/^\/groups\/(\d+)/); if(group) return {kind:"group", id:group, url:u.href};
  const asset=u.searchParams.get("id"); if(asset && /^\d+$/.test(asset)) return {kind:"asset", id:asset, url:u.href};
  return {kind:"roblox", url:u.href};
}
export const CREATOR_SHORTCUTS=[
 {label:"Creator Dashboard",url:"https://create.roblox.com/dashboard"},
 {label:"Creator Store",url:"https://create.roblox.com/store"},
 {label:"Creator Documentation",url:"https://create.roblox.com/docs"},
 {label:"DevForum",url:"https://devforum.roblox.com"},
 {label:"API Reference",url:"https://create.roblox.com/docs/reference/engine"},
 {label:"Open Cloud APIs",url:"https://create.roblox.com/docs/cloud/open-cloud"},
];
