from pathlib import Path
import sys,json
from statistics import median
from collections import Counter
w=Path(sys.argv[1])
def read(prefix):
 return [x for p in ['steady','rotate'] for x in map(json.loads,(w/(prefix+p)).open())]
day=read('diff-day-')
assert day==[x for p in ['steady','rotate'] for x in map(json.loads,(w/('v-'+p+'-40000')).open())]
out={}
for name in ['home','home2','day','extra2','extra']:
 xs=read('diff-'+name+'-')
 assert len(xs)==168
 for x,y in zip(xs,day):
  for k in ['seed','rescue','policy','loadout']:assert x[k]==y[k]
 rows=[r for x in xs for r in x['rows']]
 good=[x['rows'] for x in xs if x['won'] and not any(r['limit'] for r in x['rows'])]
 first=[[r for r in rows if r['stage']==i and not r['attempt']] for i in range(1,16)]
 out[name]=dict(clean=len(good),won=sum(x['won'] for x in xs),attempts=len(rows),limit=sum(r['limit'] for r in rows),
  stopped=Counter(x['rows'][-1]['stage'] for x in xs if not x['won']),
  first=[sum(r['win'] for r in a) for a in first],entered=list(map(len,first)),
  minutes=median(57.5+1.25*sum(r['turns'] for r in rs)+.5*(len(rs)-15) for rs in good) if good else None,
  retries=median(len(rs)-15 for rs in good) if good else None)
print(json.dumps(out,indent=1))
