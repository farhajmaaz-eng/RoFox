
import {loadWorkspaces,saveWorkspaces} from "../lib/workspaces.js"; const $=s=>document.querySelector(s);
async function load(){ const {list,activeId}=await loadWorkspaces(browser.storage.local); const ws=list.find(w=>w.id===activeId);
  $("#repo").value=ws.githubRepo||""; $("#notes").value=ws.notes||""; $("#res").innerHTML="";
  (ws.research||[]).forEach(r=>{const d=document.createElement("div");d.className="card";const a=document.createElement("a");a.href=r.url;a.textContent=r.title;d.append(a,document.createTextNode(" — "+(r.summary||"")));$("#res").append(d)}); return {list,activeId}; }
$("#save").onclick=async()=>{ const {list,activeId}=await load(); const ws=list.find(w=>w.id===activeId); ws.githubRepo=$("#repo").value.trim(); ws.notes=$("#notes").value; await saveWorkspaces(browser.storage.local,list,activeId); alert("Saved"); };
$("#gh").onclick=()=>{ const r=$("#repo").value.trim(); if(r) browser.tabs.create({url:"https://github.com/"+r}); };
$("#radd").onclick=async()=>{ const {list,activeId}=await load(); list.find(w=>w.id===activeId).research.push({title:$("#rt").value,url:$("#ru").value}); await saveWorkspaces(browser.storage.local,list,activeId); load(); };
load();
