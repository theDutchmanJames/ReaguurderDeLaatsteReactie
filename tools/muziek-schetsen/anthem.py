import math, random, struct, wave, re, json
SR=22050; BPM=122; STEP=60/BPM/4
N={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def fq(n):
    m=re.match(r'^([A-G]#?)(\d)$',n)
    return 440*2**((12*(int(m[2])+1)+N[m[1]]-69)/12) if m else None


# 16 sixteenths per bar, D major. Original riffs.
def bars(t):
    r=[x.split() for x in t.strip().split('|')]; assert all(len(x)==16 for x in r),[len(x) for x in r]; return sum(r,[])
E=['.']*16
OS={'D':'D5 A4 F#5 D5 A5 F#5 E5 A4 D5 F#5 A4 E5 D5 A5 F#5 A4','G':'D5 B4 G5 D5 B5 G5 A5 B4 D5 G5 B4 A5 D5 B5 G5 B4',
    'Bm':'D5 B4 F#5 D5 B5 F#5 E5 B4 D5 F#5 B4 E5 D5 B5 F#5 B4','A':'C#5 A4 E5 C#5 A5 E5 F#5 A4 C#5 E5 A4 F#5 C#5 A5 E5 A4','Em':'E5 B4 G5 E5 B5 G5 F#5 B4 E5 G5 B4 F#5 E5 B5 G5 B4'}
RT={'D':('D2','D3'),'G':('G2','G3'),'Bm':('B2','B3'),'A':('A2','A3'),'Em':('E2','E3')}
P1='DDDD'; P2=['D','Bm','G','A']; P3=['D','G','Bm','A','D','Em','G','A']; P4=['A','A']; P5=['D','D','G','A','D','D','Em','A']
leadV=bars("""F#5 - - - A5 - - - - - F#5 - E5 - D5 - | B4 - - - D5 - - - G5 - - - - - . . |
 F#5 - - - B5 - - - A5 - F#5 - D5 - F#5 - | E5 - - - - - - - . . A4 - C#5 - E5 - |
 A5 - - - D6 - - - - - C#6 - B5 - A5 - | G5 - - - B5 - - - E5 - - - . . F#5 - |
 G5 - A5 - B5 - - - D6 - - - B5 - G5 - | A5 - - - - - - - C#6 - - - E6 - - -""")
jig=bars("""D6 - A5 F#5 A5 D6 F#6 - E6 D6 C#6 B5 A5 - F#5 A5 | D6 - A5 F#5 A5 D6 E6 - F#6 E6 D6 B5 A5 - A5 C#6 |
 B5 - G5 B5 D6 - B5 G5 A5 B5 D6 B5 G5 - E5 G5 | A5 - C#6 E6 C#6 A5 E5 A5 C#6 - B5 A5 G5 F#5 E5 C#5 |
 D5 F#5 A5 D6 F#6 - D6 A5 B5 C#6 D6 E6 F#6 - D6 - | A5 D6 F#6 D6 A5 D6 F#6 D6 A5 F#5 D5 F#5 A5 - D6 - |
 G6 - E6 B5 E6 G6 F#6 E6 D6 B5 G5 B5 E6 - D6 B5 | C#6 E6 A6 E6 C#6 A5 C#6 E6 A6 - - - E6 - - -""")
lead=E*8+leadV+E*2+jig
org=sum([OS[c].split() for c in list(P1)+P2+P3+P4+P5],[])
hit=lambda c:(RT[c][1]+' '+'- '*15).split()                                   # one huge ringing chord
riff=lambda c:(RT[c][1]+' - - - - . '+RT[c][1]+' - . . '+RT[c][1]+' - - - '+RT[c][1]+' -').split()
pw=E*4+sum([hit(c) for c in P2],[])+sum([riff(c) for c in P3],[])+sum([hit(c) for c in P4],[])+sum([riff(c) for c in P5],[])
b1=lambda c:[RT[c][0],'.']*4+[RT[c][0],'.',RT[c][1],'.',RT[c][0],'.',RT[c][1],RT[c][0]]
bas=E*4+sum([hit(c) if 0 else (RT[c][0]+' '+'- '*15).split() for c in P2],[])+sum([b1(c) for c in P3],[])+E*2+sum([b1(c) for c in P5],[])
D=lambda t:bars(t)
# c crash, k kick, s snare, h hat, t/u/v toms high to low
fill="s s t t u u v v s s t t u v u v"; beat="k . h . s . h k k . h k s . h ."; cb="c . h . s . h k k . h k s . h ."
dr=E*3+D(". . . . . . . . . . . . s . s s")+D("c . . . . . . . . . . . . . . .")+D("c . . . . . . . . . t t u u v v")+D("c . . . . . . . . . . . . . . .")+D("c . . . s . t . u . v . "+"s s s s")
dr+=D(cb)+D(beat)+D(beat)+D(fill)+D(cb)+D(beat)+D(beat)+D("s . s t t . t u u . u v s s s s")
dr+=D("c . . s s t . . u u v . . s t u")+D("s s s s t t t t u u u u v v v v")
dr+=(D(cb)+D(beat)+D(beat)+D(fill))+(D(cb)+D(beat)+D(beat)+D(fill))
L=len(lead); assert L==len(bas)==len(org)==len(pw)==len(dr)==26*16,[len(x) for x in (lead,bas,org,pw,dr)]
# the jig speeds up bit by bit
J=18*16; times=[0.05]
for i in range(L): times.append(times[-1]+(STEP if i<J else STEP/(1+.38*(i-J)/(L-J))))
TOTAL=times[-1]; out=[0.0]*int((TOTAL+3.2)*SR)
json.dump(dict(bpm=BPM*2,lead=lead,bas=bas,orgel=org,kracht=pw,drums=dr,jig=J),open('anthem.json','w'))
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


def crash(t,d=1.3,vol=.22):
    o=int(t*SR); p=0
    for j in range(int(d*SR)):
        r=random.uniform(-1,1); v=r-p; p=r
        if o+j<len(out): out[o+j]+=v*.6*vol*math.exp(-3.2*j/SR/d)
def dur(a,i):
    n=1
    while i+n<L and a[i+n]=='-': n+=1
    return times[i+n]-times[i]
for i in range(L):
    t=times[i]; st=times[i+1]-t; band=i>=64; J2=i>=J
    f=fq(org[i]); v=.05+.10*min(1,i/40) if not band else .085
    tone(t,f,st*1.4,v,'sq',3200)
    if not band or J2: tone(t+2*st,f,st,v*.35,'sq',1800)      # bubbling echo
    f=fq(lead[i])
    if f:
        d=dur(lead,i)*.97
        if J2: tone(t,f,d,.17,'sq',5200,vib=5); tone(t,f*1.004,d,.07,'sq',4000)   # fiddle
        else: tone(t,f,d,.21,'sq',4000,vib=3)
    f=fq(bas[i])
    if f: tone(t,f,dur(bas,i)*.95,.42,'tri')
    f=fq(pw[i])
    if f:
        d=dur(pw,i)*.98
        for m,v in ((1,.15),(1.5,.13),(2,.10),(3,.04)): tone(t,f*m,d,v,'sq',2600)
    k=dr[i]
    if k in 'kc': tone(t,150,.12,.5,'sin',fe=45)
    if k=='c': crash(t)
    if k=='s': noise(t,.11,.34)
    if k=='h': noise(t,.03,.10)
    if k in 'tuv': h={'t':260,'u':190,'v':130}[k]; tone(t,h,.14,.42,'sin',fe=h*.5); noise(t,.03,.08)
t=times[-1]                                                  # final chord
for m,v in ((1,.16),(1.5,.13),(2,.11),(4,.06)): tone(t,fq('D3')*m,2.6,v,'sq',2600)
tone(t,fq('D2'),2.4,.42,'tri'); crash(t,2.2,.3); tone(t,150,.12,.5,'sin',fe=45)
pk=max(map(abs,out)); n=len(out); fade=int(.5*SR)
with wave.open('anthem-preview.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.9*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
at=lambda b:round(times[b*16],1)
rms=lambda a,b:round((sum(v*v for v in out[int(a*SR):int(b*SR)])/((b-a)*SR))**.5/pk,3)
print('seconds',round(n/SR,1),'chords',at(4),'band',at(8),'drum break',at(16),'jig',at(18),'final chord',round(times[-1],1),'levels',rms(3,7),rms(9,15),rms(17,30),rms(36,46))
