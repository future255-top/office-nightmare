import json,sys
from collections import Counter,defaultdict
from statistics import median
groups=defaultdict(dict)
for path in sys.argv[1:]:
 for x in map(json.loads,open(path)):
  if x['boost']!=3 or not x['powers'] or x['policy'] not in ['steady','rotate']:continue
  key=x['policy'],x['seed'],x['rescue'],x['loadout']
  g=groups[str(x.get('shield',8))]
  assert key not in g
  g[key]=[r for r in x['rows'] if r['stage']!=15 or r['boost']==3]
  for r in g[key]:
   if r['stage']<15:r.pop('boost',None)  # finale label only
assert set(groups)=={'8','12','16'} and len(groups['8'])==336
def time(rs):return 57.5+1.25*sum(r['turns'] for r in rs)+.5*(len(rs)-15)
def win(rs):return rs[-1]['stage']==15 and rs[-1]['win']
def summarize(d):
 rows=[r for rs in d for r in rs]
 done=[rs for rs in d if win(rs)]
 assert not any(r['limit'] for r in rows)
 first=[[r for r in rows if r['stage']==n and not r['attempt']] for n in range(1,16)]
 admin=[r for r in rows if r['stage']==13]
 locks=Counter()
 for r in admin:locks.update(r.get('remaining',{}))
 return dict(won=len(done),n=len(d),fights=len(rows),minutes=median(map(time,done)),target=sum(240<=time(rs)<=360 for rs in done),
  retries=median(len(rs)-15 for rs in done),first=[sum(r['win'] for r in a) for a in first],entered=list(map(len,first)),
  events={k:sum(r.get(k,0) for r in rows) for k in ['temporary','shieldTurns','advice','kpiBoost','copyBoost','lockTurns','keysUsed']},
  locks=locks,adminTurns=sum(r['turns'] for r in admin),failed=[rs[-1]['stage'] for rs in d if not win(rs)])
out={}
for name,d in groups.items():
 assert d.keys()==groups['8'].keys()
 for k,rs in d.items():
  assert [r for r in rs if r['stage']<9]==[r for r in groups['8'][k] if r['stage']<9]
  if name!='8':
   assert [r for r in rs if r['stage']<11]==[r for r in groups['12'][k] if r['stage']<11]
   assert not any(r.get('catchup') for r in rs)
 out[name]=dict(all=summarize(list(d.values())),**{p:summarize([rs for k,rs in d.items() if k[0]==p]) for p in ['steady','rotate']})
print(json.dumps(out,indent=1,sort_keys=True))
