import math, random, struct, wave, re, json
SR=22050; BPM=150; STEP=60/BPM/4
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

# E minor (dorian), original
CH={'Em':'E3 B3 E4 G4','G':'G3 B3 D4 G4','A':'A3 C#4 E4 A4','C':'G3 C4 E4 G4','D':'A3 D4 F#4 A4','Am':'A3 C4 E4 A4','B':'F#3 B3 D#4 F#4'}
BR={'Em':('E2','B2','D3'),'G':('G2','D3','E3'),'A':('A2','E3','F#3'),'C':('C3','G2','A2'),'D':('D3','A2','B2'),'Am':('A2','E3','G3'),'B':('B2','F#2','A2')}
theme=bars("""B5 - - A5 B5 - D6 - B5 - A5 G5 E5 - - - | G5 - A5 - B5 - - G5 A5 - G5 - D5 - - - |
 E5 - - F#5 A5 - C#6 - B5 - A5 F#5 E5 - F#5 A5 | G5 - - - E5 - - - C5 - D5 - E5 - G5 - |
 B5 - - A5 B5 - D6 - E6 - D6 B5 A5 - G5 A5 | F#5 - A5 - D6 - - A5 B5 - A5 - F#5 - D5 - |
 E5 - G5 - A5 - C6 - B5 - A5 - G5 - E5 - | F#5 - - - D#5 - F#5 - B5 - - - - - . .""")
koor=bars("""E5 - - - - - - - D5 - - - - - B4 - | C5 - - - - - - - E5 - - - - - - - |
 D5 - - - - - - - F#5 - - - - - A5 - | G5 - - - - - F#5 - E5 - - - - - - - |
 G5 - - - - - - - A5 - - - - - B5 - | A5 - - - - - - - G5 - - - E5 - - - |
 F#5 - - - - - - - E5 - - - - - - - | D#5 - - - - - - - F#5 - - - - - - -""")
tegen=bars(""". . . . . . . . . . . . . . . . | . . . . . . . . G5 A5 B5 C6 D6 E6 - - |
 . . . . . . . . . . . . . . . . | . . . . . . . . B5 A5 G5 A5 B5 D6 E6 - |
 . . . . . . . . . . . . . . . . | . . . . . . . . E6 C6 A5 C6 E6 - G6 - |
 . . . . . . . . . . . . . . . . | F#6 D#6 B5 D#6 F#6 D#6 B5 A5 F#5 A5 B5 D#6 F#6 - - -""")
solo=bars("""E5 G5 B5 G5 E5 G5 B5 D6 E6 - D6 B5 A5 G5 A5 B5 | C#6 - A5 C#6 E6 C#6 A5 G5 A5 B5 C#6 E6 - - . . |
 E6 D6 B5 D6 B5 A5 B5 A5 G5 A5 G5 E5 D5 E5 G5 A5 | B5 D6 G6 - - - F#6 E6 D6 B5 D6 - - - . . |
 C6 E6 C6 G5 C6 E6 C6 G5 A5 B5 C6 D6 E6 - G6 E6 | F#6 D6 A5 D6 F#6 D6 A5 D6 E6 F#6 E6 D6 A5 - B5 A5 |
 C6 . C6 B5 A5 . A5 G5 E5 . E5 G5 A5 C6 D6 E6 | D#6 F#6 D#6 B5 A5 B5 D#6 F#6 B6 - - - - - - -""")
P=['Em','Em']+['Em','G','A','C','Em','D','Am','B']+['Em','C','D','Em','G','Am','D','B']+['Em','A','Em','G','C','D','Am','B']+['Em','G','A','C','Em','D','Am','B']
setup(len(P),0)
pad=lambda a,b:['.']*(b*16)+a+['.']*(L-b*16-len(a))
mix=lambda a,b:[x if x!='.' else y for x,y in zip(a,b)]
fl=mix(mix(mix(pad(theme,2),pad(tegen,10)),pad(solo,18)),pad(theme,26)); st=mix(pad(koor,10),pad(koor[:0]+['.']*0,0)) 
json.dump(dict(bpm=BPM*2,fluit=fl,strijkers=st,akkoorden=P),open('moody.json','w'))
SC=['E','F#','G','A','B','C#','D']
for i in range(L):
    b=i//16; k=i%16; t=times[i]; c=CH[P[b]].split(); r,q5,x=BR[P[b]]
    kr=10<=b<18; so=18<=b<26; fin=b>=26
    if k%4!=1:                                              # galloping acoustic guitar: dum-da-da
        for j,m in enumerate(c if k%4==0 else c[::-1][:3]): tone(t+j*.004,fq(m),.16 if k%4==0 else .09,.085 if k%4==0 else .05,'sq',2600)
    if k%2==0: f=fq((r,r,q5,r,r,q5,x,q5)[k//2]); tone(t,f,STEP*1.9,.40,'tri')
    f=fq(fl[i])
    if f:
        d=dur(fl,i)*.97; flute(t,f,d,.27,flutter=(so and d>.55) or (b==17 and k==12))
        if fin:
            g=below(fl[i],SC)
            if g: flute(t+.008,g,d,.14)
    f=fq(st[i])
    if f: d=dur(st,i); tron(t,f,d,.24); tron(t,f/2,d,.15)
    if (kr or fin) and k==0:
        for m in c[1:]: tron(t,fq(m),STEP*16,.075)
    if b>=1 or k>=12:
        if k in (0,6,8): tone(t,145,.10,.42,'sin',fe=48)
        if k in (4,12): noise(t,.10,.27)
        if k%2==0: noise(t,.03,.085)
        if b in (9,17,25) and k>=8: h=(260,230,200,180,160,140,120,105)[k-8]; tone(t,h,.12,.34,'sin',fe=h*.55)
        if b in (2,10,18,26) and k==0: noise(t,1.1,.2)
t=times[-1]
for m in 'E3 B3 E4 G4 B4'.split(): tron(t,fq(m),2.8,.13)
flute(t,fq('E6'),2.4,.24); tone(t,fq('E2'),2.4,.42,'tri'); noise(t,1.4,.22); tone(t,145,.12,.5,'sin',fe=45)
save('moody-preview.wav',dict(gallop=0,theme=2,strings=10,solo=18,finale=26))
