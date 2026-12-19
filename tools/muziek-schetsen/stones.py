import math, random, struct, wave, re, json
SR=22050; BPM=122; STEP=60/BPM/4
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


def clav(t,f,d,vol,wah,top=2600):            # clavinet: thin, percussive, through a wah pedal
    n=int(d*SR); p=0; b1=b2=0; x=[]
    for i in range(n):
        s=i/SR; p=(p+f/SR)%1; w=(1 if p<.22 else -.28)
        fc=500+(top-500)*wah*math.exp(-s*9)+250; g=2*math.sin(math.pi*min(fc,3400)/SR)
        b2+=g*b1; hi=w-b2-.38*b1; b1+=g*hi
        x.append((.8*b1+.25*w)*vol*math.exp(-4.5*s)*min(1,s/.0015)*min(1,(d-s)/.008))
    put(t,x)
def moog(t,f,d,vol,f0=None):                 # fat synth bass with a snappy filter, can slide
    n=int(d*SR); p=q=0; y=z=0; x=[]
    for i in range(n):
        s=i/SR; ff=f if not f0 else f0*(f/f0)**min(1,s/.05); p=(p+ff/SR)%1; q=(q+ff*.5/SR)%1
        w=.7*(2*p-1)+.4*(1 if q<.5 else -1); k=1-math.exp(-2*math.pi*(260+1500*math.exp(-s*14))/SR)
        y+=k*(w-y); z+=k*(y-z); x.append(z*vol*min(1,s/.003)*min(1,(d-s)/.012))
    put(t,x)
def brass(t,f,d,vol,fall=False):             # horns: blare opens up, short and tight
    n=int(d*SR); ps=[0,.3]; y=0; x=[]
    for i in range(n):
        s=i/SR; ff=f*(1-.04*math.exp(-s*40)); 
        if fall: ff*=1-.35*max(0,(s/d-.45)/.55)**2
        w=0
        for j,m in enumerate((1,1.005)): ps[j]=(ps[j]+ff*m/SR)%1; w+=2*ps[j]-1
        k=1-math.exp(-2*math.pi*(700+3200*min(1,s/.05))/SR); y+=k*(w/2-y)
        x.append(y*vol*min(1,s/.012)*min(1,(d-s)/.02))
    put(t,x)
def harp(t,f,d,vol,f0=None):                 # chromatic harmonica: sweet, singing, slides between notes
    n=int(d*SR); p=0; y=0; x=[]
    for i in range(n):
        s=i/SR; g=min(1,s/.045); ff=(f0 or f*.965)*(f/(f0 or f*.965))**g; v=math.sin(2*math.pi*5.8*s)*min(1,max(0,s-.12)/.2)
        p=(p+ff*(1+.009*v)/SR)%1; w=(1 if p<.36 else -.56)+random.uniform(-.08,.08)
        k=1-math.exp(-2*math.pi*(2700+700*v)/SR); y+=k*(w-y); x.append(y*vol*(1+.14*v)*min(1,s/.02)*min(1,(d-s)/.03))
    put(t,x); put(t+.17,[v*.16 for v in x])

def amp(t,fs,d,vol,gain=4,demp=0,f0=None,vib=0,body=2600):   # electric guitar through a distorted amp: all strings together
    n=int(d*SR); m=len(fs); ps=[random.random() for _ in fs]; y=z=h=0; x=[]; k=1-math.exp(-2*math.pi*body/SR); kh=1-math.exp(-2*math.pi*110/SR)
    dec=9 if demp else 1.1
    for i in range(n):
        s=i/SR; g=1
        if f0: g=(f0/fs[0])**(1-min(1,s/.07))
        if vib: g*=1+.011*math.sin(2*math.pi*5.7*s)*min(1,max(0,s-.15)/.2)
        w=0
        for j in range(m):
            ps[j]=(ps[j]+fs[j]*g/SR)%1; q=ps[j]; w+=(2*q-1)*.7+(.5 if q<.18 else -.11)
        w=math.tanh(w/m**.6*gain*math.exp(-dec*s)); y+=k*(w-y); z+=k*(y-z); h+=kh*(z-h)
        x.append((z-h)*vol*min(1,s/.0025)*min(1,(d-s)/.012))
    put(t,x); return x
