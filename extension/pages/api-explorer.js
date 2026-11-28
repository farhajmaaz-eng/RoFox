
const EPS=[
 {name:"Game details (universes → games)", build:p=>`https://games.roblox.com/v1/games?universeIds=${p.universeId}`, params:["universeId"]},
 {name:"User by username", build:p=>`https://users.roblox.com/v1/usernames/users`, method:"POST", body:p=>({usernames:[p.username],excludeBannedUsers:false}), params:["username"]},
 {name:"User by ID", build:p=>`https://users.roblox.com/v1/users/${p.userId}`, params:["userId"]},
 {name:"Asset thumbnails", build:p=>`https://thumbnails.roblox.com/v1/assets?assetIds=${p.assetId}&size=420x420&format=Png&isCircular=false`, params:["assetId"]},
 {name:"Game votes", build:p=>`https://games.roblox.com/v1/games/votes?universeIds=${p.universeId}`, params:["universeId"]},
 {name:"Group info", build:p=>`https://groups.roblox.com/v1/groups/${p.groupId}`, params:["groupId"]},
 {name:"Catalog search (Creator Store research)", build:p=>`https://catalog.roblox.com/v1/search/items?category=11&keyword=${encodeURIComponent(p.keyword)}&limit=20`, params:["keyword"]},
];
const $=s=>document.querySelector(s); let last=null;
EPS.forEach((e,i)=>{const o=document.createElement("option");o.value=i;o.textContent=e.name;$("#ep").append(o)});
function params(){ const e=EPS[$("#ep").value]; $("#params").innerHTML=""; e.params.forEach(k=>{const i=document.createElement("input");i.id="p-"+k;i.placeholder=k;$("#params").append(i)}); }
$("#ep").onchange=params; params();
$("#run").onclick=async()=>{ const e=EPS[$("#ep").value]; const p={}; e.params.forEach(k=>p[k]=$("#p-"+k).value.trim());
  const url=e.build(p); $("#url").textContent=url; $("#out").textContent="Loading…";
  try{ const r=await fetch(url,{method:e.method||"GET",headers:{"content-type":"application/json"},body:e.body?JSON.stringify(e.body(p)):undefined}); const j=await r.json(); last={title:e.name,url,summary:JSON.stringify(j).slice(0,500)}; $("#out").textContent=JSON.stringify(j,null,2); }
  catch(err){ $("#out").textContent="Request failed (some Roblox endpoints block cross-origin calls): "+err.message+"\nURL: "+url; } };
$("#save").onclick=async()=>{ if(!last) return alert("Run a request first"); const {loadWorkspaces,saveWorkspaces}=await import("../lib/workspaces.js"); const {list,activeId}=await loadWorkspaces(browser.storage.local); list.find(w=>w.id===activeId).research.push(last); await saveWorkspaces(browser.storage.local,list,activeId); alert("Saved to workspace research"); };
