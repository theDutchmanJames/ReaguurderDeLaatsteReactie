# Calm level version of doors.py: same chords and melodies, soft instruments.
import os
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'doors.py'),encoding='utf8').read()
exec(_s[:_s.index("P=['Gm','C']")].replace('BPM=118','BPM=108')); exec(_s[_s.index('def lp('):_s.index("prev=fq('D4')")])

def pluck(t,f,d,vol):                         # clean plucked string
    n=int(d*SR); p=q=0; x=[]
    for i in range(n):
        s=i/SR; p=(p+f/SR)%1; q=(q+f*2.003/SR)%1
        x.append(vol*(math.exp(-3.4*s)*(4*abs(p-.5)-1)+.22*math.exp(-12*s)*(1 if q<.5 else -1))*min(1,s/.003)*min(1,(d-s)/.02))
    o=int(t*SR)
    for i,v in enumerate(x):
        if o+i<len(out): out[o+i]+=v
def zacht(t,f,d,vol):                         # soft round lead with a gentle echo
    for dl,g in ((0,1),(.33,.28),(.66,.12)): tone(t+dl,f,d,vol*g,'tri',vib=3); tone(t+dl,f*2,d,vol*g*.10,'sin')

P=['Gm','C','Gm','C','D#','F','Gm','D']*2; L=len(P)*16
times=[.05+(i+(.10 if i%2 else 0))*STEP for i in range(L+1)]; out=[0.0]*int((times[-1]+3.5)*SR)
lijn=bars("""D5 - - - - - C5 - A#4 - - - G4 - - - | . . A4 - C5 - - - E5 - - - - - . . |
 F5 - - - - - D5 - C5 - - - A#4 - - - | C5 - - - - - - - G4 - - - - - . . |
 G5 - - - - - D#5 - D5 - - - A#4 - - - | C5 - - - - - A4 - F5 - - - D#5 - - - |
 D5 - - - - - A#4 - G4 - - - - - . . | A4 - - - F#4 - - - D5 - - - - - . . |""".rstrip('|'))
lead=lijn+theme; pre=fq('G4')
for i in range(L):
    b=i//16; k=i%16; t=times[i]; f=fq(BA[P[b]].split()[k])
    if f: tone(t,f,STEP*1.8,.36,'tri')
    f=fq(lead[i])
    if f:
        d=dur(lead,i)
        if b<8: glide(t,pre if d>STEP*3 else f,f,d*.98,.075); pre=f
        else: organ(t,f,d*.95,.075)
    if k in (4,12) or (k==7 and b%2):
        for m in CH[P[b]].split(): organ(t,fq(m),STEP*1.5,.030)
    if k==0 and b>=8:
        for m in CH[P[b]].split(): organ(t,fq(m)/1,STEP*15.5,.013,leslie=1.2)
    if k in (0,8,9): tone(t,120,.11,.24 if k!=9 else .12,'sin',fe=48)
    if k in (2,7,12): tone(t,1700,.03,.12,'tri'); noise(t,.02,.08)
    if k%2==1 or k%4==0: noise(t,.022,.035)

t=times[-1]
for m in 'G3 A#3 D4 G4'.split(): pluck(t,fq(m),2.5,.2)
tone(t,fq('G2'),2,.35,'tri')
pk=max(map(abs,out)); n=len(out); fade=int(.8*SR)
with wave.open('brussel-rustig-preview.wav','wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.8*32767*min(1,(n-i)/fade))) for i,v in enumerate(out)))
print('brussel-rustig seconds',round(n/SR,1))