def snare(t,v,zaal=0):
    noise(t,.15,v); tone(t,195,.08,v*.6,'tri',fe=150)
    if zaal:
        n=int(zaal*SR); y=0; x=[]
        for i in range(n): y+=.35*(random.uniform(-1,1)-y); x.append(y*v*.55*math.exp(-5*i/n))
        put(t+.012,x)
def kick(t,v): tone(t,150,.15,v,'sin',fe=42); noise(t,.012,v*.25)
def cowbell(t,v): tone(t,545,.09,v,'sq',2600); tone(t,812,.07,v*.8,'sq',3000)
def piano(t,f,d,vol):
    n=int(d*SR); p=q=0; x=[]
    for i in range(n):
        s=i/SR; p=(p+f/SR)%1; q=(q+f*2.005/SR)%1; x.append(vol*((4*abs(p-.5)-1)*math.exp(-4*s)+.4*(1 if q<.5 else -1)*math.exp(-13*s))*min(1,s/.002)*min(1,(d-s)/.01))
    put(t,x)

# C mixolydian rock & roll, original riffs (A# = Bb)
V={'C':'C3 G3 C4 E4','Cs':'C3 A3 C4 F4','Bb':'A#2 F3 A#3 D4','F':'F3 C4 F4 A4','Fs':'F3 D4 F4 A#4','G':'G2 D3 G3 B3','Gs':'G2 E3 G3 C4','Am':'A2 E3 A3 C4'}
# chord stabs: (step, voicing, length)
RF=[[(0,'C',2),(3,'Cs',1),(4,'C',2),(7,'C',1),(10,'Bb',2),(13,'F',3)],[(1,'C',1),(3,'Cs',1),(4,'C',3),(8,'Bb',2),(11,'F',1),(12,'Bb',2),(14,'Cs',2)]]
CH=[[(0,'F',3),(4,'Fs',1),(5,'F',2),(8,'C',3),(12,'Cs',1),(13,'C',3)],[(0,'G',3),(4,'Gs',1),(5,'G',2),(8,'F',3),(12,'Fs',1),(13,'F',3)],
    [(0,'F',3),(4,'Fs',1),(5,'F',2),(8,'C',3),(12,'Cs',1),(13,'C',3)],[(0,'Bb',3),(4,'F',3),(8,'G',6),(14,'Bb',2)]]
BR=['C2 . . C2 C2 . . G2 . . A#2 . . F2 . G2','. C2 . C2 C2 . . . A#2 . . F2 A#2 . B2 .']
BC=['F2 . . F2 . F2 . G2 C3 . . C3 . C3 . A#2','G2 . . G2 . G2 . G2 F2 . . F2 . F2 . E2','F2 . . F2 . F2 . G2 C3 . . C3 . C3 . B2','A#2 . . . F2 . . . G2 . G2 . G2 . B2 .']
lick=bars(""". . . . . . . . . . . . . . . . | . . . . . . . . . . . . G4 A#4 C5 D#5 |
 E5 - C5 . . . . . . . . . . . . . | . . . . . . G4 A#4 C5 - A#4 C5 G4 - . . |
 . . . . . . . . . . . . . . . . | . . . . . . C5 D5 F5 - D5 C5 A4 C5 - . |
 . . . . . . . . . . . . . . . . | . . G5 - F5 D5 C5 - A#4 C5 D5 F5 G5 - - - |""".rstrip('|'))
