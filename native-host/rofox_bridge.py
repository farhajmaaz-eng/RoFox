
#!/usr/bin/env python3
"""RoFox native messaging host (Windows).
- credential.get/set: Windows Credential Manager via ctypes (advapi32 CredReadW/CredWriteW).
  On non-Windows (dev/tests) falls back to an env var so the protocol can be tested.
- studio.*: authenticated localhost bridge to the Studio plugin.
  Bridge: HTTP on 127.0.0.1:34872, header X-RoFox-Token must match ~/.rofox/bridge-token
  (generated on first run, 32 random bytes hex). Plugin and host share it; nothing else can post.
Native messaging framing: 4-byte LE length + JSON, per Mozilla spec.
"""
import sys, os, json, struct, threading, secrets
from http.server import BaseHTTPRequestHandler, HTTPServer
PORT=34872; TOKEN_FILE=os.path.expanduser("~/.rofox/bridge-token")
QUEUE=[]  # messages for Studio (plugin polls), and inbox from Studio
def token():
    os.makedirs(os.path.dirname(TOKEN_FILE), exist_ok=True)
    if os.path.exists(TOKEN_FILE): return open(TOKEN_FILE).read().strip()
    t=secrets.token_hex(32); open(TOKEN_FILE,"w").write(t); return t
TOK=token()
# ---- Credential Manager (Windows only) ----
def cred_get(target):
    if sys.platform!="win32":
        return os.environ.get("ROFOX_KEY_"+target.upper())
    import ctypes
    from ctypes import wintypes
    class CRED(ctypes.Structure):
        _fields_=[("Flags",wintypes.DWORD),("Type",wintypes.DWORD),("TargetName",wintypes.LPWSTR),("Comment",wintypes.LPWSTR),("LastWritten",wintypes.FILETIME),("CredentialBlobSize",wintypes.DWORD),("CredentialBlob",ctypes.POINTER(ctypes.c_ubyte)),("Persist",wintypes.DWORD),("AttributeCount",wintypes.DWORD),("Attributes",ctypes.c_void_p),("TargetAlias",wintypes.LPWSTR),("UserName",wintypes.LPWSTR)]
    p=ctypes.POINTER(CRED)()
    if not ctypes.windll.advapi32.CredReadW("RoFox/"+target,1,0,ctypes.byref(p)): return None
    blob=ctypes.string_at(p.contents.CredentialBlob, p.contents.CredentialBlobSize)
    ctypes.windll.advapi32.CredFree(p); return blob.decode("utf-16-le")
def cred_set(target, value):
    if sys.platform!="win32": raise RuntimeError("Credential Manager is Windows-only")
    import ctypes
    from ctypes import wintypes
    class CRED(ctypes.Structure):
        _fields_=[("Flags",wintypes.DWORD),("Type",wintypes.DWORD),("TargetName",wintypes.LPWSTR),("Comment",wintypes.LPWSTR),("LastWritten",wintypes.FILETIME),("CredentialBlobSize",wintypes.DWORD),("CredentialBlob",ctypes.POINTER(ctypes.c_ubyte)),("Persist",wintypes.DWORD),("AttributeCount",wintypes.DWORD),("Attributes",ctypes.c_void_p),("TargetAlias",wintypes.LPWSTR),("UserName",wintypes.LPWSTR)]
    data=value.encode("utf-16-le"); buf=(ctypes.c_ubyte*len(data)).from_buffer_copy(data)
    c=CRED(0,1,"RoFox/"+target,None, wintypes.FILETIME(0,0), len(data), buf, 2,0,None,None,"RoFox")
    if not ctypes.windll.advapi32.CredWriteW(ctypes.byref(c),0): raise ctypes.WinError()
class H(BaseHTTPRequestHandler):
    def _auth(self): return self.headers.get("X-RoFox-Token")==TOK
    def do_GET(self):
        if not self._auth(): return self.send_response(401) or self.end_headers()
        if self.path=="/poll": body=json.dumps(QUEUE[:]).encode(); QUEUE.clear()
        elif self.path=="/ping": body=b'{"ok":true,"app":"RoFox"}'
        else: return self.send_response(404) or self.end_headers()
        self.send_response(200); self.send_header("content-type","application/json"); self.end_headers(); self.wfile.write(body)
    def do_POST(self):
        if not self._auth(): return self.send_response(401) or self.end_headers()
        n=int(self.headers.get("Content-Length",0)); data=json.loads(self.rfile.read(n) or b"{}")
        QUEUE.append({"from":"studio","data":data}); self.send_response(200); self.end_headers(); self.wfile.write(b'{"ok":true}')
    def log_message(self,*a): pass
def serve(): HTTPServer(("127.0.0.1",PORT),H).serve_forever()
def handle(msg):
    t=msg.get("type")
    if t=="credential.get": return {"ok":True,"value":cred_get("ai-"+msg.get("provider",""))}
    if t=="credential.set": cred_set("ai-"+msg["provider"], msg["value"]); return {"ok":True}
    if t=="studio.notify": QUEUE.append({"from":"rofox","data":msg.get("payload",{})}); return {"ok":True,"queued":len(QUEUE)}
    if t=="studio.token": return {"ok":True,"token":TOK,"port":PORT}  # shown to user to paste into plugin once
    if t=="studio.inbox": return {"ok":True,"messages":[m for m in QUEUE if m.get("from")=="studio"]}
    return {"ok":False,"error":"unknown type "+str(t)}
def main():
    threading.Thread(target=serve,daemon=True).start()
    while True:
        hdr=sys.stdin.buffer.read(4)
        if len(hdr)<4: break
        (n,)=struct.unpack("<I",hdr); msg=json.loads(sys.stdin.buffer.read(n))
        out=json.dumps(handle(msg)).encode(); sys.stdout.buffer.write(struct.pack("<I",len(out))); sys.stdout.buffer.write(out); sys.stdout.buffer.flush()
if __name__=="__main__": main()
