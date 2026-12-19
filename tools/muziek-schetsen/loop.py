# Renders the in-game version of a sketch: no ending, loops from bar <van> to the last bar.
#   python loop.py stones 2 C:/out/rock.wav      (then: tools/wav-naar-mp3.ps1 -> assets/muziek/)
import os, sys
here=os.path.dirname(os.path.abspath(__file__)); naam,van,uit=sys.argv[1],int(sys.argv[2]),sys.argv[3]
src=open(os.path.join(here,naam+'.py'),encoding='utf8').read()
src="\n".join(l for l in src.split("\n") if "slows down at the very end" not in l).replace("last=b==len(P)-1","last=False")   # dylan.py: no slowing down at the loop
exec(src[:src.rindex("\nt=times[-1]")].replace(f"'{naam}.json'","os.devnull"))
a=int(times[van*16]*SR); e=int(times[-1]*SR); n=int(2*SR)
mix=[x+y for x,y in zip(out[a:a+n],(out[e:]+[0.0]*n)[:n])]   # identical sound at both ends = no click
out[a:a+n]=mix; out=out[:e]+mix
pk=max(map(abs,out))
with wave.open(uit,'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h',int(v/pk*.9*32767)) for v in out))
print(naam,'lusVan',round(a/SR,4),'lusTot',round(e/SR,4),'rms',round((sum(v*v for v in out)/len(out))**.5/pk*.9,3))
