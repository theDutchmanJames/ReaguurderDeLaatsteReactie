import math, random, struct, wave, re, json
SR=22050; BPM=138; STEP=60/BPM/4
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

# D minor space rock, original riffs (A# = Bb, D# = Eb)
def fuzz(t,f,d,vol,f0=None):                      # growling synth bass: octaves through heavy fuzz
    n=int(d*SR); p=q=0; y=z=0; x=[]
    for i in range(n):
        s=i/SR; ff=f*(1 if not f0 else (f0/f)**(1-min(1,s/.045))); p=(p+ff/SR)%1; q=(q+ff*2.01/SR)%1
        w=math.tanh(5*((2*p-1)+.5*(2*q-1))); k=1-math.exp(-2*math.pi*(700+1900*math.exp(-s*10))/SR)
        y+=k*(w-y); z+=k*(y-z); x.append((z*.75+.5*math.sin(2*math.pi*p))*vol*min(1,s/.003)*min(1,(d-s)/.01))
    put(t,x)
def arp(t,f,d,vol,fc):                            # racing synth
    n=int(d*SR); p=q=0; y=z=0; k=1-math.exp(-2*math.pi*fc/SR); x=[]
    for i in range(n):
        s=i/SR; p=(p+f/SR)%1; q=(q+f*1.007/SR)%1; w=(2*p-1+2*q-1)*.5*math.exp(-5*s/d*.5); y+=k*(w-y); z+=k*(y-z); x.append(z*vol*min(1,s/.002)*min(1,(d-s)/.008))
    put(t,x)
def theremin(t,f0,f,d,vol):                       # ufo
    n=int(d*SR); p=0; x=[]
    for i in range(n):
        s=i/SR; g=min(1,s/(d*.6)); ff=f0*(f/f0)**(g*g*(3-2*g))*(1+.018*math.sin(2*math.pi*6.2*s)); p+=2*math.pi*ff/SR
        x.append(vol*(math.sin(p)+.18*math.sin(2*p))*min(1,s/.15)*min(1,(d-s)/.25))
    put(t,x); put(t+.25,[v*.3 for v in x])
def koor(t,fs,d,vol,hoog=0):                      # dark choir
    for f in fs: ahh(t,f,d,vol); ahh(t+.012,f*1.006,d,vol*.6)
    if hoog: ahh(t+.02,fs[-1]*2,d,vol*hoog)
def tremolo(t,f,d,vol,f0=None):                   # dramatic picked guitar
    n=int(d*SR); st=STEP/2; x=amp(t,[f],d,0,4,0,f0,0,3000) 
    put(t,[v for v in x])
MORSE={'K':'-.-','L':'.-..','A':'.-','U':'..-','S':'...'}
def morse(woord,t,u,vol):
    for ch in woord:
        for m in MORSE[ch]: d=u*(3 if m=='-' else 1); tone(t,988,d,vol,'sin'); tone(t,988,d,vol*.25,'sq',2400); t+=d+u
        t+=2*u
    return t
CH={'Dm':'D4 F4 A4','Gm':'D4 G4 A#4','A#':'D4 F4 A#4','A':'C#4 E4 A4','F':'C4 F4 A4','D#':'D#4 G4 A#4','C':'C4 E4 G4'}
RT={'Dm':'D2','Gm':'G1','A#':'A#1','A':'A1','F':'F1','D#':'D#2','C':'C2'}
PAT=[0,1,2,3,2,1,4,2,3,1,2,4,3,2,1,2]
bas1=bars("""D2 . D2 D2 . D3 C3 . A2 . D2 F2 . G2 A2 . | D2 . D2 D2 . D3 F3 . E3 . C3 A2 . G2 F2 . |
 D2 . D2 D2 . D3 C3 . A2 . D2 F2 . G2 A2 . | A#1 . A#1 A#2 . F2 A1 . A1 A2 . E2 G2 . E2 .""")
gitaar=bars("""A4 - - - - - D5 - - - F5 - E5 - D5 - | C5 - - - - - A4 - - - - - . . A4 A#4 |
 A4 - - - - - D5 - - - G5 - F5 - E5 - | F5 - - - - - E5 - - - - - - - . . |
 A5 - - - - - G5 - - - F5 - E5 - F5 - | G5 - - - - - F5 - D5 - - - - - . . |
 F5 - - - E5 - D5 - A#4 - - - D5 - F5 - | E5 - - - - - D5 - E5 - F5 - G5 - - - |""".rstrip('|'))
zang=bars("""D5 - - - - - F5 - - - - - A5 - - - | A#5 - - - - - A5 - G5 - - - - - - - |
 F5 - - - - - A#5 - - - - - D6 - - - | C#6 - - - - - - - A5 - - - - - - - |
 D6 - - - - - C6 - - - - - A5 - - - | C6 - - - - - A5 - F5 - - - - - - - |
 G5 - - - - - A#5 - - - - - D#6 - - - | D6 - - - - - C#6 - - - - - E6 - - -""")
