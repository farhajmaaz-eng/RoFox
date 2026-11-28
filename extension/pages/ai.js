
import {PROVIDERS, chat, PROMPTS} from "../lib/ai-providers.js"; import {loadWorkspaces, workspaceContext} from "../lib/workspaces.js";
const $=s=>document.querySelector(s);
Object.entries(PROVIDERS).forEach(([k,v])=>{const o=document.createElement("option");o.value=k;o.textContent=v.label;$("#provider").append(o)});
async function getKey(provider){
  try{ const r=await browser.runtime.sendNativeMessage("dev.rofox.bridge",{type:"credential.get",provider}); if(r?.value) return r.value; }catch{}
  const {rofoxAiKeys={}}=await browser.storage.local.get("rofoxAiKeys"); return rofoxAiKeys[provider]||"";
}
async function run(messages){ const provider=$("#provider").value; const apiKey=await getKey(provider);
  if(!apiKey){ $("#out").textContent="No API key for "+provider+". Add one in RoFox Options, or install the native host (Credential Manager)."; return; }
  const {rofoxAiCustom={}}=await browser.storage.local.get("rofoxAiCustom");
  $("#out").textContent="Thinking…"; try{ $("#out").textContent=await chat({provider,apiKey,model:$("#model").value||undefined,base:rofoxAiCustom.base,messages}); }catch(e){ $("#out").textContent="Error: "+e.message; } }
$("#ask").onclick=async()=>{ const {list,activeId}=await loadWorkspaces(browser.storage.local); const ws=list.find(w=>w.id===activeId);
  run(PROMPTS.ask($("#input").value, workspaceContext(ws), ws?.research?.map(r=>r.title).join("\n"))); };
$("#summarize").onclick=async()=>{ const [tab]=await browser.tabs.query({active:true,currentWindow:true});
  const [{result}]=await browser.tabs.executeScript(tab.id,{code:"document.body.innerText.slice(0,24000)"}).then(r=>r).catch(()=>[{result:""}]);
  const text=result||$("#input").value; const {list,activeId}=await loadWorkspaces(browser.storage.local);
  run(PROMPTS.summarize(text, workspaceContext(list.find(w=>w.id===activeId)))); };
$("#send-agent").onclick=async()=>{ const {list,activeId}=await loadWorkspaces(browser.storage.local); const ws=list.find(w=>w.id===activeId);
  const brief=`# Brief for coding agent\nProject: ${ws?.name}\nGitHub: ${ws?.githubRepo||""}\nNotes: ${ws?.notes||""}\n\nQuestion/task:\n${$("#input").value}\n\nAI answer so far:\n${$("#out").textContent}`;
  await navigator.clipboard.writeText(brief); $("#out").textContent="Copied brief to clipboard — paste it into your coding agent (Forge, VanDev, Codex, etc.).\n\n"+brief; };
browser.storage.local.get("rofoxPendingAi").then(async ({rofoxPendingAi})=>{ if(rofoxPendingAi?.action==="analyzeLuau"){ $("#input").value=rofoxPendingAi.code; const {chat:ch,PROMPTS:P}=await import("../lib/ai-providers.js"); run(P.analyzeLuau(rofoxPendingAi.code)); } });
