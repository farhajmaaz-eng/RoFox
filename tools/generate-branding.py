#!/usr/bin/env python3
"""Generates the placeholder branding PNGs in branding/ (solid icy-blue).
Run before a Windows build if the PNGs are absent (they are not stored in git via the snapshot push)."""
import zlib, struct, os
def png(path, size, rgb=(124,196,255)):
    raw=b"".join(b"\x00"+bytes(rgb)*size for _ in range(size))
    def chunk(t,d):
        c=t+d; return struct.pack(">I",len(d))+c+struct.pack(">I",zlib.crc32(c)&0xffffffff)
    open(path,"wb").write(b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",size,size,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(raw))+chunk(b"IEND",b""))
if __name__=="__main__":
    d=os.path.join(os.path.dirname(__file__),"..","branding"); os.makedirs(d,exist_ok=True)
    for n,s in [("default64.png",64),("default48.png",48),("default32.png",32),("default16.png",16),("mozicon128.png",128)]:
        png(os.path.join(d,n),s)
    print("branding PNGs generated in", d)
