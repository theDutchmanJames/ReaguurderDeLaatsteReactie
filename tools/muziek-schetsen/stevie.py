import math, random, struct, wave, re, json
SR=22050; BPM=104; STEP=60/BPM/4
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

# C minor funk, original (A# = Bb, D# = Eb)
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
# two bars of each riff; x = muted scratch
claA=bars("""C4 x . D#4 F4 x A#3 . C4 x G4 x F4 D#4 x A#3 | x C4 . x D#4 F4 x F#4 G4 x A#4 x G4 x F4 D#4""")
claB=bars(""". . G4 . . A#4 . x . G4 . C5 . . A#4 . | . G4 . . A#4 . . C5 . . D#5 . C5 A#4 . x""")
basA=bars("""C2 . . . . C3 . A#2 . G2 . A#2 C3 . . B2 | C2 . . C2 . . D#2 . F2 . F#2 G2 . A#2 . B2""")
KB={'G#':('G#1','G#2','D#2'),'A#':('A#1','A#2','F2'),'Gm':('G2','G3','D3'),'C':('C2','C3','G2'),'Fm':('F2','F3','C3'),'G':('G2','G3','B2')}
KC={'G#':'C4 D#4 G4 A#4','A#':'D4 F4 G4 C5','Gm':'D4 F4 A#4','C':'A#3 D#4 G4 D5','Fm':'G#3 C4 D#4 G4','G':'B3 F4 G#4 D5'}
horn=bars(""". . . . . . . . . . . . . . . . | . . . . . . . . . . G5 . A#5 . C6 - |
 . . . . . . . . . . . . . . . . | . . . . C6 . . C6 . A#5 . G5 F5 D#5 C5 - |
 G5 - . . . . G5 . A#5 - . . . . . . | . . . . . . . . . . G5 . A#5 . C6 - |
 G5 - . . . . G5 . A#5 - . . . . . . | C5 D#5 F5 F#5 G5 . A#5 . C6 - - - - - - .""")
chor=bars("""D#5 - - G5 - - A#5 - - - G5 - D#5 F5 - - | F5 - - - D5 - F5 - A#5 - - - - - . . |
 A#5 - - D6 - - A#5 - G5 - - F5 - D5 - - | D#5 - - - - - D5 C5 - - - - . . . .""")
solo=bars("""G5 - - A#5 C6 - - - A#5 C6 D#6 - C6 - A#5 G5 | F5 F#5 G5 - - - D#5 F5 - D#5 C5 - - - . . |
 . . C5 D#5 F5 G5 A#5 C6 D6 - D#6 - D6 C6 A#5 - | C6 - - - G5 A#5 G5 F5 D#5 F5 G5 - - - - . |
 D#6 - - - D6 - C6 - A#5 - C6 G5 - - - - | F5 G5 A#5 D6 - - C6 A#5 F5 - G5 - A#5 - - - |
 D6 C6 A#5 G5 A#5 G5 F5 D5 F5 F#5 G5 A#5 C6 D6 F6 - | D#6 - - - - - D6 C6 - - - - A#5 B5 C6 D6""")
