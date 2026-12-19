# Calm level version of davos.py: same chords and melodies, soft instruments.
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'davos.py'),encoding='utf8').read()
exec(_s[:_s.index("P=['Dm','Dm'")].replace('BPM=138','BPM=122'))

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

P=['Dm','Dm','Dm','A#']*2+REF; setup(len(P),0); mel=gitaar+zang
morse('KLAUS',times[7*16+10]-STEP*2,STEP*.8,.045)
for i in range(L):
    b=i//16; k=i%16; t=times[i]; c=[fq(m) for m in CH[P[b]].split()]; r=fq(RT[P[b]]); r=r if r>60 else r*2
    arp(t,[c[0],c[1],c[2],c[0]*2,c[1]*2][PAT[k]],STEP*1.3,.13,900+350*math.sin(i/L*2*math.pi))
    if k%4==0: tone(t,2100 if k%8==0 else 1600,.025,.07,'tri')
    if k in (0,6,10): tone(t,r,STEP*(5 if k==0 else 3.5),.36,'tri')
    if k==0: koor(t,[f/2 for f in c] if b<8 else c,STEP*15.7,.045,.2)
    f=fq(mel[i])
    if f:
        d=dur(mel,i)
        if b<8: pluck(t,f,max(d,.7),.24); pluck(t+3*STEP,f,.7,.07)
        else: zacht(t,f/1,d*.97,.17)
    if k in (0,8): tone(t,110,.12,.26,'sin',fe=46)
    if k%4==2: noise(t,.04,.05)

t=times[-1]
for m in 'D3 A3 D4 F4 A4'.split(): pluck(t,fq(m),2.5,.2)
tone(t,fq('D2'),2,.35,'tri')
pk=max(map(abs,out)); n=len(out); fade=int(.8*SR)
with wave.open('davos-rustig-preview.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.8*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
print('davos-rustig seconds',round(n/SR,1))
