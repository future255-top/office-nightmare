"""Reconcile both C2 samples with B9.1d. Measure rewards only once per won stage."""
from pathlib import Path
from collections import Counter,defaultdict
import json,sys,statistics as st
d=defaultdict(dict)
for f in sys.argv[1:]:
 for line in open(f):
  x=json.loads(line)
  key=x['seed'],x['rescue'],x['rotate'],x['loadout']
  g=d[x['name']]
  assert key not in g
  g[key]=x
a,b=d['C2'],d['C3-live']
assert len(a)==336 and a.keys()==b.keys()
def clean(x):return x['won'] and not any(r['limit'] for r in x['rows'])
def turns(x):return sum(r['turns'] for r in x['rows'])
def time(x,t=75):return 57.5+.5*(len(x['rows'])-15)+t*turns(x)/60
def dist(v):
 v=sorted(v)
 return [v[round(.1*(len(v)-1))],st.median(v),v[round(.9*(len(v)-1))]]
def rewards(g):
 totals=Counter()
 byStage=defaultdict(Counter)
 hist=[]
 for x in g:
  wins=[r for r in x['rows'] if r['win']]
  assert len(wins)==15
  c=Counter()
  for i,r in enumerate(wins):
   if i%3==0:
    assert 'reward' not in r
    continue
   o=r['reward']
   k=o.get('tier',o.get('miss'))
   c[k]+=1
   byStage[i][k]+=1
   if 'hero' in o:
    assert o['hero'] in wins[i-1]['team'] and o['hero'] in r['team']
    if not o['equipped']:totals['reserve']+=1
   elif k=='noOverlap':assert not set(wins[i-1]['team'])&set(r['team'])
  assert sum(c.values())==10
  totals.update(c)
  hist.append(c['I']+c['II'])
 return dict(n=len(g),counts=totals,claimed=dist(hist),allTen=hist.count(10),byStage=byStage)
def summary(g):
 v=list(g.values())
 w=[x for x in v if clean(x)]
 r=[y for x in v for y in x['rows']]
 stage=[]
 n=len(v)
 for i in range(1,16):
  rows=[t for t in r if t['stage']==i]
  first=[t for t in rows if not t['attempt']]
  assert len(first)==n
  wins=sum(t['win'] for t in first)
  finish=sum(t['win'] for t in rows)
  stage.append(dict(first=n,wins=wins,pct=round(100*wins/n,1),stuck=n-finish,tries=len(rows)))
  n=finish
 assert n==sum(x['won'] for x in v)
 for row in r:
  h=row.get('history',[])
  assert not any(i==j for i,j in zip(h,h[1:]))
  if not row['attempt']:assert row.get('aid','none')=='none'
 return dict(n=len(v),won=n,clean=len(w),limits=sum(t['limit'] for t in r),tries=len(r),stages=stage,
  retries=dist(len(x['rows'])-15 for x in w),turns=dist(turns(x) for x in w),
  times={t:[*dist(time(x,t) for x in w),sum(240<=time(x,t)<=360 for x in w)] for t in [45,60,75,90]},
  final=dist(t['phase3'] for t in r if t['phase3']),deviations=sum('15d' in t.get('resolved',[]) for t in r),
  aid=Counter(t['aid'] for t in r if t['attempt'] and 'aid' in t),
  rewards={k:rewards([x for x in w if rot is None or x['rotate']==rot]) for k,rot in [('all',None),('rotate',True),('steady',False)]})
out={}
for off,path in [('0','personality.json'),('20000','personality-check.json'),('both',None)]:
 v={m:{k:x for k,x in g.items() if not path or x['offset']==off} for m,g in d.items()}
 base,live=v['C2'],v['C3-live']
 pair=[k for k in base if clean(base[k]) and clean(live[k])]
 s={m:summary(g) for m,g in v.items()}
 s['paired']=dict(n=len(pair),saved=sum(live[k]['won'] and not x['won'] for k,x in base.items()),
  lost=sum(not live[k]['won'] and x['won'] for k,x in base.items()),minutes75=dist(time(live[k])-time(base[k]) for k in pair))
 if path:
  old=json.loads(Path(__file__).with_name(path).read_text())['C2']
  assert len(base)==len(live)==168
  for key in ['won','tries','retries','turns','limits']:assert s['C2'][key]==old[key]
  for now,prev in zip(s['C2']['stages'],old['stages']):assert all(prev[k]==x for k,x in now.items())
 out[off]=s
print(json.dumps(out,indent=2,sort_keys=True))
