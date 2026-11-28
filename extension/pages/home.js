
import {CREATOR_SHORTCUTS} from "../lib/roblox-url.js"; import {loadWorkspaces,saveWorkspaces} from "../lib/workspaces.js";
const $=s=>document.querySelector(s);
for(const s of CREATOR_SHORTCUTS){const a=document.createElement("a");a.href=s.url;a.textContent=s.label;a.className="card";$("#shortcuts").append(a)}
async function pins(){ const {list,activeId}=await loadWorkspaces(browser.storage.local); const ws=list.find(w=>w.id===activeId);
  $("#pins").innerHTML=""; (ws?.pinnedTabs||[]).forEach(u=>{const li=document.createElement("li");const a=document.createElement("a");a.href=u;a.textContent=u;li.append(a);$("#pins").append(li)}); }
$("#pin-add").onclick=async()=>{ const u=$("#pin-url").value.trim(); if(!u)return; const {list,activeId}=await loadWorkspaces(browser.storage.local); list.find(w=>w.id===activeId).pinnedTabs.push(u); await saveWorkspaces(browser.storage.local,list,activeId); pins(); };
browser.history.search({text:"",maxResults:15}).then(h=>{ for(const x of h){const li=document.createElement("li");const a=document.createElement("a");a.href=x.url;a.textContent=x.title||x.url;li.append(a);$("#hist").append(li)} });
pins();
