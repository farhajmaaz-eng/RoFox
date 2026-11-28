
// DevForum + Roblox page enhancements (content script)
(function(){
  const ids=[...document.documentElement.innerHTML.matchAll(/rbxassetid:\/\/(\d{5,})/g)].map(m=>m[1]);
  if(location.hostname==="devforum.roblox.com"){
    const bar=document.createElement("div"); bar.style.cssText="position:fixed;bottom:12px;right:12px;background:#111417;color:#e8edf2;border:1px solid #23282e;border-radius:8px;padding:10px;z-index:9999;font:13px system-ui";
    bar.textContent="🦊 RoFox: this topic is in your browser history & searchable. Asset IDs on page: "+(ids.length?ids.join(", "):"none");
    document.body.append(bar); setTimeout(()=>bar.remove(),8000);
  }
  if(ids.length) console.info("[RoFox] asset IDs on page:", ids);
})();
