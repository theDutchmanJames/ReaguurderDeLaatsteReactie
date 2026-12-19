# Calm level version of storm.py: the night-time part, with the organ pulsing softly in the distance.
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'storm.py'),encoding='utf8').read()
exec(_s[:_s.index("dA='k . h")].replace('BPM=116','BPM=104'))
L=16*16; times=[.05+i*STEP for i in range(L+1)]; out=[0.0]*int((times[-1]+3)*SR)
exec(_s[_s.index('def lp('):_s.index('quiet=lambda')])
lijn=leadA+['.']*64+leadA+['.']*64; bas4=(basA*4)[:L]; ak=list('EAEA')*4
for i in range(L):
    b=i//16; k=i%16; t=times[i]
    f=fq(lijn[i])
    if f:
        n=1
        while i+n<L and lijn[i+n]=='-': n+=1
        d=n*STEP; tone(t,f,d*1.3,.20,'tri',vib=4); tone(t+3*STEP,f,d,.06,'tri')
    n=bas4[i]
    if n not in '.-': tone(t,fq(n),STEP*1.9,.36,'tri')
    if 4<=b<8 or b>=12: tone(t,fq(OS[ak[b]].split()[i%8]),STEP*1.3,.045+.015*math.sin(i/32),'sq',1500)
    if k==0: tone(t,120,.12,.24,'sin',fe=48)
    if k==8: noise(t,.06,.07)
    if k%4==2: noise(t,.025,.05)
t=times[-1]
for m in ('E3','B3','E4','G4'): tone(t,fq(m),2.4,.14,'tri')
pk=max(map(abs,out)); n=len(out); fade=int(.8*SR)
with wave.open('schiphol-rustig-preview.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.8*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
print('schiphol-rustig seconds',round(n/SR,1))
