"""Generate original Leonida map-pin icons without third-party assets."""
import math,struct,zlib
from pathlib import Path
def png(size):
    rows=[]
    for y in range(size):
        row=bytearray([0])
        for x in range(size):
            a,b=(x+.5)/size,(y+.5)/size
            color=(19,25,28)
            if .14<a<.86 and .14<b<.86:
                if abs((a*5+b*2)%1-.5)<.045 or abs((b*5-a*2)%1-.5)<.045:color=(53,70,73)
            if math.hypot(a-.5,b-.425)<.17 or (.425<=b<=.76 and abs(a-.5)<(.76-b)*.51):color=(216,239,120)
            if math.hypot(a-.5,b-.425)<.065:color=(19,25,28)
            row.extend(color)
        rows.append(row)
    def chunk(t,d):return struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d)&0xffffffff)
    return b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",size,size,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(b"".join(rows),9))+chunk(b"IEND",b"")
if __name__=="__main__":
    for size in (192,512):(Path(__file__).parent/f"icon-{size}.png").write_bytes(png(size))
