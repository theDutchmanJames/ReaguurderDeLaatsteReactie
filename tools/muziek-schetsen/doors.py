import math, random, struct, wave, re, json
SR=22050; BPM=118; STEP=60/BPM/4
N={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def fq(n):
    m=re.match(r'^([A-G]#?)(\d)$',n)
    return 440*2**((12*(int(m[2])+1)+N[m[1]]-69)/12) if m else None


# 16 sixteenths per bar, G minor. Original riffs. (A# = Bb, D# = Eb)
def bars(t):
    r=[x.split() for x in t.strip().split('|')]; assert all(len(x)==16 for x in r),[len(x) for x in r]; return sum(r,[])
E=['.']*16
CH={'Gm':'G3 A#3 D4','C':'G3 C4 E4','D#':'G3 A#3 D#4','F':'A3 C4 F4','D':'F#3 A3 D4','Cm':'G3 C4 D#4'}
BA={'Gm':'G2 . . G2 A#2 . D3 . . F3 . D3 C3 . A#2 .','C':'C3 . . C3 E3 . G3 . . A3 . G3 E3 . D3 .','D#':'D#3 . . D#3 G2 . A#2 . . D#3 . D3 C3 . A#2 .',
    'F':'F2 . . F2 A2 . C3 . . D#3 . C3 A2 . G2 .','D':'D3 . . D3 C3 . A2 . . D3 . C3 A2 . F#2 .','Cm':'C3 . . C3 D#3 . G3 . . A#3 . G3 D#3 . D3 .'}
theme=bars("""D4 F4 G4 A#4 C5 - A#4 G4 F4 G4 A#4 - . . G4 A#4 | C5 - A#4 A4 G4 A4 E4 - G4 A4 C5 D5 E5 - - - |
 G5 F5 D5 C5 A#4 C5 D5 - G5 F5 D5 C5 A#4 G4 F4 - | E4 G4 A#4 C5 - A#4 G4 E4 G4 A4 C5 D5 - - . . |
 D#5 G5 D#5 A#4 D#5 G5 D#5 A#4 D5 D#5 G5 A#5 - G5 F5 D#5 | F5 A5 F5 C5 F5 A5 F5 C5 D#5 F5 A5 C6 - - A5 F5 |
 A#5 . A#5 . G5 . G5 . D5 . D5 . A#4 C5 D5 F5 | F#5 D5 A4 D5 F#5 A5 C6 A5 F#5 - D5 - . C5 D5 F5""")
solo=bars("""G4 A#4 C5 D5 F5 - D5 C5 A#4 C5 D5 - . . D5 F5 | G5 - F5 E5 D5 E5 C5 - A4 C5 D5 E5 G5 - - - |
 A#5 A5 G5 F5 D5 F5 G5 - A#5 A5 G5 F5 D5 C5 A#4 - | C5 E5 G5 A#5 - G5 E5 C5 D5 E5 G5 A5 - - . . |
 G5 A#5 G5 D#5 G5 A#5 G5 D#5 F5 G5 A#5 C6 - A#5 G5 F5 | A5 C6 A5 F5 A5 C6 A5 F5 G5 A5 C6 D6 - - C6 A5 |
 D6 . D6 . A#5 . A#5 . G5 . G5 . D5 F5 G5 A#5 | A5 F#5 D5 F#5 A5 C6 D#6 C6 D6 - - - - - - -""")
snake=bars("""G4 - - - - - - - A#4 - - - - - A4 - | F#4 - - - - - - - - - - - . . . . |
 G4 - - - - - - - C5 - - - - - A#4 - | D5 - - - - - - - - - - - - - - -""")
P=['Gm','C']+['Gm','C','Gm','C','D#','F','Gm','D']*2+['Gm','D','Cm','D']+['D','D']+['Gm','C','D#','D']
lead=E+bars('. . . . . . . . G3 A#3 C4 C#4 D4 - C4 A#3')+theme+solo+E*4+bars("D4 D#4 F#4 G4 A4 G4 F#4 D#4 F#4 G4 A4 A#4 C5 A#4 A4 F#4 | A4 A#4 C5 D5 D#5 D5 C5 A5 F#5 G5 A5 C6 D6 C6 D6 D#6")+solo[:32]+solo[64:80]+bars("A5 F#5 D5 F#5 A5 C6 D#6 C6 D6 C6 A5 F#5 D5 F#5 A5 C6")
slide=['.']*(18*16)+snake+['.']*(6*16)
bas=sum([BA[c].split() for c in P],[])
stab='x . . . . . x - . . x . . . . .'.split(); soft='. . . . x . . . . . . . x . . .'.split()
n0,n1,n2,n3=18,22,24,28
st=stab*2+stab*16+['.']*64+['x','.']*16+stab*4
bossa='k . r h . h r k k . r h r h . h'.split(); hard='k h r h s h r k k h r h s h s h'.split()
dr=(['c']+hard[1:])+hard[:12]+list('ssss')+(['c']+hard[1:])+hard*6+hard[:8]+list('s.s.ssss')+(['c']+hard[1:])+hard*7+'z . . . r . . . z . . . r . . .'.split()*4+'k . s . k . s . k . s . k . s .'.split()+'k s k s k s k s s s s s s s s s'.split()+hard*4
L=len(lead); assert L==len(bas)==len(st)==len(dr)==len(slide)==n3*16,[len(x) for x in (lead,bas,st,dr,slide)]
json.dump(dict(bpm=BPM*2,lead=lead,bas=bas,akkoorden=P,stab=st,slide=slide,drums=dr),open('doors3.json','w'))
SW=.10                                        # a touch of swing
times=[.05+(i+(SW if i%2 else 0))*STEP for i in range(L+1)]
TOTAL=times[-1]; out=[0.0]*int((TOTAL+3.5)*SR)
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


def organ(t,f,d,vol,leslie=6.2):              # thin sixties combo organ: sustained, wobbling, with key click
    n=int(d*SR); o=int(t*SR); p=[0,0,0]
    x=[]
    for i in range(n):
        s=i/SR; w=1+.004*math.sin(2*math.pi*leslie*(t+s)); v=0
        for j,(m,a) in enumerate(((1,.55),(2,.30),(4,.15))):
            p[j]=(p[j]+f*m*w/SR)%1; v+=a*(1 if p[j]<.5 else -1)
        x.append(v*vol*(1+.18*math.sin(2*math.pi*leslie*(t+s)))*min(1,s/.004)*min(1,(d-s)/.015))
    for i,v in enumerate(lp(x,3000)):
        if o+i<len(out): out[o+i]+=v
def glide(t,f0,f,d,vol):                      # bottleneck guitar: slides into the note
    n=int(d*SR); o=int(t*SR); p=0; x=[]
    for i in range(n):
        s=i/SR; k=min(1,s/.22); ff=f0*(f/f0)**k*(1+.010*math.sin(2*math.pi*5.5*s)*k); p=(p+ff/SR)%1
        x.append((1 if p<.3 else -1)*vol*min(1,s/.02)*math.exp(-1.3*s/d)*min(1,(d-s)/.05))
    for r,(dl,g) in enumerate(((0,1),(.33,.4),(.66,.18))):
        q=o+int(dl*SR)
        for i,v in enumerate(lp(x,2200)):
            if q+i<len(out): out[q+i]+=v*g
def dur(a,i):
    n=1
    while i+n<L and a[i+n]=='-': n+=1
    return times[i+n]-times[i]
prev=fq('D4')
for i in range(L):
    b=i//16; t=times[i]; calm=n0<=b<n1; build=n1<=b<n2; big=b>=2 and not calm
    f=fq(lead[i])
    if f:
        d=dur(lead,i)*.96; v=.20 if not build else .10+.10*(i-n1*16)/32
        organ(t,f,d,v)
        if b>=n2: organ(t,f*2,d,.07)
    f=fq(slide[i])
    if f: glide(t,prev,f,dur(slide,i),.11); prev=f
    f=fq(bas[i])
    if f: tone(t,f,STEP*1.7,.46 if not calm else .27,'tri'); tone(t,f,STEP*.9,.06,'sq',900)
    if st[i]=='x':
        for m in CH[P[b]].split(): organ(t,fq(m),STEP*(1.8 if not build else 1.2),.055 if big or build else .045)
    k=dr[i]
    if k=='c': noise(t,1.1,.20)
    if k in 'kc': tone(t,140,.12,.45 if not calm else .25,'sin',fe=45)
    if k=='s': noise(t,.11,.30 if not build else .12+.2*(i-n1*16)/32)
    if k=='h': noise(t,.03,.08)
    if k=='r': tone(t,1700,.03,.16,'tri'); noise(t,.02,.12)          # rimshot
    if k=='z':                                                       # rattlesnake shaker
        for j in range(9): noise(t+j*.035,.03,.03+.012*j)
t=times[-1]
for m in ('G2','G3','A#3','D4','G4'): organ(t,fq(m),2.4,.09)
tone(t,fq('G2'),2.4,.42,'tri'); noise(t,1.2,.2); tone(t,140,.12,.5,'sin',fe=45)
pk=max(map(abs,out)); n=len(out); fade=int(.6*SR)
with wave.open('doors-preview-v3.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.9*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
at=lambda b:round(times[b*16],1)
rms=lambda a,b:round((sum(v*v for v in out[int(at(a)*SR):int(at(b)*SR)])/((at(b)-at(a))*SR))**.5/pk,3)
print('seconds',round(n/SR,1),'theme',at(2),'solo',at(10),'calm',at(18),'build',at(22),'return',at(24),'end',round(t,1),'levels',rms(0,2),rms(2,10),rms(10,18),rms(18,22),rms(22,24),rms(24,28))
