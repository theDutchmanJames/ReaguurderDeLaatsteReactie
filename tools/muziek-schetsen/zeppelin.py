import math, random, struct, wave, re, json
SR=22050; BPM=94; STEP=60/BPM/4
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

# E minor pentatonic hard rock, original riffs
RIF=bars("""E2 . E2 G2 . A2 . A#2 B2 - . D3 B2 . A2 G2 | . E2 . E2 E3 - D3 . B2 . A#2 A2 . G2 . B1""")
RF2=bars("""A2 . A2 C3 . D3 . D#3 E3 - . G3 E3 . D3 C3 | . A2 . A2 A3 - G3 . E3 . D#3 D3 . C3 D3 D#3""")
PW={'C':'C3 G3 C4 E4','D':'D3 A3 D4 F#4','A':'A2 E3 A3 C#4','E':'E2 B2 E3 G#3 B3','G':'G2 D3 G3 B3 D4'}
REF=[[(0,'C',6),(6,'D',2),(8,'D',6),(14,'C',2)],[(0,'A',6),(6,'E',2),(8,'E',4),(12,'G',2),(14,'A',2)],[(0,'C',6),(6,'D',2),(8,'D',6),(14,'C',2)],[(0,'G',4),(4,'A',4),(8,'E',8)]]
mel=bars("""G5 - - - - - A5 - F#5 - - - - - E5 - | E5 - - - C#5 - E5 - B4 - - - - - - - |
 G5 - - - - - B5 - A5 - - - - - F#5 - | B5 - - - A5 - - - G#5 - - - - - B5 -""")
solo=bars("""B4 - - D5 E5 - D5 B4 A4 B4 D5 E5 G5 - - - | E5 G5 A5 G5 E5 D5 E5 G5 A5 - A#5 - B5 - - - |
 B5 D6 B5 A5 G5 E5 G5 A5 B5 D6 B5 A5 G5 E5 D5 B4 | D5 E5 G5 A5 B5 - - D6 E6 - - - - - D6 B5 |
 E6 C6 A5 E6 C6 A5 E6 C6 A5 G5 A5 C6 D6 - E6 - | D6 C6 A5 G5 A5 C6 A5 G5 E5 G5 E5 D5 C5 D5 D#5 E5 |
 G5 E5 B4 G5 E5 B4 A5 E5 B4 A5 E5 B4 B5 E5 D6 E5 | E6 D6 B5 E6 D6 B5 G6 E6 D6 G6 E6 D6 A6 - G6 E6""")
P=['x']*2+['r']*6+['c']*4+['d']*2+['s']*8+['c']*4+['r']*2
setup(len(P),.05)
so=(['.']*(14*16)+solo+['.']*L)[:L]; me=['.']*L
for b0 in (8,22): me[b0*16:b0*16+64]=mel
for i in range(L):
    b=i//16; k=i%16; t=times[i]; w=P[b]
    if w in 'xrs':
        a=(RF2 if (w=='r' and b in (4,5)) or (w=='s' and b in (18,19)) else RIF); j=(b%2)*16+k; n=a[j]
        if n not in '.-':
            d=STEP*(2.1 if j+1<32 and a[j+1]=='-' else 1.02); f=fq(n); v=.30 if w!='s' else .21
            amp(t,[f,f*1.498] if w!='x' else [f],d,v,3.2); amp(t+.013,[f*2],d,v*.42,4,body=2200)
            if w!='x' or b==1: moog(t,f,d,.50)
    if w=='c':
        for st,v,n in REF[(b-8)%4 if b<12 else (b-22)%4]:
            if st==k:
                d=times[min(L,i+n)]-t; fs=[fq(m) for m in PW[v].split()]; amp(t,fs,d*.97,.27,2.4,body=2700); amp(t+.015,[f*2 for f in fs[1:]],d*.95,.10,1.4,body=3400); moog(t,fs[0]/(2 if fs[0]>100 else 1),d*.95,.5)
    for a,v in ((me,.21),(so,.30)):
        f=fq(a[i])
        if f:
            d=dur(a,i); x=amp(t,[f],d*1.03,v,6,0,f*.891 if d>STEP*2.5 else None,1,3300)
            put(t+.32,[q*.22 for q in x])                                  # tape echo
            if b>=22: amp(t+.01,[f*.749],d,.12,5,0,None,1,3000)
    # enormous drums in a stone hallway
    if w=='d':
        pat=[[(0,'k'),(1,'s'),(2,'s'),(3,'k'),(4,'t'),(5,'t'),(6,'k'),(7,'s'),(8,'s'),(9,'k'),(10,'u'),(11,'u'),(12,'k'),(13,'v'),(14,'v'),(15,'k')],
             [(0,'s'),(1,'t'),(2,'k'),(3,'s'),(4,'u'),(5,'k'),(6,'t'),(7,'u'),(8,'k'),(9,'v'),(10,'s'),(11,'s'),(12,'t'),(13,'u'),(14,'v'),(15,'v')]][b-12]
        z=dict(pat).get(k)
        if z=='k': kick(t,.62)
        if z=='s': snare(t,.40,.45)
        if z in ('t','u','v'): h={'t':235,'u':165,'v':110}[z]; tone(t,h,.24,.50,'sin',fe=h*.5); noise(t,.04,.10)
        if k%4==0: noise(t,.05,.09)
    elif b>=2 or (b==1 and k>=12):
        if b==1: snare(t,.34,.4)
        else:
            if k in (0,3,10) or (k==7 and b%2) or (k==14 and w=='c'): kick(t,.62)
            if k in (4,12): snare(t,.42,.50)
            if k%2==0: noise(t,.07 if w=='c' else .035,.11)
            if b in (2,8,14,18,22,26) and k==0: noise(t,1.5,.28)
            if b in (7,21,25) and k>=10: h=(235,235,165,165,110,110)[k-10]; tone(t,h,.22,.46,'sin',fe=h*.5); noise(t,.04,.1)
t=times[-1]
fs=[fq(m) for m in PW['E'].split()]; amp(t,fs,3,.30,3); moog(t,fq('E1'),2.6,.55); kick(t,.65); snare(t,.4,.8); noise(t,2,.28); amp(t,[fq('E5')],2.8,.18,6,0,fq('D5'),1)
save('zeppelin-preview.wav',dict(riff=0,band=2,refrein=8,drums=12,solo=14,refrein2=22,slot=26))
