
import {PROVIDERS} from "../lib/ai-providers.js"; const $=s=>document.querySelector(s);
(async()=>{ const {rofoxAiKeys={},rofoxAiCustom={}}=await browser.storage.local.get(["rofoxAiKeys","rofoxAiCustom"]);
  for(const k of Object.keys(PROVIDERS)){ const row=document.createElement("div"); row.className="row"; const l=document.createElement("label"); l.textContent=PROVIDERS[k].label; l.style.width="180px";
    const i=document.createElement("input"); i.type="password"; i.id="k-"+k; i.value=rofoxAiKeys[k]||""; i.placeholder="API key"; row.append(l,i); $("#keys").append(row); }
  $("#custom-base").value=rofoxAiCustom.base||"";
  $("#save").onclick=async()=>{ const keys={}; for(const k of Object.keys(PROVIDERS)) keys[k]=$("#k-"+k).value.trim();
    await browser.storage.local.set({rofoxAiKeys:keys, rofoxAiCustom:{base:$("#custom-base").value.trim()}}); $("#msg").textContent="Saved. Prefer the native host (Windows Credential Manager) for production use."; };
})();
