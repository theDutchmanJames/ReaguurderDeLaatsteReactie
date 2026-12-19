# Calm level version of anthem.py: the bubbling organ far away, plucked chords and a soft melody.
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'anthem.py'),encoding='utf8').read()
exec(_s[:_s.index("lead=E*8+leadV")].replace('BPM=122','BPM=108'))
P=['D','Bm','G','A']+P3+['D','Bm','G','A']; L=len(P)*16; times=[.05+i*STEP for i in range(L+1)]; out=[0.0]*int((times[-1]+3)*SR)
exec(_s[_s.index('def lp('):_s.index('def crash(')])
def pluck(t,f,d,vol):
    n=int(d*SR); p=q=0; x=[]
    for i in range(n):
        s=i/SR; p=(p+f/SR)%1; q=(q+f*2.003/SR)%1
        x.append(vol*(math.exp(-3.4*s)*(4*abs(p-.5)-1)+.22*math.exp(-12*s)*(1 if q<.5 else -1))*min(1,s/.003)*min(1,(d-s)/.02))
    o=int(t*SR)
    for i,v in enumerate(x):
        if o+i<len(out): out[o+i]+=v
lead=['.']*64+leadV+['.']*64
for i in range(L):
    b=i//16; k=i%16; t=times[i]; c=P[b]; a=OS[c].split()
    tone(t,fq(a[k])/2,STEP*1.5,.065,'sq',1300+500*math.sin(i/L*2*math.pi))
    if k in (0,6,10): tone(t,fq(RT[c][0])*(1 if fq(RT[c][0])>70 else 2),STEP*(5 if k==0 else 3),.34,'tri')
    if k==0:
        for j,m in enumerate((1,1.5,2,3)): pluck(t+j*.03,fq(RT[c][1])*m,1.8,.10)
    f=fq(lead[i])
    if f:
        n=1
        while i+n<L and lead[i+n]=='-': n+=1
        d=n*STEP*.97; tone(t,f,d,.16,'tri',vib=3); tone(t+3*STEP,f,d,.05,'tri')
    if k in (0,8): tone(t,115,.12,.24,'sin',fe=46)
    if k==4 or k==12: noise(t,.05,.07)
    if k%4==2: noise(t,.02,.045)
t=times[-1]
for m in ('D3','A3','D4','F#4'): pluck(t,fq(m),2.5,.16)
pk=max(map(abs,out)); n=len(out); fade=int(.8*SR)
with wave.open('npo-rustig-preview.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.8*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
print('npo-rustig seconds',round(n/SR,1))