sax=bars("""G4 A4 C5 D5 E5 - G5 - E5 D5 C5 D5 E5 - - . | G5 . G5 . G5 F5 D5 C5 D5 - C5 A4 G4 - . . |
 C5 D5 E5 G5 A5 - - G5 E5 G5 A5 C6 - - A5 G5 | A5 G5 E5 D5 C5 D5 E5 - D#5 E5 C5 - . . G5 A5 |
 A#5 - A5 G5 F5 - G5 A5 A#5 A5 G5 F5 D5 - F5 - | G5 A5 C6 - D6 - C6 A5 G5 A5 G5 E5 D5 C5 A4 C5 |
 E5 G5 E5 G5 A5 G5 E5 G5 A5 C6 A5 C6 D6 C6 A5 G5 | C6 - - - - - A#5 - G5 - F5 - G5 A5 A#5 B5""")
koor=bars("""A5 - - - - - - - G5 - - - - - E5 - | D5 - - - - - - - F5 - - - - - - - |
 A5 - - - - - - - G5 - - - - - C6 - | A#5 - - - A5 - - - G5 - - - - - - -""")
P=['r']*2+['r']*8+['c']*4+['r']*8+['c']*4+['r']*2
setup(len(P),.07)
pad=lambda a,b:(['.']*(b*16)+a+['.']*L)[:L]
mix=lambda a,b:[x if x!='.' else y for x,y in zip(a,b)]
lk=pad(lick,2); sx=pad(sax,14); kr=mix(pad(koor,10),pad(koor,22)); ci=0; prev=None
for i in range(L):
    b=i//16; k=i%16; t=times[i]; c=P[b]=='c'
    if c and k==0: cb=sum(1 for q in P[:b] if q=='c')%4
    for st,v,n in (CH[cb] if c else RF[b%2]):
        if st==k:
            fs=[fq(m) for m in V[v].split()]; d=times[min(L,i+n)]-t
            amp(t,fs,d*.93,.24,2.6,body=2900)
            if b>=2: amp(t+.011,[f for f in fs[1:]],d*.8,.12,1.5,body=3600)     # second, cleaner guitar
    n=(BC[cb] if c else BR[b%2]).split()[k]
    if n!='.' and b>=1: moog(t,fq(n),STEP*1.9,.55)
    f=fq(lk[i])
    if f: d=dur(lk,i); amp(t,[f],d*1.02,.22,3.5,0,f*.891 if d>STEP*2.5 else None,1,3200)
    f=fq(sx[i])
    if f:                                                                   # growling sax
        d=dur(sx,i); brass(t,f/2,d*.96,.30); brass(t,f,d*.96,.15); noise(t,.03,.05)
    f=fq(kr[i])
    if f:
        d=dur(kr,i)*.98; amp(t,[f],d,.17,3,0,f*.944,1,3000)
        for m in (.5,.749/2): ahh(t,f*m,d,.15)
    if b>=6 and k%2==0:                                                     # barroom piano
        fs=V['F' if c and cb in(0,2) and k<8 else 'C' if c and cb in(0,2) else 'G' if c else 'C'].split()
        for m in fs[1:] if k%4==0 else fs[-1:]: piano(t,fq(m)*2,STEP*1.7,.065)
    if k%4==0 and not c: cowbell(t,.13 if b<2 else .085)
    if b>=1 or k>=8:
        if k in (0,8) or (k==10 and b%2) or (c and k==6): kick(t,.52)
        if k in (4,12): snare(t,.32)
        if k%2==0: noise(t,.04 if not c else .08,.085)
        noise(t,.018,.045)                                                  # maracas
        if b in (2,10,14,22,26) and k==0: noise(t,1.1,.22)
        if b in (9,13,21,25) and k in (10,12,13,14,15): snare(t,.26)
t=times[-1]
amp(t,[fq(m) for m in V['C'].split()],2.2,.26,3); moog(t,fq('C2'),1.8,.55); kick(t,.55); noise(t,1.4,.26)
for m in 'C5 E5 G5 C6'.split(): piano(t,fq(m),2,.07)
save('stones-preview.wav',dict(riff=0,couplet=2,refrein=10,sax=14,refrein2=22,slot=26))
