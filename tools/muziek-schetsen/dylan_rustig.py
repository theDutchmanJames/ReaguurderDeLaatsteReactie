# Calm level version of dylan.py: just the fingerpicked guitar and a soft harmonica, no voice.
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'dylan.py'),encoding='utf8').read()
_s=_s[:_s.index('pick=[None')].replace('BPM=108','BPM=96').replace("open('dylan.json','w')","open(os.devnull,'w')")
a=_s.index("P=['A','D'"); b=_s.index('\n',a)
_s=_s[:a]+"P=['A','D','A','E']*2+['A','A','D','A','F#m','D','D','E']"+_s[b:]
import re; _s='\n'.join(l for l in _s.split('\n') if 'slows down at the very end' not in l)
exec(_s)
h=(intro+['.']*64+harp)[:L]; h=h+['.']*(L-len(h))
for i in range(L):
    b=i//16; k=i%16; t=times[i]; c=CH[P[b]].split(); r,q5=BA[P[b]]
    if k%4==0: pluck(t,fq((r,q5,r,q5)[k//4]),.6,.30)
    x=(None,None,2,None,0,None,3,1)[k%8]
    if x is not None and k%4: pluck(t,fq(c[x]),.9,.15)
    if k%8==3: pluck(t,fq(c[1 if k<8 else 2]),.6,.09)
    f=fq(h[i])
    if f: reed(t,f,dur(h,i)[0]*.97,.07)
    if b>=4:
        if k==0: tone(t,120,.12,.20,'sin',fe=48)
        if k%4==2: noise(t,.025,.05)
t=times[-1]
for j,m in enumerate('A2 E3 A3 C#4 E4'.split()): pluck(t+j*.05,fq(m),2.5,.18)
pk=max(map(abs,out)); n=len(out); fade=int(.8*SR)
with wave.open('ns-rustig-preview.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.8*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
print('seconds',round(n/SR,1))
