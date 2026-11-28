
// Luau tokenizer, formatter, analyzer — real, dependency-free.
const KEYWORDS=new Set("and break do else elseif end false for function goto if in local nil not or repeat return then true until while continue export type typeof".split(" "));
export function tokenizeLuau(src){
  const tokens=[]; let i=0;
  while(i<src.length){
    const c=src[i];
    if(/\s/.test(c)){let j=i;while(j<src.length&&/\s/.test(src[j]))j++;tokens.push({type:"ws",value:src.slice(i,j)});i=j;continue}
    if(src.startsWith("--",i)){ // comment (incl. --[[ ]])
      if(src.startsWith("--[[",i)){const e=src.indexOf("]]",i+4);const end=e<0?src.length:e+2;tokens.push({type:"comment",value:src.slice(i,end)});i=end}
      else{const e=src.indexOf("\n",i);const end=e<0?src.length:e;tokens.push({type:"comment",value:src.slice(i,end)});i=end} continue}
    if(c==='"'||c==="'"){let j=i+1;while(j<src.length&&src[j]!==c){if(src[j]==="\\")j++;j++}tokens.push({type:"string",value:src.slice(i,j+1)});i=j+1;continue}
    if(/[\d]/.test(c)){let j=i;while(j<src.length&&/[\d.xXa-fA-F_]/.test(src[j]))j++;tokens.push({type:"number",value:src.slice(i,j)});i=j;continue}
    if(/[A-Za-z_]/.test(c)){let j=i;while(j<src.length&&/[A-Za-z0-9_]/.test(src[j]))j++;const v=src.slice(i,j);tokens.push({type:KEYWORDS.has(v)?"keyword":"ident",value:v});i=j;continue}
    tokens.push({type:"punct",value:c}); i++;
  } return tokens;
}
export function highlightLuau(src){
  const esc=s=>s.replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
  return tokenizeLuau(src).map(t=>t.type==="ws"?esc(t.value):`<span class="tok-${t.type}">${esc(t.value)}</span>`).join("");
}
const OPEN=new Set(["function","then","do","repeat","{","("]);
const CLOSE=new Set(["end","until","}",")"]);
export function formatLuau(src, indentUnit="\t"){
  let depth=0; const out=[];
  for(const raw of src.split("\n")){
    const line=raw.trim(); if(!line){out.push("");continue}
    const toks=tokenizeLuau(line).filter(t=>t.type!=="ws"&&t.type!=="comment").map(t=>t.value);
    const first=toks[0];
    const isElse = first==="else"||first==="elseif";
    const leadingCloser = CLOSE.has(first)||isElse;
    const printDepth=Math.max(0, depth-(leadingCloser?1:0));
    out.push(indentUnit.repeat(printDepth)+line);
    depth=printDepth;
    toks.forEach((t,idx)=>{
      if(idx===0 && leadingCloser) return;
      if(OPEN.has(t)) depth++;
      else if(CLOSE.has(t)) depth=Math.max(0,depth-1);
    });
    if(first==="else") depth++; // else re-opens the block body
    depth=Math.max(0,depth);
  }
  return out.join("\n");
}
export function analyzeLuau(src){
  const issues=[]; const lines=src.split("\n");
  lines.forEach((l,i)=>{ const n=i+1;
    if(/\bwait\s*\(/.test(l)) issues.push({line:n,level:"warn",msg:"Use task.wait() instead of legacy wait()"});
    if(/game:GetService\("([^"]+)"\)/.test(l)&&!/local/.test(l)) issues.push({line:n,level:"info",msg:"Cache GetService result in a local"});
    if(/\bprint\s*\(/.test(l)) issues.push({line:n,level:"info",msg:"print() left in code — remove or gate behind a debug flag before publishing"});
    if(/Instance\.new\("Part"\)/.test(l)&&!/Parent/.test(l)) issues.push({line:n,level:"info",msg:"Instance created without Parent on the same line — check it gets parented"});
  });
  const funcs=(src.match(/\bfunction\b/g)||[]).length;
  return {issues, stats:{lines:lines.length, functions:funcs, locals:(src.match(/\blocal\b/g)||[]).length}};
}
export const LUAU_DOCS=[
 {term:"task.wait",url:"https://create.roblox.com/docs/reference/engine/libraries/task#wait",desc:"Yields the current thread for a duration."},
 {term:"Instance.new",url:"https://create.roblox.com/docs/reference/engine/classes/Instance#new",desc:"Creates a new Instance of a class."},
 {term:"RemoteEvent",url:"https://create.roblox.com/docs/reference/engine/classes/RemoteEvent",desc:"Client↔server event communication."},
 {term:"DataStoreService",url:"https://create.roblox.com/docs/reference/engine/classes/DataStoreService",desc:"Persistent data storage for experiences."},
 {term:"TweenService",url:"https://create.roblox.com/docs/reference/engine/classes/TweenService",desc:"Smooth property interpolation."},
 {term:"Players",url:"https://create.roblox.com/docs/reference/engine/classes/Players",desc:"Service managing players in the experience."},
];
export function searchLuauDocs(q){ q=q.toLowerCase(); return LUAU_DOCS.filter(d=>d.term.toLowerCase().includes(q)||d.desc.toLowerCase().includes(q)); }
