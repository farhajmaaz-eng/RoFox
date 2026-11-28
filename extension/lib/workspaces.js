
// Workspace model — pure logic + storage adapter (browser.storage.local in extension).
export function emptyWorkspace(name){ return {id:Date.now().toString(36)+Math.random().toString(36).slice(2,7), name, pinnedTabs:[], bookmarks:[], docs:[], notes:"", githubRepo:"", research:[], createdAt:Date.now()}; }
export function workspaceContext(ws){ if(!ws) return ""; return [`Project: ${ws.name}`, ws.githubRepo?`GitHub: ${ws.githubRepo}`:"", ws.notes?`Notes: ${ws.notes}`:"", ws.research?.length?`Research:\n`+ws.research.map(r=>`- ${r.title}: ${r.summary||r.url}`).join("\n"):""].filter(Boolean).join("\n"); }
export async function loadWorkspaces(storage){
  const {rofoxWorkspaces, rofoxActiveWorkspace} = await storage.get(["rofoxWorkspaces","rofoxActiveWorkspace"]);
  let list = rofoxWorkspaces?.length ? rofoxWorkspaces : [emptyWorkspace("My First Game")];
  return {list, activeId: rofoxActiveWorkspace || list[0].id};
}
export async function saveWorkspaces(storage, list, activeId){ await storage.set({rofoxWorkspaces:list, rofoxActiveWorkspace:activeId}); }
