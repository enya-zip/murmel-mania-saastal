"""Original 96-bar alpine adventure composition. 120 BPM, 192 seconds per loop.
Uses only the system FluidSynth library and the installed TimGM6mb sound bank.
Two cycles are rendered; the second keeps the preceding reverb tail for a clean loop.
"""
import ctypes as C, math, json, wave
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
SR=44100; BPM=120; BEAT=60/BPM; BARS=96; DURATION=BARS*4*BEAT
events=[]
def note(ch,pitch,beat,duration,vel):
    if not 0<=beat<384:return
    vel=max(1,min(110,int(vel)))
    events.append((round(beat*BEAT*SR),1,ch,int(pitch),vel))
    events.append((round(min(384,beat+duration)*BEAT*SR),0,ch,int(pitch),0))
# Harmonic itinerary in D major. Each section has eight bars.
chords={
 'D':(50,[62,66,69]),'G':(43,[62,67,71]),'A':(45,[61,64,69]),
 'Bm':(47,[62,66,71]),'Em':(40,[64,67,71]),'Fs':(42,[61,66,69])}
progressions=[
 ['D','D','G','A','D','Bm','G','A'],
 ['D','G','D','A','Bm','G','A','A'],
 ['Bm','G','D','A','Em','G','A','D'],
 ['D','A','Bm','Fs','G','D','Em','A'],
 ['G','G','D','D','Em','Bm','A','A'],
 ['D','Bm','G','A','D','G','A','D'],
 ['D','G','D','A','Bm','Em','A','A'],
 ['Bm','Fs','G','D','Em','G','A','A'],
 ['D','A','Bm','G','D','G','Em','A'],
 ['G','D','A','Bm','G','D','A','A'],
 ['D','G','Bm','A','D','G','A','D'],
 ['Bm','G','D','A','G','Em','A','A']]
