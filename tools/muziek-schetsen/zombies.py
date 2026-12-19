import math, random, struct, wave, re, json
SR=22050; BPM=114; STEP=60/BPM/4
N={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def fq(n):
    m=re.match(r'^([A-G]#?)(\d)$',n)
    return 440*2**((12*(int(m[2])+1)+N[m[1]]-69)/12) if m else None


def bars(t):
    r=[x.split() for x in t.strip().split('|')]; assert all(len(x)==16 for x in r),[len(x) for x in r]; return sum(r,[])
E=['.']*16
def setup(nbars,swing,tail=3.5):
    global L,times,out
    L=nbars*16; times=[.05+(i+(swing if i%2 else 0))*STEP for i in range(L+1)]; out=[0.0]*int((times[-1]+tail)*SR)
def lp(x,fc):
    k=1-math.exp(-2*math.pi*fc/SR); y=0; r=[]
    for v in x: y+=k*(v-y); r.append(y)
    return r
def tone(t,f,d,vol,kind,fc=None,fe=None,vib=0):
    n=int(d*SR); ph=0; x=[]
    for i in range(n):
        s=i/SR; ff=f*(fe/f)**(s/d) if fe else f
        ff+=vib*math.sin(2*math.pi*6*s); ph=(ph+ff/SR)%1
        w=(1 if ph<.5 else -1) if kind=='sq' else (4*abs(ph-.5)-1) if kind=='tri' else math.sin(2*math.pi*ph)
        x.append(w*vol*min(1,s/.005)*math.exp(-3*s/d)*min(1,(d-s)/.01))
    if fc: x=lp(x,fc)
    o=int(t*SR)
    for i,v in enumerate(x):
        if o+i<len(out): out[o+i]+=v
def noise(t,d,vol):
    o=int(t*SR); p=0
    for i in range(int(d*SR)):
        r=random.uniform(-1,1); v=r-p; p=r
        if o+i<len(out): out[o+i]+=v*.6*vol*math.exp(-6*i/SR/d)
def ln(a,i):
    n=1
    while a[(i+n)%L]=='-': n+=1
    return n


def put(t,x):
    o=int(t*SR)
    for i,v in enumerate(x):
        if 0<=o+i<len(out): out[o+i]+=v
def organ(t,f,d,vol,leslie=6.6,fc=3400):
    n=int(d*SR); p=[0,0,0]; x=[]
    for i in range(n):
        s=i/SR; l=math.sin(2*math.pi*leslie*(t+s)); v=0
        for j,(m,a) in enumerate(((1,.5),(2,.3),(3,.2))):
            p[j]=(p[j]+f*m*(1+.003*l)/SR)%1; v+=a*(1 if p[j]<.5 else -1)
        x.append(v*vol*(1+.15*l)*min(1,s/.004)*min(1,(d-s)/.015))
    put(t,lp(x,fc))
def ahh(t,f,d,vol):                         # hushed voices: soft wave plus breath
    n=int(d*SR); p=q=0; y=0; x=[]
    for i in range(n):
        s=i/SR; w=1+.005*math.sin(2*math.pi*5*s)*min(1,s/.3); p=(p+f*w/SR)%1; q=(q+f*1.004/SR)%1
        y+=.18*(random.uniform(-1,1)-y)
        x.append(vol*((4*abs(p-.5)-1)*.6+(4*abs(q-.5)-1)*.4+.22*(1 if p<.25 else -.33)+.35*y)*min(1,s/.04)*min(1,(d-s)/.06))
    put(t,lp(x,2600))
def breath(t,d=.28,vol=.2):                 # "hahh"
    n=int(d*SR); x=[random.uniform(-1,1)*vol*math.sin(math.pi*min(1,i/n))**1.5 for i in range(n)]
    a=lp(x,2600); b=lp(a,500); put(t,[u-v for u,v in zip(a,b)])
def clap(t,vol=.3):
    for k in (0,.011,.023): noise(t+k,.025 if k<.02 else .12,vol)
def flute(t,f,d,vol,flutter=False):
    n=int(d*SR); p=0; y=z=0; x=[]
    for i in range(n):
        s=i/SR; ff=f*(1-.03*math.exp(-s*45))*(1+.008*math.sin(2*math.pi*5.6*s)*min(1,s/.18)); p+=2*math.pi*ff/SR
        r=random.uniform(-1,1); y+=.45*(r-y); z+=.10*(y-z); br=(y-z)*(.22+.9*math.exp(-s*38))
        a=1+.16*math.sin(2*math.pi*5.6*s)*min(1,s/.18)
        if flutter: a*=.62+.38*(1 if math.sin(2*math.pi*23*s)>0 else -.2)
        x.append(vol*a*(math.sin(p)+.28*math.sin(2*p)+.10*math.sin(3*p)+br)*min(1,s/.018)*min(1,(d-s)/.025))
    put(t,x); put(t+.21,[v*.22 for v in x])
def tron(t,f,d,vol):                        # tape strings: several wobbly saws, slow to start
    n=int(d*SR); ps=[random.random() for _ in range(3)]; x=[]
    for i in range(n):
        s=i/SR; w=1+.0035*math.sin(2*math.pi*.9*(t+s))+.0015*math.sin(2*math.pi*6.3*(t+s)); v=0
        for j,m in enumerate((1,1.006,.994)): ps[j]=(ps[j]+f*m*w/SR)%1; v+=2*ps[j]-1
        x.append(v/3*vol*min(1,s/.09)*min(1,(d-s)/.08))
    put(t,lp(lp(x,2400),3500))
def dur(a,i):
    n=1
    while i+n<L and a[i+n]=='-': n+=1
    return times[i+n]-times[i]
def below(nm,SC,k=2):
    if nm[:-1] not in SC: return None
    q=SC.index(nm[:-1])-k; lo=(N[nm[:-1]]-N[SC[q]])%12; return fq(nm)*2**(-lo/12)
def save(name,marks):
    pk=max(map(abs,out)); n=len(out); fade=int(.7*SR)
    with wave.open(name,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h',int(v/pk*.9*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
    ks=list(marks); bs=[marks[k] for k in ks]+[L//16]
    print(name,'seconds',round(n/SR,1),' '.join('%s@%.1f(%.3f)'%(k,times[a*16],(sum(v*v for v in out[int(times[a*16]*SR):int(times[b*16]*SR)])/((times[b*16]-times[a*16])*SR))**.5/pk) for k,a,b in zip(ks,bs,bs[1:])),'end@%.1f'%times[-1])

# B minor (dorian), original
CH={'Bm':'B3 D4 F#4 A4','E':'B3 D4 E4 G#4','D':'A3 D4 F#4','A':'A3 C#4 E4','G':'B3 D4 G4','F#':'A#3 C#4 F#4 E4','Em':'B3 E4 G4'}
BA={'Bm':'B2 . . . . . B2 D3 . E3 . . F#3 . A2 .','E':'E2 . . . . . E3 . . D3 . B2 . . G#2 .','D':'D3 . . D3 . . A2 . D3 . . C#3 . . B2 .','A':'A2 . . A2 . . E2 . A2 . . B2 . . C#3 .',
    'G':'G2 . . G2 . . D3 . G2 . . A2 . . B2 .','F#':'F#2 . . F#2 . . C#3 . F#2 . G#2 . A#2 . C#3 .','Em':'E2 . . E2 . . B2 . E3 . . D3 . . C#3 .'}
verse=bars(""". . . . F#4 - A4 B4 - - A4 - F#4 - - - | . . . . . . . . . . . . . . . . |
 . . . . F#4 - A4 B4 - - D5 - B4 - - - | . . . . . . . . . . . . E4 - F#4 - |
 A4 - - - . . B4 - A4 - F#4 - E4 - - - | . . . . . . . . . . . . . . . . |
 . . . . D5 - C#5 D5 - - B4 - A4 - F#4 - | G#4 - - - - - - - B4 - - - - - - -""")
ans=bars(""". . . . . . . . . . . . . . . . | . . B5 A5 . F#5 . E5 F#5 - . . D5 . B4 . |
 . . . . . . . . . . . . . . . . | . . B5 C#6 . B5 . G#5 B5 - . . . . . . |
 . . . . . . . . . . . . . . . . | . . E5 F#5 A5 . B5 . A5 F#5 E5 D5 B4 - . . |
 . . . . . . . . . . . . . . . . | . . . . . . . . E5 F#5 G#5 B5 D6 - - -""")
chor=bars("""F#5 - - - - - E5 - D5 - - - E5 - F#5 - | E5 - - - - - - - C#5 - - - . . E5 - |
 G5 - - - - - F#5 - D5 - - - B4 - D5 - | C#5 - - - - - - - A#4 - - - - - - -""")
solo=bars("""B4 D5 E5 F#5 A5 - F#5 E5 D5 E5 F#5 - B4 D5 E5 F#5 | G#5 - F#5 E5 D5 B4 D5 E5 G#5 B5 - - A5 G#5 F#5 E5 |
 F#5 A5 B5 - A5 F#5 A5 B5 D6 - B5 A5 F#5 - E5 F#5 | E5 G#5 B5 G#5 E5 G#5 B5 D6 - C#6 B5 G#5 F#5 E5 D5 B4 |
 D5 F#5 A5 F#5 D5 F#5 A5 F#5 E5 F#5 A5 D6 - A5 F#5 E5 | C#5 E5 A5 E5 C#5 E5 A5 C#6 B5 A5 E5 - . . E5 F#5 |
 G5 B5 D6 . D6 B5 G5 . G5 B5 D6 . E6 D6 B5 G5 | F#5 A#5 C#6 E6 - C#6 A#5 F#5 E5 F#5 A#5 C#6 E6 - - -""")
P=['Bm','E']+['Bm','E']*4+['D','A','G','F#']+['Bm','E','Bm','E','D','A','G','F#']+['D','A','G','F#']
setup(len(P),.12)
pad=lambda a,b:['.']*(b*16)+a+['.']*(L-b*16-len(a))
mix=lambda a,b:[x if x!='.' else y for x,y in zip(a,b)]
zang=mix(mix(pad(verse,2),pad(chor,10)),pad(chor,22)); org=mix(pad(ans,2),pad(solo,14))
json.dump(dict(bpm=BPM*2,zang=zang,orgel=org,akkoorden=P),open('zombies.json','w'))
SC=['B','C#','D','E','F#','G','A']
for i in range(L):
    b=i//16; k=i%16; t=times[i]; hush=b<10; ch=10<=b<14 or b>=22; so=14<=b<22
    f=fq(BA[P[b]].split()[k])
    if f: tone(t,f,STEP*2.4,.46,'tri')
    f=fq(zang[i])
    if f:
        d=dur(zang,i)*.97; ahh(t,f,d,.26 if hush else .22)
        if ch:
            g=below(zang[i],SC); h=below(zang[i],SC,4)
            if g: ahh(t+.01,g,d,.16)
            if h: ahh(t+.02,h,d,.13)
    f=fq(org[i])
    if f: organ(t,f,dur(org,i)*.95,.19 if so else .12)
    if so and k in (0,6,10): 
        for m in CH[P[b]].split()[:3]: organ(t,fq(m),STEP*1.6,.045,fc=2000)
    if ch and k in (0,8):
        for m in CH[P[b]].split()[:3]: organ(t,fq(m),STEP*7.6,.04,fc=2200)
    if hush:                                                # bare groove: rim, clap and breath
        if k in (0,10): tone(t,130,.13,.42,'sin',fe=48)
        if k==4: clap(t,.24)
        if k==13: breath(t,.30,.55)
        if k%4==2: noise(t,.025,.07)
    else:
        if k in (0,7,10): tone(t,140,.12,.46,'sin',fe=45)
        if k in (4,12): noise(t,.11,.28)
        if k%2==0: noise(t,.05 if k%4==2 else .03,.08)
        if b in (13,21) and k>=10: noise(t,.09,.26)
        if b in (10,14,22) and k==0: noise(t,1.1,.18)
        if ch and k==14: breath(t,.28,.4)
t=times[-1]
for m in 'B3 D4 F#4 A4 C#5'.split(): organ(t,fq(m),2.6,.07)
for m in ('B4','D5','F#5'): ahh(t,fq(m),2.6,.12)
tone(t,fq('B1')*1,2.4,.45,'tri'); breath(t+1.9,.6,.5); tone(t,140,.12,.5,'sin',fe=45)
save('zombies-preview.wav',dict(groove=0,verse=2,chorus=10,solo=14,chorus2=22))
