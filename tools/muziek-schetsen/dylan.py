import math, random, struct, wave, re, json
SR=22050; BPM=108; STEP=60/BPM/4
N={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def fq(n):
    m=re.match(r'^([A-G]#?)(\d)$',n)
    return 440*2**((12*(int(m[2])+1)+N[m[1]]-69)/12) if m else None


# 16 sixteenths per bar, A major with a bluesy G. Original tune.
def bars(t):
    r=[x.split() for x in t.strip().split('|')]; assert all(len(x)==16 for x in r),[len(x) for x in r]; return sum(r,[])
E=['.']*16
CH={'A':'A3 C#4 E4 A4','D':'A3 D4 F#4 A4','E':'G#3 B3 E4 G#4','F#m':'A3 C#4 F#4 A4','G':'B3 D4 G4 B4','Bm':'B3 D4 F#4 B4'}
BA={'A':('A2','E2'),'D':('D3','A2'),'E':('E2','B2'),'F#m':('F#2','C#3'),'G':('G2','D3'),'Bm':('B2','F#2')}
intro=bars("""E5 - - C#5 E5 - F#5 - E5 - C#5 - A4 - - - | . . B4 C#5 D5 - F#5 - E5 - D5 - B4 - - - |
 A5 - - F#5 A5 - B5 - A5 - F#5 - E5 - C#5 - | B4 - - - C#5 - B4 - A4 - - - - - . .""")
# the "voice": talks on one or two notes, then drops off at the end of the line
verse=bars(""". . C#5 C#5 C#5 . C#5 B4 C#5 - E5 - C#5 - A4 - | . . D5 D5 D5 . D5 C#5 B4 - - - A4 - F#4 - |
 . . C#5 C#5 C#5 C#5 C#5 B4 C#5 - F#5 - E5 - C#5 - | B4 - - - - - . . . . E4 F#4 A4 - B4 - |
 . . C#5 C#5 C#5 . E5 E5 F#5 - E5 - C#5 - A4 - | . . D5 D5 D5 D5 D5 E5 F#5 - - - D5 - B4 - |
 . . E5 E5 E5 . E5 D5 C#5 - B4 - A4 - F#4 - | B4 - - - G#4 - - - E4 - - - . . E5 F#5""")
refr=bars("""A5 - - - - - F#5 - E5 - - - C#5 - E5 - | G5 - - - F#5 - D5 - B4 - - - D5 - E5 - |
 F#5 - - - - - E5 - C#5 - B4 - A4 - B4 - | C#5 - B4 - A4 - - - - - - - . . . .""")
harp=bars("""E5 - - - - - G5 - E5 - D5 - C#5 - A4 - | C#5 E5 A5 - - - A5 B5 A5 - F#5 - E5 - - - |
 F#5 - A5 - D6 - - - B5 - A5 - F#5 - A5 - | G5 - - - E5 - C#5 - E5 - - - - - . . |
 C#6 - - - - - B5 - A5 - F#5 - A5 - C#6 - | D6 - - - B5 - A5 - F#5 - A5 - B5 - - - |
 A5 B5 A5 F#5 E5 - C#5 - D5 - F#5 - A5 - F#5 - | E5 - - - G#5 - - - B5 - - - - - . .""")
P=['A','D','A','E']+['A','D','F#m','E','A','Bm','D','E']+['A','G','D','A']+['A','A','D','A','F#m','D','D','E']+['A','G','D','A']
L=len(P)*16
pad=lambda a,before:['.']*(before*16)+a+['.']*(L-before*16-len(a))
v=pad(verse+refr,4); v2=pad(refr,24); v=[a if a!='.' else b for a,b in zip(v,v2)]
h=[a if a!='.' else b for a,b in zip(pad(intro,0),pad(harp,16))]
json.dump(dict(bpm=BPM*2,stem=v,harmonica=h,akkoorden=P),open('dylan.json','w'))
SW=.14; times=[.05+(i+(SW if i%2 else 0))*STEP for i in range(L+1)]
for j,x in enumerate((.0,.1,.3,.7,1.3)): times[L-4+j]+=x*STEP*2      # slows down at the very end
TOTAL=times[-1]; out=[0.0]*int((TOTAL+4)*SR)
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
def pluck(t,f,d,vol):                             # steel string: bright attack, long ring
    n=int(d*SR); p=q=0; x=[]
    for i in range(n):
        s=i/SR; p=(p+f/SR)%1; q=(q+f*2.003/SR)%1
        x.append(vol*(math.exp(-3.2*s)*(4*abs(p-.5)-1)+.35*math.exp(-11*s)*(1 if q<.5 else -1))*min(1,s/.002)*min(1,(d-s)/.02))
    put(t,x)
def reed(t,f,d,vol,bend=True,wah=5.2):            # harmonica: bends up into the note, breathy hand tremolo
    n=int(d*SR); p=q=0; y=0; x=[]
    for i in range(n):
        s=i/SR; ff=f*(1-.045*math.exp(-s*16) if bend else 1); p=(p+ff/SR)%1; q=(q+ff*1.006/SR)%1
        w=math.sin(2*math.pi*wah*s)*min(1,s/.3); w0=(1 if p<.28 else -.39)+.6*(1 if q<.28 else -.39)
        k=1-math.exp(-2*math.pi*(2300+900*w)/SR); y+=k*(w0+random.uniform(-.10,.10)-y)
        x.append(y*vol*(1+.22*w)*min(1,s/.03)*min(1,(d-s)/.04))
    put(t,x)
def voice(t,f,d,vol,drop):                        # nasal singer: scoops in, slides off at the end
    n=int(d*SR); p=0; b1=b2=0; x=[]
    for i in range(n):
        s=i/SR; ff=f*(1-.05*math.exp(-s*22))*(1+.006*math.sin(2*math.pi*5.3*s)*min(1,s/.25))
        if drop: ff*=1-.11*max(0,(s/d-.55)/.45)**1.5
        p=(p+ff/SR)%1; w=(1 if p<.18 else -.22)
        g=2*math.sin(math.pi*1350/SR); b2+=g*b1; hi=w-b2-.42*b1; b1+=g*hi   # nose resonance
        x.append((.75*b1+.35*w)*vol*min(1,s/.015)*min(1,(d-s)/.03))
    put(t,x)
def dur(a,i):
    n=1
    while i+n<L and a[i+n]=='-': n+=1
    return times[i+n]-times[i],n
SC=['A','B','C#','D','E','F#','G#']
def below(nm,k=2):
    if nm[:-1] not in SC: return None
    j=SC.index(nm[:-1])-k; lo=(N[nm[:-1]]-N[SC[j]])%12; return fq(nm)*2**(-lo/12)
pick=[None,None,2,None,0,None,3,1]                # treble pattern between the thumb's bass notes
for i in range(L):
    b=i//16; k=i%16; t=times[i]; c=CH[P[b]].split(); r,q5=BA[P[b]]
    band=12<=b; big=12<=b<16 or b>=24; last=b==len(P)-1
    if not last or k<8:
        if k%4==0: pluck(t,fq((r,q5,r,q5)[k//4]),.55,.34)                # thumb
        x=pick[k%8]
        if x is not None and k%4: pluck(t,fq(c[x]),.8,.17)
        if k%8==3: pluck(t,fq(c[1 if k<8 else 2]),.5,.11)
        if big and k in (0,4,6,10,12,14):                              # strumming along
            for j,m in enumerate(c if k%4==0 else c[::-1]): pluck(t+j*.009,fq(m),.4,.085)
    f=fq(v[i])
    if f:
        d,n=dur(v,i); drop=n>=2 and (i+n>=L or v[i+n]=='.') 
        voice(t,f,d*.94,.30,drop)
        if b>=24: voice(t+.012,below(v[i]) or f,d*.94,.12,drop)
    f=fq(h[i])
    if f:
        d,n=dur(h,i); reed(t,f,d*.97,.135); g=below(h[i])
        if g and n>=2: reed(t+.01,g,d*.97,.075)
    if band and not (last and k>0):
        if k%8==0: tone(t,140,.12,.34,'sin',fe=45)
        if k%8==4: noise(t,.10,.22)
        if k%2==0: noise(t,.04,.07)                                       # tambourine
        if k%4==0: tone(t,fq((r,q5,r,q5)[k//4]),STEP*3.4,.26,'tri')
    if big and k in (0,8) and not last:                                # a wheezy organ behind the chorus
        for m in c[1:]: tone(t,fq(m)*2,STEP*8,.035,'sq',1800,vib=3)
t=times[-1]-STEP*5
for j,m in enumerate('A2 E3 A3 C#4 E4 A4'.split()): pluck(t+j*.06,fq(m),3,.2)
for m in ('A4','C#5','E5'): reed(t+.3,fq(m),2.3,.06,wah=4)
pk=max(map(abs,out)); n=len(out); fade=int(.8*SR)
with wave.open('dylan-preview.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.9*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
at=lambda b:round(times[b*16],1)
rms=lambda a,b:round((sum(v*v for v in out[int(at(a)*SR):int(at(b)*SR)])/((at(b)-at(a))*SR))**.5/pk,3)
print('seconds',round(n/SR,1),'verse',at(4),'chorus',at(12),'harp',at(16),'chorus2',at(24),'end',round(times[-1],1),'levels',rms(0,4),rms(4,12),rms(12,16),rms(16,24),rms(24,27))
