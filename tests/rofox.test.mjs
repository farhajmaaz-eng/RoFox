import test from "node:test"; import assert from "node:assert";
import {parseRobloxUrl} from "../extension/lib/roblox-url.js";
import {extractAssetIds} from "../extension/lib/assets.js";
import {formatLuau, analyzeLuau, highlightLuau, searchLuauDocs} from "../extension/lib/luau.js";
import {PROVIDERS, chat} from "../extension/lib/ai-providers.js";
import {emptyWorkspace, workspaceContext} from "../extension/lib/workspaces.js";

test("roblox urls", ()=>{
  assert.equal(parseRobloxUrl("https://www.roblox.com/games/12345/Foo").id,"12345");
  assert.equal(parseRobloxUrl("https://devforum.roblox.com/t/some-topic/98765").kind,"devforum-topic");
  assert.equal(parseRobloxUrl("https://example.com/games/1"), null);
  assert.equal(parseRobloxUrl("https://create.roblox.com/dashboard").kind,"creator-dashboard");
});
test("asset extraction dedupes", ()=>{
  const ids=extractAssetIds('rbxassetid://12345678 and https://www.roblox.com/catalog/12345678/x and assetid=87654321');
  assert.deepEqual(ids.map(x=>x.id),["12345678","87654321"]);
});
test("luau formatter nests and dedents", ()=>{
  const out=formatLuau("if a then\nprint(1)\nend\nfor i=1,2 do\nprint(i)\nend","  ");
  assert.equal(out,"if a then\n  print(1)\nend\nfor i=1,2 do\n  print(i)\nend");
});
test("luau analyze flags wait()", ()=>{ assert.ok(analyzeLuau("wait(1)").issues.length>=1); });
test("luau highlight escapes html", ()=>{ assert.ok(highlightLuau('local a = "<x>"').includes("&lt;x&gt;")); assert.ok(highlightLuau("local").includes("tok-keyword")); });
test("docs search", ()=>{ assert.ok(searchLuauDocs("task").length>=1); });
test("ai providers are modular + openai-compatible call works with stub fetch", async ()=>{
  assert.ok(PROVIDERS.openrouter && PROVIDERS.anthropic && PROVIDERS.gemini && PROVIDERS.custom);
  const fake=async(url,opts)=>{ assert.ok(opts.headers.authorization==="Bearer k"); return {ok:true, json:async()=>({choices:[{message:{content:"hi"}}]})}; };
  assert.equal(await chat({provider:"openrouter",apiKey:"k",messages:[{role:"user",content:"x"}]},fake),"hi");
});
test("workspace context includes repo+research", ()=>{
  const ws=emptyWorkspace("Obby"); ws.githubRepo="me/obby"; ws.research=[{title:"T",url:"https://x"}];
  assert.ok(workspaceContext(ws).includes("me/obby"));
});
