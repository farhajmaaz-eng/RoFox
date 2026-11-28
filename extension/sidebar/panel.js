
import {loadWorkspaces, saveWorkspaces, emptyWorkspace} from "../lib/workspaces.js";
const $=s=>document.querySelector(s);
async function renderTabs(){
  const tabs=await browser.tabs.query({currentWindow:true});
  $("#tabs").innerHTML=""; for(const t of tabs){ const d=document.createElement("div"); d.className="tab"+(t.active?" active":"");
    d.innerHTML=""; if(t.favIconUrl){const i=document.createElement("img");i.src=t.favIconUrl;d.append(i)}
    const s=document.createElement("span"); s.textContent=t.title||t.url; d.append(s);
    const x=document.createElement("button"); x.textContent="×"; x.onclick=e=>{e.stopPropagation();browser.tabs.remove(t.id)}; d.append(x);
    d.onclick=()=>browser.tabs.update(t.id,{active:true}); $("#tabs").append(d); }
}
async function renderWs(){ const {list,activeId}=await loadWorkspaces(browser.storage.local);
  $("#ws").innerHTML=""; for(const ws of list){const o=document.createElement("option");o.value=ws.id;o.textContent=ws.name;o.selected=ws.id===activeId;$("#ws").append(o)} }
$("#ws").onchange=async e=>{ const {list}=await loadWorkspaces(browser.storage.local); await saveWorkspaces(browser.storage.local,list,e.target.value); };
$("#ws-new").onclick=async()=>{ const name=prompt("Workspace name (your game):"); if(!name)return; const {list}=await loadWorkspaces(browser.storage.local); const ws=emptyWorkspace(name); list.push(ws); await saveWorkspaces(browser.storage.local,list,ws.id); renderWs(); };
$("#ws-open").onclick=async()=>{ const {list,activeId}=await loadWorkspaces(browser.storage.local); const ws=list.find(w=>w.id===activeId); for(const u of ws?.pinnedTabs||[]) browser.tabs.create({url:u}); if(!ws?.pinnedTabs?.length) alert("No pinned tabs yet — pin tabs from RoFox Home."); };
document.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>browser.tabs.create({url:browser.runtime.getURL("pages/"+b.dataset.page)}));
browser.tabs.onUpdated.addListener(renderTabs); browser.tabs.onRemoved.addListener(renderTabs); browser.tabs.onActivated.addListener(renderTabs);
renderTabs(); renderWs();
