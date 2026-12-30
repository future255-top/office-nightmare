from pathlib import Path
import numpy as np,subprocess as sp,wave
sr=48000
places={p.stem:p for d in ['hy/reels','old/prologR4/src/reels','hy/mix'] for p in Path(d).iterdir() if p.suffix in ('.flac','.wav')}
def make(f,n,layers):
 y=np.zeros((round(sr*n),2),np.float32)
 for layer in layers:
  file,start,offset,duration,db,fi,fo=layer
  data=sp.check_output(['ffmpeg','-loglevel','error','-ss',str(offset),'-t',str(duration),'-i',str(places[file]),'-ar',str(sr),'-ac','2','-f','f32le','-'])
  i=round(start*sr)
  a=np.frombuffer(data,dtype=np.float32).reshape(-1,2)[:len(y)-i]
  l=len(a)
  if l==0:raise Exception(layer)
  t=np.arange(l)/sr; env=np.minimum(1,np.minimum(t/fi,(l/sr-t)/fo))
  gain=(.085/np.sqrt(np.mean(a*a))) if file!='foley' else 1
  y[i:i+l]+=a*(min(gain,6)*10**(db/20)*env[:,None])
 peak=max(.94,float(abs(y).max()));y*=.93/peak
 with wave.open('assets/'+f+'.wav','wb') as fd:
  fd.setparams((2,2,sr,0,'NONE','not compressed'));fd.writeframes(np.int16(32767*y).tobytes())
 print(f,np.round(20*np.log10(np.sqrt(np.mean(y*y))),2),flush=True)
tick=lambda t:('foley',t,155.597,.34,-1,.012,.09)
heartbeat=lambda t:('foley',t,115.08,.72,0,.01,.16)
make('04a',49.5,[('Incantation',0,.8,29,-1,1.4,3.8),('sb_thesummoning',25.5,4,24,-.7,3.6,2.1)]+[tick(k+.21) for k in [0,1,2,3,4,5,39,40,41,42]]+[heartbeat(43.2)])
make('04b',71.5,[('foley',66,124.375,5.5,-2,.26,.25),('EyesInTheVoid',65.3,14.65,6.2,-4,.71,1.34),('Uprising',0,18,33,.3,.28,2.65),('Phoenix2026',34.22,0,24.5,-1,2,2.62),('EyesInTheVoid',57.65,7,8.35,-1,1.67,1.52),('foley',.01,106.24,4.43,-1,.04,.6),heartbeat(8.7),tick(11.7),tick(15.47),('foley',17.06,106.3,.96,-5,.04,.22),('foley',26.76,130.23,1.8,-7,.06,.33),('foley',30.35,106.27,2.15,0,.07,.45),heartbeat(33.15),heartbeat(34.15),heartbeat(41.47)])
for i,(hero,tune,at) in enumerate(zip(['Elixir','Oracle','Hex','Aurora','Volt','Nexus','Nox'],['Amberlight','Simulacra','Incantation','Starfire','Uprising','sb_lightindarkplaces_2019','monomyth_9_thefall'],[36,6.1,14.2,12.76,30.6,9.3,17.1])):
 layers=[(tune,0,at,8.5,-1,.62,1.3),('foley',.12,130.02,4.18,-.4,.09,.75)]
 if i==0:layers.extend([heartbeat(3.1),heartbeat(4.23)])
 make(hero,8.5,layers)
make('map',4.125,[('sb_lightindarkplaces_2019',0,26.8,4.125,-3,.4,1.61)])
