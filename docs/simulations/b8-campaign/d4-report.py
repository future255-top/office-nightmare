import json,sys
from collections import defaultdict,Counter
from statistics import median
groups=defaultdict(dict)
must={9:'hex',10:'aurora',12:'nox',13:'nexus'}
for path in sys.argv[1:]:
 for x in map(json.loads,open(path)):
  key=x['seed'],x['rescue'],x['loadout']
  policy=x.get('policy','rotate' if x['rotate'] else 'steady')
  group='D3' if 'policy' not in x else 'off' if not x['powers'] else 'D4+'+str(x['boost'])
  if group!='D3':
   x['rows']=[r for r in x['rows'] if r['stage']!=15 or r['boost']==x['boost']]
   for r in x['rows']:
    n=r['stage']
    assert r['boss']=={10:11,11:10}.get(n,n)
    assert n not in must or must[n] in r['team']
    assert not r.get('power') or r['power']==must[n] and x['powers']
    if not r['attempt']:assert r['notice']==must.get(n+1)
  assert len([r for r in x['rows'] if not r['attempt']])==x['rows'][-1]['stage']
  assert x['won']==(x['rows'][-1]['stage']==15 and x['rows'][-1]['win'])
  assert not any(y['limit'] for y in x['rows'])
  if x['won']:assert sum('earned' in r for r in x['rows'])==10
  assert (policy,key) not in groups[group]
  groups[group][policy,key]=x
def turns(x):return sum(r['turns'] for r in x['rows'])
def duration(x,s=75):return 57.5+turns(x)*s/60+.5*(len(x['rows'])-15)
def summary(xs):
 a=[x for x in xs if x['won']]
 rows=[r for x in xs for r in x['rows']]
 stages=[[r for r in rows if r.get('boss',r['stage'])==n] for n in range(1,16)]
 return dict(n=len(xs),won=len(a),fights=len(rows),turns=median(map(turns,a)),retry=median(len(x['rows'])-15 for x in a),
  minutes=[median(duration(x,s) for x in a) for s in [60,75,90]],target=sum(240<=duration(x)<=360 for x in a),
  first=[sum(r['win'] and not r['attempt'] for r in f) for f in stages],
  entered=[sum(not r['attempt'] for r in f) for f in stages],
  distinct=median(len({t for r in x['rows'] for t in r['team']}) for x in a),
  power={h:[sum(r.get('power')==h for r in rows),sum(r['stage']==n for r in rows)] for n,h in must.items()},
  revived=sum('recovered' in r for r in rows),catchup=sum('catchup' in r for r in rows),
  archive=sum(r.get('shieldTurns',0) for r in rows),admin=[sum(r.get(k,0) for r in rows) for k in ['lockTurns','keysUsed']],
  losses=dict(Counter(x['rows'][-1]['stage'] for x in xs if not x['won'])))
out={}
for group,d in groups.items():
 policies=['steady','rotate']+(['collector','tactic'] if group.startswith('D4') else [])
 out[group]={}
 for policy in policies:
  a=[x for (p,k),x in d.items() if p==policy]
  assert len(a)==168,(group,policy,len(a))
  out[group][policy]=summary(a)
 main={k:d[k] for k in groups['D3']}
 assert len(main)==336
 s=out[group]['paired']=summary(list(main.values()))
 s['delta']=median(duration(x)-duration(groups['D3'][k]) for k,x in main.items() if x['won'])
 if group.startswith('D4'):
  for k,x in d.items():
   assert [r for r in x['rows'] if r['stage']<15]==[r for r in groups['D4+0'][k]['rows'] if r['stage']<15]
  out[group]['all']=summary(list(d.values()))
for k,x in groups['D4+0'].items():
 if k not in groups['off']:continue
 assert [r for r in x['rows'] if r['stage']<9]==[r for r in groups['off'][k]['rows'] if r['stage']<9]
print(json.dumps(out,indent=1,sort_keys=True))