scale=[0,2,4,5,7,9,11]
def degree(n,base=74):return base+12*(n//7)+scale[n%7]
# Distinct four-bar phrases, pitches in diatonic degrees.
motifs=[
 [[0,2,4,5,4,2,1,2],[4,3,2,1,0,2,4,2],[3,5,4,3,2,1,0,1],[1,3,4,6,5,4,3,1]],
 [[4,4,5,6,7,6,5,4],[2,4,5,4,2,1,0,2],[3,3,5,7,6,5,3,2],[1,2,3,4,6,5,4,1]],
 [[2,1,0,-2,0,2,3,4],[5,3,2,1,3,5,4,3],[4,2,0,2,4,5,7,6],[4,3,1,2,1,-1,0,1]],
 [[0,4,2,5,3,6,4,7],[6,4,5,3,4,2,3,1],[3,7,5,6,4,5,3,2],[1,3,4,6,5,3,2,1]],
 [[5,4,3,2,3,5,7,6],[4,2,0,1,2,4,5,4],[2,3,5,6,5,3,2,0],[1,2,4,6,7,6,4,1]],
 [[0,1,2,4,5,7,6,4],[3,2,1,0,2,4,5,3],[5,4,2,3,4,6,7,5],[6,5,4,3,2,1,-1,1]]]
sections=[
 ('Aufbruch',0,.62),('Murmeli unterwegs',1,.78),('Über Stock und Stein',2,.84),
 ('Freche Pfoten',3,.78),('Gletscherblick',4,.55),('Der Berg ruft',5,.85),
 ('Murmeli-Schabernack',2,.72),('Ein Sprung voraus',3,.94),
 ('Hoch hinaus',1,1.0),('Gipfelglück',4,.96),('Heimweg mit Schwung',0,.86),
 ('Noch ein Abenteuer',5,.68)]
for bar in range(BARS):
 sec=bar//8; local=bar%8; title,motif_id,energy=sections[sec]
 root,triad=chords[progressions[sec][local]]
 origin=bar*4
 # Light pizzicato engine: alternating root and fifth, with little passing steps.
 for b in range(4):
  bass=root+(12 if b==3 and local%4==3 else 7 if b%2 else 0)
  note(5,bass,origin+b,.64,65+energy*16+(b%2)*-7)
  for j,p in enumerate(triad):
   note(2,p,origin+b+.48+j*.008,.21,43+energy*17+(j==1)*3)
 if sec>=1:
  for k in [0,2]:
   for p in triad:note(6,p-12,origin+k,1.7,29+energy*14)
 # Accordion breathes in later sections, never on every beat.
 if sec in [1,3,5,8,10,11]:
  for b in [1,3]:
   for p in triad:note(4,p,origin+b+.02,.62,32+energy*12)
 # Upper melody: phrased with breathing space and a new lead in contrasting scenes.
 melody=motifs[motif_id][local%4]
 lead=1 if sec==6 else 3 if sec==4 else 0
 for k,d in enumerate(melody):
  if local%4==3 and k in [6,7]:continue
  if sec==0 and local<2 and k%2:continue
  if sec==4 and k%2:continue
  beat=origin+k*.5+(0.018 if k%2 else 0)
  duration=.36 if k%2 else .43
  if sec==4:duration=.82
  vel=70+energy*10+(5 if k in [0,4] else -3)
  octave=-12 if lead==1 else 0
  pitch=degree(d)+octave
  # Resolve the final note of each phrase onto the current chord.
  if local%4==3 and k==5:pitch=triad[2]+12+(0 if lead==0 else -12 if lead==1 else 0)
  note(lead,pitch,beat,duration,vel)
 # Countermelody answers the lead every other bar.
 if sec in [2,5,7,8,9,10] and local%2:
  for k,p in enumerate([triad[0],triad[1],triad[2],triad[1]]):
   note(1,p,origin+2+k*.5,.33,49+energy*13)
 # Celesta/glockenspiel sparkles, reserved for phrase punctuation.
 if local in [0,4,7] and sec!=6:
  for k,p in enumerate(triad):note(3,p+24,origin+.25+k*.25,.55,38+energy*12)
 # Round French-horn arrivals give the climbing sections some scale.
 if sec in [5,8,9] and local in [0,2,4,6]:
  for p in triad:note(7,p-12,origin,1.85,47+energy*10)
 # Soft percussion, with fills rather than a four-bar drum loop.
 for b in range(4):
  note(9,36,origin+b,.10,(43 if b%2==0 else 27)+energy*9)
  if b%2:note(9,37 if sec in [0,4,6] else 38,origin+b,.1,36+energy*12)
  for off in ([0,.5] if sec!=4 else [0]):
   note(9,42 if b%2==0 else 44,origin+b+off,.08,25+energy*10+(4 if off else 0))
 if local==7 and sec!=4:
  for i,p in enumerate([76,77,75,76]):note(9,p,origin+3+i*.25,.12,38+i*4)
 if bar in [16,40,56,64,72,80]:note(9,49,origin,.6,37)
 # Comic bassoon grace notes on two mischievous phrases.
 if sec==6 and local in [2,6]:
  for i,p in enumerate([root+24,root+25,root+26,root+31]):
   note(1,p,origin+3+i*.2,.13,58)
events.sort(key=lambda e:(e[0],e[1]))
lib=C.CDLL('libfluidsynth.so.3')
def bind(name,restype,args):
 f=getattr(lib,name);f.restype=restype;f.argtypes=args;return f
ptr=C.c_void_p; I=C.c_int; D=C.c_double; S=C.c_char_p
newsettings=bind('new_fluid_settings',ptr,[])
setnum=bind('fluid_settings_setnum',I,[ptr,S,D])
setint=bind('fluid_settings_setint',I,[ptr,S,I])
newsynth=bind('new_fluid_synth',ptr,[ptr])
sfload=bind('fluid_synth_sfload',I,[ptr,S,I])
program=bind('fluid_synth_program_change',I,[ptr,I,I])
cc=bind('fluid_synth_cc',I,[ptr,I,I,I])
on=bind('fluid_synth_noteon',I,[ptr,I,I,I]);off=bind('fluid_synth_noteoff',I,[ptr,I,I])
write=bind('fluid_synth_write_float',I,[ptr,I,ptr,I,I,ptr,I,I])
settings=newsettings()
setnum(settings,b'synth.sample-rate',SR);setnum(settings,b'synth.gain',.72)
setnum(settings,b'synth.reverb.room-size',.58);setnum(settings,b'synth.reverb.damp',.35)
setnum(settings,b'synth.reverb.width',.75);setnum(settings,b'synth.reverb.level',.22)
setint(settings,b'synth.chorus.active',0);setint(settings,b'synth.polyphony',128);setint(settings,b'synth.cpu-cores',1)
synth=newsynth(settings);assert synth
assert sfload(synth,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0
for ch,prog,vol,pan in [(0,73,98,71),(1,70,77,48),(2,45,80,42),(3,8,72,82),(4,21,61,73),(5,32,94,61),(6,48,58,57),(7,60,66,68)]:
 program(synth,ch,prog);cc(synth,ch,7,vol);cc(synth,ch,10,pan);cc(synth,ch,91,28)
cc(synth,9,7,65);cc(synth,9,10,64)
frames=round(DURATION*SR)
audio=np.zeros((frames,2),dtype=np.float32)
buffer=np.zeros((8192,2),dtype=np.float32)
def render(n,position,keep):
 while n:
  size=min(n,len(buffer))
  write(synth,size,buffer.ctypes.data,0,2,buffer.ctypes.data,1,2)
  if keep:audio[position:position+size]=buffer[:size]
  n-=size;position+=size
for cycle in range(2):
 pos=0
 for frame,kind,ch,p,v in events:
  frame=min(frames,frame)
  if frame>pos:render(frame-pos,pos,cycle==1);pos=frame
  if kind:on(synth,ch,p,v)
  else:off(synth,ch,p)
 if pos<frames:render(frames-pos,pos,cycle==1)
 print(f'Rendered cycle {cycle+1}',flush=True)
# Tiny de-click at the boundary, with the tail already carried from the preceding cycle.
n=220
end=audio[-n:].copy();start=audio[:n].copy()
weight=np.linspace(0,1,n,dtype=np.float32)[:,None]
audio[:n]=end*(1-weight)+start*weight
peak=float(np.max(np.abs(audio)));audio*=.66/max(peak,.001)
out=ROOT/'public/assets/murmel-adventure.wav'
with wave.open(str(out),'wb') as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
 w.writeframes((np.clip(audio,-1,1)*32767).astype('<i2').tobytes())
metadata={'title':'Murmeli auf grosser Tour','bpm':BPM,'bars':BARS,'duration':DURATION,'loopStart':0,'loopEnd':DURATION,'sections':[{'name':x[0],'start':i*16} for i,x in enumerate(sections)],'instruments':['Flöte','Fagott','Pizzicato-Streicher','Celesta','Akkordeon','Kontrabass','Streicher','Waldhorn','Percussion']}
(ROOT/'public/assets/music-info.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2))
print(json.dumps({'duration':DURATION,'notes':len(events)//2,'peak_before_normalization':peak,'output':str(out)}),flush=True)
