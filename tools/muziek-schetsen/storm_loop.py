# In-game version of storm.py: the song itself already goes round, so cut the loop out of a longer take.
#   python storm_loop.py C:/out/wachtrij.wav
import os, sys
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'storm.py'),encoding='utf8').read()
for a,b in (("TOTAL=(L+32)*STEP","TOTAL=(L+72)*STEP"),("((0,72),(250,320))","((0,72),(250,L+71))"),("for step in range(L+32):","for step in range(L+64):"),("open('storm.json','w')","open(os.devnull,'w')")):
    assert s.count(a)==1,a; s=s.replace(a,b)
exec(s[:s.index("pk=max(map(abs,out)); fade")])
a=int((.05+32*STEP)*SR); e=int((.05+(L+32)*STEP)*SR); out=out[:e+int(2*SR)]
pk=max(map(abs,out))
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.9*32767)) for v in out))
print('storm lusVan',round(a/SR,4),'lusTot',round(e/SR,4),'begin',round(.05+96*STEP,3),'rms',round((sum(v*v for v in out)/len(out))**.5/pk*.9,3))
