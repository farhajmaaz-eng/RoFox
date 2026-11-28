
import {formatLuau,analyzeLuau,highlightLuau,searchLuauDocs} from "../lib/luau.js";
const $=s=>document.querySelector(s); const code=()=>$("#code").value;
function hl(){ $("#hl").innerHTML=highlightLuau(code()); } $("#code").oninput=hl; hl();
$("#fmt").onclick=()=>{ $("#code").value=formatLuau(code(),"  "); hl(); };
$("#analyze").onclick=()=>{ const a=analyzeLuau(code()); $("#out").textContent=`${a.stats.lines} lines · ${a.stats.functions} functions · ${a.stats.locals} locals\n`+(a.issues.map(i=>`L${i.line} [${i.level}] ${i.msg}`).join("\n")||"No issues found."); };
$("#docsearch").onclick=()=>{ const r=searchLuauDocs($("#docq").value); $("#docs").innerHTML=""; r.forEach(d=>{const div=document.createElement("div");div.className="card";div.innerHTML="";const a=document.createElement("a");a.href=d.url;a.textContent=d.term;div.append(a,document.createTextNode(" — "+d.desc));$("#docs").append(div)}); if(!r.length)$("#docs").textContent="No offline match — try the full reference at create.roblox.com/docs/reference/engine"; };
$("#ai").onclick=async()=>{ await browser.storage.local.set({rofoxPendingAi:{action:"analyzeLuau",code:code()}}); location.href="ai.html"; };
