# Calm level version of zeppelin.py: same chords and melodies, soft instruments.
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'zeppelin.py'),encoding='utf8').read()
exec(_s[:_s.index("P=['x']*2")].replace('BPM=94','BPM=88'))

def pluck(t,f,d,vol):                         # clean plucked string
    n=int(d*SR); p=q=0; x=[]
    for i in range(n):
        s=i/SR; p=(p+f/SR)%1; q=(q+f*2.003/SR)%1
        x.append(vol*(math.exp(-3.4*s)*(4*abs(p-.5)-1)+.22*math.exp(-12*s)*(1 if q<.5 else -1))*min(1,s/.003)*min(1,(d-s)/.02))
    o=int(t*SR)
    for i,v in enumerate(x):
        if o+i<len(out): out[o+i]+=v
def zacht(t,f,d,vol):                         # soft round lead with a gentle echo
    for dl,g in ((0,1),(.33,.28),(.66,.12)): tone(t+dl,f,d,vol*g,'tri',vib=3); tone(t+dl,f*2,d,vol*g*.10,'sin')

V8=['E','E','A','A','E','E']; P=['r']*6+['c']*4+['r']*2+['c']*4; setup(len(P),.05); me=['.']*L
me[6*16:10*16]=mel; me[12*16:]=mel
zin=bars(""". . . . . . . . B4 - - - D5 - E5 - | - - - - D5 - B4 - A4 - - - G4 - E4 - |
 C5 - - - - - D5 - E5 - - - - - G5 - | E5 - - - - - D5 - C5 - - - A4 - - - |""".rstrip('|')); me[2*16:6*16]=zin; me[10*16:12*16]=zin[:32]
for i in range(L):
    b=i//16; k=i%16; t=times[i]
    if P[b]=='r':
        a=RF2 if b in (4,5) else RIF; n=a[(b%2)*16+k]
        if n not in '.-': pluck(t,fq(n)*2,.9,.22); tone(t,fq(n),STEP*1.7,.22,'tri')
        o=('A3','E4','A4','C5') if b in (4,5) else ('B3','E4','G4','B4')          # open strings ringing through
        if k%4==2: pluck(t,fq(o[(k//4+b)%4]),1.1,.12)
    else:
        for st,v,n in REF[(b-6)%4 if b<10 else (b-12)%4]:
            if st==k:
                fs=[fq(m) for m in PW[v].split()]; tone(t,fs[0],STEP*n*.95,.34,'tri')
                for j in range(n): pluck(t+j*STEP,fs[(0,2,1,3,2,1)[j%6]%len(fs)]*(2 if j%2 else 1),.9,.13)
    f=fq(me[i])
    if f: zacht(t,f,dur(me,i)*.97,.15)
    if b>=2:
        if k in (0,10): tone(t,115,.13,.28,'sin',fe=46)
        if k==8: noise(t,.07,.07); tone(t,190,.06,.08,'tri')
        if k%2==0: noise(t,.022,.045)

t=times[-1]
for m in 'E3 B3 E4 G4 B4'.split(): pluck(t,fq(m),2.5,.2)
tone(t,fq('E2'),2,.35,'tri')
pk=max(map(abs,out)); n=len(out); fade=int(.8*SR)
with wave.open('datacentrum-rustig-preview.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.8*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
print('datacentrum-rustig seconds',round(n/SR,1))
