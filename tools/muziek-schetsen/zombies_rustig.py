# Calm level version of zombies.py: empty streets, hushed voices, a sigh now and then.
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'zombies.py'),encoding='utf8').read()
exec(_s[:_s.index("P=['Bm','E']+")].replace('BPM=114','BPM=102'))
P=['Bm','E']*4+['D','A','G','F#']+['Bm','E']*2; setup(len(P),.12)
pad=lambda a,b:(['.']*(b*16)+a+['.']*L)[:L]
mix=lambda a,b:[x if x!='.' else y for x,y in zip(a,b)]
zang=mix(pad(verse,0),pad(chor,8)); org=mix(pad(ans,0),pad(ans[:64],12))
for i in range(L):
    b=i//16; k=i%16; t=times[i]; f=fq(BA[P[b]].split()[k])
    if f and k in (0,3,6,8,10,13): tone(t,f,STEP*2.4,.36,'tri')
    f=fq(zang[i])
    if f: ahh(t,f,dur(zang,i)*.97,.15 if b<8 else .13)
    f=fq(org[i])
    if f: organ(t,f,dur(org,i)*.95,.055,fc=2000)
    if k==0:
        for m in CH[P[b]].split()[:3]: organ(t,fq(m),STEP*15,.018,leslie=1.5,fc=1300)
    if k in (0,10): tone(t,120,.12,.26,'sin',fe=48)
    if k==4: tone(t,1700,.03,.13,'tri'); noise(t,.02,.09)
    if k==13 and b%2: breath(t,.32,.34)
    if k%4==2: noise(t,.022,.05)
t=times[-1]
for m in 'B3 D4 F#4 A4'.split(): organ(t,fq(m),2.4,.05,fc=1800)
tone(t,fq('B2'),2,.35,'tri'); breath(t+1.5,.6,.4)
save('lockdown-rustig-preview.wav',dict(zacht=0,refrein=8,terug=12))