brk=bars("""C4 . D#4 F4 . G4 A#4 . C5 . A#4 G4 F4 D#4 F4 F#4 | G4 . G4 . F4 D#4 C4 . A#3 . C4 D#4 . F4 F#4 G4""")
P=['v']*2+['v']*8+['G#','A#','Gm','C']+['v']*4+['G#','A#','Gm','C']+['b']*2+['G#','A#','Gm','C']+['G#','G']
setup(len(P),.20)
pad=lambda a,b:(['.']*(b*16)+a+['.']*L)[:L]
mix=lambda a,b:[x if x!='.' else y for x,y in zip(a,b)]
end=bars("D#5 - F5 G5 - - A#5 - - C6 - D#6 - - - - | D6 - - - B5 - - G#5 - - G5 - F5 - D5 -")
mel=mix(mix(mix(pad(chor,10),pad(solo,14)),pad(chor,24)),pad(end,28)); hn=pad(horn,2)
json.dump(dict(bpm=BPM*2,melodie=mel,blazers=hn,clavinetA=claA,clavinetB=claB,bas=basA,breek=brk,vorm=P),open('stevie.json','w'))
SC=['C','D','D#','F','G','G#','A#']; prev=None
for i in range(L):
    b=i//16; k=i%16; t=times[i]; w=P[b]; j=i%32; vamp=w=='v'
    if vamp:
        a=claA[j]; lvl=.30 if not 14<=b<22 else .22
        if a=='x': clav(t,fq('C4'),.035,lvl*.5,.2)
        elif a!='.': clav(t,fq(a),STEP*1.5,lvl,.35+.65*abs(math.sin(i*.39)))
        if b>=4:
            a=claB[j]
            if a=='x': clav(t,fq('G4'),.03,.10,.3)
            elif a!='.': clav(t,fq(a),STEP*1.3,.17,.9,3200)
        if b>=1:
            n=basA[j]
            if n!='.': moog(t,fq(n),STEP*(1.9 if k else 2.8),.62,fq('A#1') if n=='C2' and j==0 and b>2 else None)
    elif w=='b':                                                  # break: everybody plays the same line
        n=brk[(b-22)*16+k]
        if n!='.': clav(t,fq(n),STEP*1.4,.30,.9); moog(t,fq(n)/4,STEP*1.3,.58); brass(t,fq(n)*2,STEP*1.1,.10)
    else:
        lo,hi,five=KB[w]; n={0:lo,3:lo,6:hi,8:five,11:lo,14:hi}.get(k)
        if n: moog(t,fq(n),STEP*2.2,.60)
        if k in (0,3,6,10,13):
            for m in KC[w].split(): clav(t,fq(m),STEP*(2.6 if k==0 else 1.2),.085,.6)
        if k==0:
            for m in KC[w].split(): organ(t,fq(m),STEP*15.5,.026,leslie=5,fc=1800)
        if b>=24 and k in (0,3,10):                                # horn stabs in the last chorus
            for m in KC[w].split()[1:]: brass(t,fq(m)*2,STEP*(2 if k==0 else 1.1),.07)
    f=fq(hn[i])
    if f:
        d=dur(hn,i); last=d>STEP*6
        for m,v in ((1,.17),(.749,.11),(.5,.10)): brass(t,f*m,d*.85,v,last)
    f=fq(mel[i])
    if f:
        harp(t,f,dur(mel,i)*.98,.17,prev); g=below(mel[i],SC); prev=f
        if g and b>=24: harp(t+.01,g,dur(mel,i)*.98,.08)
    elif mel[i]=='.': prev=None
    # drums: tight, with ghost notes and an open hat before the bar
    if w=='b' and k>=0:
        if brk[(b-22)*16+k]!='.' and k%2==0: tone(t,140,.11,.45,'sin',fe=45)
        noise(t,.02,.05)
        if b==23 and k>=12: noise(t,.09,.3)
    else:
        if k in (0,7,10) or (b%2 and k==3): tone(t,140,.12,.50,'sin',fe=45)
        if k in (4,12): noise(t,.12,.34); tone(t,210,.06,.16,'tri')
        if k in (6,9,15): noise(t,.03,.07)
        if b>=0: noise(t,.10 if k==14 else .022,.10 if k%2==0 else .055)
        if b in (2,10,14,24) and k==0: noise(t,1.0,.18)
        if b in (9,21) and k>=12: noise(t,.09,.26)
t=times[-1]
moog(t,fq('C2'),1.6,.62); tone(t,140,.12,.55,'sin',fe=45); noise(t,1.2,.22)
for m in 'A#3 D#4 G4 D5'.split(): clav(t,fq(m),1.2,.12,.9); brass(t,fq(m)*2,.9,.08,True)
harp(t,fq('C6'),1.5,.15)
save('stevie-preview.wav',dict(clav=0,groove=2,chorus=10,solo=14,breek=22,chorus2=24))
