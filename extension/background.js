
import {parseRobloxUrl, CREATOR_SHORTCUTS} from "./lib/roblox-url.js";
import {extractAssetIds} from "./lib/assets.js";
// Session restore is Firefox-native (sessionstore); RoFox adds workspace tab restore:
browser.runtime.onInstalled.addListener(async ()=>{
  const {rofoxWorkspaces}=await browser.storage.local.get("rofoxWorkspaces");
  if(!rofoxWorkspaces){ const {emptyWorkspace}=await import("./lib/workspaces.js"); await browser.storage.local.set({rofoxWorkspaces:[emptyWorkspace("My First Game")]}); }
});
browser.menus.create({id:"rofox-assets", title:"Extract Roblox asset IDs", contexts:["selection","page"]});
browser.menus.create({id:"rofox-summarize", title:"Summarize with RoFox AI", contexts:["page"]});
browser.menus.create({id:"rofox-send-studio", title:"Send to Roblox Studio (RoFox)", contexts:["selection"]});
browser.menus.onClicked.addListener(async (info,tab)=>{
  if(info.menuItemId==="rofox-assets"){
    const text=info.selectionText||tab.url; const ids=extractAssetIds(text+" "+tab.url);
    await browser.storage.local.set({rofoxLastAssets:ids});
    browser.tabs.create({url:browser.runtime.getURL("pages/assets.html")});
  }
  if(info.menuItemId==="rofox-summarize"){ await browser.storage.local.set({rofoxPendingAi:{action:"summarize",tabId:tab.id}}); browser.sidebarAction.open(); }
  if(info.menuItemId==="rofox-send-studio"){
    // via native host -> localhost bridge -> Studio plugin (token-authenticated)
    try{ const r=await browser.runtime.sendNativeMessage("dev.rofox.bridge",{type:"studio.notify",payload:{text:info.selectionText||"",url:tab.url}}); console.log("bridge",r); }
    catch(e){ browser.notifications.create({type:"basic",title:"RoFox Studio bridge offline",message:"Start RoFox and enable the Studio plugin. "+e.message,iconUrl:"icons/icon.svg"}); }
  }
});
// Roblox URL recognition: badge DevForum / Creator / game pages
browser.tabs.onUpdated.addListener((id,change,tab)=>{
  if(change.status!=="complete"||!tab.url) return; const p=parseRobloxUrl(tab.url); if(!p) return;
  browser.browserAction.setBadgeText({tabId:id,text:p.kind==="devforum-topic"?"DF":p.kind==="game"?"▶":"R"});
  browser.browserAction.setBadgeBackgroundColor({tabId:id,color:"#1c2f42"});
});
// Tab groups: RoFox groups are named tab-id sets persisted per workspace (Firefox has no group API pre-138 containers style)
export async function setTabGroup(name, tabIds){ const {rofoxTabGroups={}}=await browser.storage.local.get("rofoxTabGroups"); rofoxTabGroups[name]=tabIds; await browser.storage.local.set({rofoxTabGroups}); }
browser.commands.onCommand.addListener(async c=>{ if(c==="toggle-sidebar") browser.sidebarAction.open();
  if(c==="new-workspace-tab"){ const t=await browser.tabs.query({active:true,currentWindow:true}); browser.tabs.create({}); } });