solo=bars("""D6 A5 F5 D6 A5 F5 D6 A5 F6 D6 A5 F6 D6 A5 F6 D6 | D6 A#5 G5 D6 A#5 G5 D6 A#5 G6 D6 A#5 G6 D6 A#5 G6 D6 |
 F6 D6 A#5 F6 D6 A#5 F6 D6 A#5 D6 F6 D6 A#5 F5 A#5 D6 | E6 C#6 A5 E6 C#6 A5 E6 C#6 A5 C#6 E6 G6 - - F6 E6 |
 F6 E6 D6 A5 D6 E6 F6 - A6 G6 F6 E6 D6 E6 F6 G6 | A6 F6 C6 A6 F6 C6 A6 F6 C6 F6 A6 - G6 F6 E6 F6 |
 G6 D#6 A#5 G6 D#6 A#5 G6 D#6 A#5 D#6 G6 A#6 - A6 G6 F6 | E6 C#6 A5 C#6 E6 C#6 A5 C#6 E6 F6 G6 A6 - - - -""")
REF=['Dm','Gm','A#','A','Dm','F','D#','A']
P=['Dm','Dm','A#','A']+['Dm','Dm','Dm','A#']+['Dm','Dm','Dm','A#']*2+REF+['Dm','A#','D#','A']+REF
setup(len(P),0)
vorm=['i']*4+['b']*4+['v']*8+['r']*8+['s']*4+['e']*8
pad=lambda a,b:(['.']*(b*16)+a+['.']*L)[:L]
mix=lambda a,b:[x if x!='.' else y for x,y in zip(a,b)]
gt=pad(gitaar,8); zg=mix(pad(zang,16),pad(zang,28)); so=pad(solo,28); gp=None
morse('KLAUS',times[8],STEP*1.0,.16); morse('KLAUS',times[24*16+4],STEP*1.0,.18)
theremin(times[40],fq('D5'),fq('A5'),times[24]-times[0],.09); theremin(times[24*16+36],fq('A5'),fq('D6'),times[24]-times[0],.12)
for i in range(L):
    b=i//16; k=i%16; t=times[i]; w=vorm[b]; c=[fq(m) for m in CH[P[b]].split()]; r=fq(RT[P[b]])
    # the racing arpeggio never stops
    nt=[c[0],c[1],c[2],c[0]*2,c[1]*2][PAT[k]]*(2 if w in 're' else 1)
    op={'i':500+1500*i/64,'b':2000,'v':1500,'r':3200,'s':500+2200*(i-384)/64 if w=='s' else 0,'e':3600}[w]
    arp(t,nt,STEP*1.15,{'i':.30,'b':.22,'v':.19,'r':.15,'s':.30,'e':.11}[w],op)
    # ticking clock
    if w in 'is' and k%4==0: tone(t,2100 if k%8==0 else 1600,.03,.20,'tri'); noise(t,.015,.10)
    if w in 'bv':
        n=bas1[(b%4)*16+k]
        if n!='.': fuzz(t,fq(n),STEP*1.9,.34,fq(n)*.8 if k==5 else None)
    if w in 're':
        f=r*2 if k%4==2 or k in(7,15) else r
        if k%2==0 or k in (7,15): fuzz(t,f if f>50 else f*2,STEP*1.6,.33)
        if k in (0,6,12): amp(t,[c[0]/2,c[0]/2*1.498,c[0]] if P[b]!='A' else [fq('A2'),fq('E3'),fq('A3')],STEP*(5.6 if k<12 else 3.8),.24,3.2,body=2800)
        if k==0: koor(t,c,STEP*15.7,.075,.5)
    if w in 'is' and k==0: koor(t,[f/2 for f in c],STEP*15.7,.06+.05*(b%4)/3)
    f=fq(gt[i])
    if f: d=dur(gt,i); x=amp(t,[f,f*1.003],d*1.02,.22,2.6,0,gp,1,3000); put(t+3*STEP,[v*.30 for v in x]); gp=f if d<STEP*3 else None
    f=fq(zg[i])
    if f:
        d=dur(zg,i)*.98; ahh(t,f,d,.26 if w=='r' else .17); ahh(t+.02,f/2,d,.16)
    f=fq(so[i])
    if f: x=amp(t,[f],dur(so,i)*1.02,.17,5,0,None,1,3400); put(t+3*STEP,[v*.22 for v in x])
    # drums: driving disco-rock
    if w in 'bvre':
        if k%4==0: kick(t,.58)
        if k in (4,12): snare(t,.34,.22)
        if k%4==2: noise(t,.07,.15)
        elif k%2: noise(t,.02,.05)
        if w in 're' and k in (10,): kick(t,.40)
        if b in (4,8,16,20,28,32) and k==0: noise(t,1.4,.26)
        if b in (7,15,19,23,31,35) and k>=8: h=(240,240,200,200,160,160,120,120)[k-8]; tone(t,h,.13,.38,'sin',fe=h*.55); snare(t,.12)
    if w=='i' and b==3 and k>=8: snare(t,.07+.03*(k-8))
    if w=='s':
        if b>=26 and (k%4==0 or b==27 and k%2==0): kick(t,.30+.1*(b-25))
        if b==27: snare(t,.05+.017*k)
t=times[-1]
amp(t,[fq(m) for m in 'D3 A3 D4 F4'.split()],3,.28,3.2); fuzz(t,fq('D2'),2.4,.34); kick(t,.6); snare(t,.4,.8); noise(t,2,.28); koor(t,[fq(m) for m in 'D4 F4 A4'.split()],3,.09,.5)
theremin(t+.2,fq('D6'),fq('D4'),2.8,.10)
save('davos-preview.wav',dict(intro=0,bas=4,gitaar=8,refrein=16,stilte=24,solo=28))
