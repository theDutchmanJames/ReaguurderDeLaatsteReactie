# Calm level version of stevie.py: same chords and melodies, soft instruments.
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'stevie.py'),encoding='utf8').read()
exec(_s[:_s.index("P=['v']*2")].replace('BPM=104','BPM=96'))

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

P=['v']*4+['G#','A#','Gm','C']+['v']*4+['G#','A#','Gm','C']; setup(len(P),.20)
mel=(['.']*64+chor+['.']*L)[:L]; mel[12*16:]=chor; prev=None
zin=bars(""". . . . . . . . G4 - A#4 - C5 - - - | - - . . . . . . . . . . . . . . |
 . . . . . . D#5 - C5 - A#4 - G4 - - - | - - . . . . . . F4 - G4 - . . . . |""".rstrip('|')); mel[8*16:12*16]=zin
for i in range(L):
    b=i//16; k=i%16; t=times[i]; w=P[b]
    if w=='v':
        a=claA[i%32]
        if a not in 'x.': clav(t,fq(a),STEP*1.2,.13,.25,1700)
        n=basA[i%32]
        if n!='.' and k in (0,5,8,10,11,14): tone(t,fq(n)*2,STEP*2.2,.34,'tri')
        if k==0: 
            for m in ('A#3','D4','G4'): organ(t,fq(m),STEP*15,.026,leslie=4,fc=1300)
    else:
        lo,hi,five=KB[w]; n={0:hi,6:hi,8:five,14:hi}.get(k)
        if n: tone(t,fq(n),STEP*(4 if k in(0,8) else 1.6),.34,'tri')
        if k in (0,6): 
            for m in KC[w].split(): organ(t,fq(m),STEP*(5.5 if k==0 else 9),.030,leslie=4,fc=1500)
    f=fq(mel[i])
    if f: harp(t,f,dur(mel,i)*.98,.095,prev); prev=f
    elif mel[i]=='.': prev=None
    if k in (0,10): tone(t,120,.12,.26,'sin',fe=48)
    if k in (4,12): tone(t,1700,.03,.12,'tri'); noise(t,.02,.07)
    if k%2==0: noise(t,.02,.05 if k%4 else .035)

t=times[-1]
for m in 'C3 G3 A#3 D#4 G4'.split(): pluck(t,fq(m),2.5,.2)
tone(t,fq('C2'),2,.35,'tri')
pk=max(map(abs,out)); n=len(out); fade=int(.8*SR)
with wave.open('binnenhof-rustig-preview.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.8*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
print('binnenhof-rustig seconds',round(n/SR,1))
