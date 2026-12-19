import math, random, struct, wave, re, json
SR=22050; BPM=116; STEP=60/BPM/4
N={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def fq(n):
    m=re.match(r'^([A-G]#?)(\d)$',n)
    return 440*2**((12*(int(m[2])+1)+N[m[1]]-69)/12) if m else None

# one entry = one sixteenth, 16 per bar. E dorian, original riffs.
R=['.']*16
def bars(t): 
    r=[x.split() for x in t.strip().split('|')]; assert all(len(x)==16 for x in r),[len(x) for x in r]; return sum(r,[])
# A (4 bars): rain, night-time bass, electric piano
leadA=bars("""B4 - - D5 - - E5 - - - - - . . G5 F#5 | E5 - - . C#5 - B4 - - - - - . . . . |
 . . G5 - - F#5 - D5 - - B4 - - - . . | A4 - B4 - C#5 - - E5 - - - - . . . .""")
basA=bars("""E2 - . B2 . . E3 - . D3 . B2 . . G2 . | A2 - . E3 . . G3 - . E3 . C#3 . . B2 . |
 E2 - . B2 . . E3 - . D3 . B2 . . G2 . | A2 - . E3 . . G3 - . F#3 . E3 . . D3 .""")
# the pulsing organ: groups of 3+3+2, per chord
OS={'E':'E4 B4 G5 B4 E5 B4 F#5 B4','G':'G4 B4 G5 D5 B4 G5 A5 D5','D':'D4 A4 F#5 A4 D5 A4 E5 A4','A':'A4 C#5 A5 E5 C#5 A5 B5 E5'}
RT={'E':('E2','E3','B3'),'G':('G2','G3','D4'),'D':('D2','D3','A3'),'A':('A2','A3','E4')}
B=list('EEEE'); C=list('EGDAEGAD')
leadC=bars("""E5 - - - - - G5 - - - F#5 - E5 - D5 - | B4 - - - - - - - . . D5 - E5 - G5 - |
 A5 - - - - - F#5 - - - D5 - - - . . | E5 - - - C#5 - - - A4 - - - - - . . |
 B5 - - - - - A5 - - - G5 - F#5 - E5 - | G5 - - - - - D5 - - - B4 - D5 - G5 - |
 A5 - - - - - B5 - - - C#6 - - - A5 - | D6 - - - - - - - A5 - F#5 - D5 - - -""")
lead=leadA+R*4+leadC+leadA[:32]
bas=basA+sum([['E2']+['-']*11+['.']*4 for _ in range(2)],[])+sum([['E2','.']*8 for _ in range(2)],[])+sum([[RT[c][0],'.',RT[c][0],'.',RT[c][0],'.',RT[c][1],'.']*2 for c in C],[])+basA[:32]
org=R*4+sum([OS[c].split()*2 for c in B+C],[])+R*2
pw=R*8+sum([(RT[c][1]+' - - - - . '+RT[c][1]+' - - . '+RT[c][1]+' - - - . .').split() for c in C],[])+R*2
dA='k . h . s . h k . . h . s . h .'.split(); dC='k . h . s . h k k . h . s . h h'.split()
dr=dA*4+R*2+'k . . . k . . . k . . . k . . .'.split()+'k . k . k . k . s . s . s s s s'.split()+dC*8+dA*2
L=len(lead); assert L==len(bas)==len(org)==len(pw)==len(dr)==288,[len(x) for x in (lead,bas,org,pw,dr)]
json.dump(dict(bpm=BPM*2,lead=lead,bas=bas,orgel=org,kracht=pw,drums=dr,regen=[[0,64],[256,288]]),open('storm.json','w'))
TOTAL=(L+32)*STEP; out=[0.0]*int((TOTAL+2)*SR)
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

quiet=lambda i:i<64 or i>=256
for a,b in ((0,72),(250,320)):                      # rain, fading in and out
    o=int(a*STEP*SR); n=int((b-a)*STEP*SR); y=0
    for j in range(n):
        y+=.35*(random.uniform(-1,1)-y); e=min(1,j/SR/.8,(n-j)/SR/1.2)
        if o+j<len(out): out[o+j]+=y*.10*e
        if random.random()<.0012 and o+j<len(out)-40:
            v=random.uniform(.03,.09)*e
            for q in range(40): out[o+j+q]+=v*math.exp(-q/9)*(1 if q%4<2 else -1)
for a in (2,252):                                   # distant thunder
    o=int(a*STEP*SR); x=lp(lp([random.uniform(-1,1) for _ in range(int(2.6*SR))],110),110)
    for j,v in enumerate(x): out[o+j]+=v*3.2*min(1,j/SR/.15)*math.exp(-1.6*j/SR)
for step in range(L+32):
    i=step%L; t=.05+step*STEP; q=quiet(i)
    f=fq(lead[i])
    if f:
        d=STEP*ln(lead,i)*.97
        if q: tone(t,f,d*1.3,.26,'tri',vib=4); tone(t+3*STEP,f,d,.08,'tri')
        else: tone(t,f,d,.20,'sq',3800,vib=2)
    f=fq(bas[i])
    if f: tone(t,f,STEP*ln(bas,i)*.95,.42,'tri')
    f=fq(org[i])
    if f:
        v=.10 if i>=128 else .06+.07*(i-64)/64
        tone(t,f,STEP*1.3,v,'sq',3000)
    f=fq(pw[i])
    if f:
        d=STEP*ln(pw,i)*.98
        for m,v in ((1,.13),(1.5,.11),(2,.08)): tone(t,f*m,d,v,'sq',2200)
    k=dr[i]
    if k=='k': tone(t,150,.12,.28 if q else .5,'sin',fe=45)
    if k=='s': noise(t,.1,.10 if q else .34)
    if k=='h': noise(t,.03,.08 if q else .10)
pk=max(map(abs,out)); fade=int(2.5*SR); n=len(out)
with wave.open('storm-preview.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.88*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
rms=lambda a,b:round((sum(v*v for v in out[int(a*SR):int(b*SR)])/((b-a)*SR))**.5/pk,3)
print('seconds',round(n/SR,1),'organ',round(64*STEP,1),'band',round(128*STEP,1),'rain back',round(256*STEP,1),'loop',round(L*STEP,1),'levels',rms(1,8),rms(9,16),rms(17,33),rms(34,37))
