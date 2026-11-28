
// Modular AI providers. Keys never live in this file; caller passes the key
// retrieved from the native Credential Manager host (fallback: extension storage, user warned).
export const PROVIDERS={
  openai:{label:"OpenAI", base:"https://api.openai.com/v1", model:"gpt-4o-mini"},
  anthropic:{label:"Anthropic", base:"https://api.anthropic.com/v1", model:"claude-sonnet-4-5"},
  gemini:{label:"Google Gemini", base:"https://generativelanguage.googleapis.com/v1beta", model:"gemini-2.0-flash"},
  openrouter:{label:"OpenRouter", base:"https://openrouter.ai/api/v1", model:"deepseek/deepseek-chat"},
  custom:{label:"Custom (OpenAI-compatible)", base:"", model:""},
};
export async function chat({provider,apiKey,model,base,messages}, fetchFn=fetch){
  const cfg=PROVIDERS[provider]; if(!cfg) throw new Error("Unknown provider: "+provider);
  const b=(base||cfg.base).replace(/\/$/,""); const m=model||cfg.model;
  if(provider==="anthropic"){
    const sys=messages.filter(x=>x.role==="system").map(x=>x.content).join("\n");
    const r=await fetchFn(b+"/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:m,max_tokens:2048,system:sys||undefined,messages:messages.filter(x=>x.role!=="system")})});
    if(!r.ok) throw new Error("Anthropic "+r.status+": "+await r.text()); const j=await r.json(); return j.content.map(c=>c.text||"").join("");
  }
  if(provider==="gemini"){
    const r=await fetchFn(`${b}/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({contents:messages.map(x=>({role:x.role==="assistant"?"model":"user",parts:[{text:x.content}]}))})});
    if(!r.ok) throw new Error("Gemini "+r.status+": "+await r.text()); const j=await r.json(); return j.candidates?.[0]?.content?.parts?.map(p=>p.text).join("")||"";
  }
  // OpenAI-compatible: openai, openrouter, custom
  const r=await fetchFn(b+"/chat/completions",{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+apiKey},body:JSON.stringify({model:m,messages})});
  if(!r.ok) throw new Error(cfg.label+" "+r.status+": "+await r.text()); const j=await r.json(); return j.choices?.[0]?.message?.content||"";
}
export const PROMPTS={
  summarize:(text,ctx)=>[{role:"system",content:"Summarize for a Roblox developer. Project context: "+(ctx||"none")},{role:"user",content:text.slice(0,24000)}],
  explainDoc:(text,ctx)=>[{role:"system",content:"Explain this Roblox/Luau documentation with a minimal Luau example. Context: "+(ctx||"none")},{role:"user",content:text.slice(0,24000)}],
  analyzeLuau:(code)=>[{role:"system",content:"Review Luau code: bugs, performance, modern APIs (task.*, Luau types). Be specific, line-referenced."},{role:"user",content:"```lua\n"+code+"\n```"}],
  ask:(q,ctx,research)=>[{role:"system",content:"You are RoFox AI for Roblox development. Project context:\n"+(ctx||"")+"\nSaved research:\n"+(research||"")},{role:"user",content:q}],
};
