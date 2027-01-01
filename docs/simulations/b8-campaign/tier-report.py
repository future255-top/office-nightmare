import json,sys,collections
from statistics import median
runs=collections.defaultdict(dict)
focus=[]
def read(path):
 with open(path) as f:
  for line in f: yield json.loads(line)
for path in sys.argv[1:]:
 for x in read(path):
  if 'target' in x:
   focus.append(x)
   continue
  key=x['seed'],x['rescue'],x['rotate'],x['loadout']
  group=runs[x['name']]
  assert key not in group
  group[key]=x
base=runs['C3-live']
assert len(base)==336
def time(x,s=75):
 return 57.5+sum(y['turns'] for y in x['rows'])*s/60+(len(x['rows'])-15)*.5
def count(x,k):
 return sum(y[k] for y in x['rows'])
def summary(d):
 rows=[y for x in d for y in x['rows']]
 assert not any(y['limit'] for y in rows)
 ok=[x for x in d if x['won']]
 first=[[y for y in rows if y['stage']==i and not y['attempt']] for i in range(1,16)]
 return dict(n=len(d),won=len(ok),fights=len(rows),retry=median(len(x['rows'])-15 for x in ok),
 turns=median(count(x,'turns') for x in ok),pace={s:[median(time(x,s) for x in ok),sum(240<=time(x,s)<=360 for x in ok)] for s in [60,75,90]},
 short=sum(time(x)<240 for x in ok),first=[sum(y['win'] for y in r) for r in first],entries=list(map(len,first)),
 pairs=median(count(x,'pairs') for x in ok),extra=median(count(x,'extra') for x in ok),
 earned=median(sum('earned' in y and not y['earned'].endswith(':II') for y in x['rows']) for x in ok),
 used=median(len(set(k.split(':')[0] for y in x['rows'] for k in y.get('play',[]))) for x in ok),
 activated=median(len(set(k.split(':')[0] for y in x['rows'] for k in y.get('fire',[]))) for x in ok),
 switches=sum('change' in y for y in rows))
out={}
for name,d in sorted(runs.items()):
 assert d.keys()==base.keys()
 if name!='C3-live':
  for x in d.values():
   if x['won']:assert sum('earned' in y for y in x['rows'])==10
   assert all(y['stage'] in [9,12] for y in x['rows'] if 'change' in y)
   assert all(y['stage']>=8 for y in x['rows'] if y['play'])
 delta=[time(x)-time(base[k]) for k,x in d.items() if x['won']]
 out[name]=dict(all=summary(list(d.values())),paired=median(delta),faster=sum(i<0 for i in delta),
 steady=summary([x for x in d.values() if not x['rotate']]),rotate=summary([x for x in d.values() if x['rotate']]))
def coverage(xs):
 c=collections.defaultdict(lambda:[0,0,0])
 for x in xs:
  for y in x['rows']:
   for j,ks in enumerate([[y.get('earned',''),y.get('change','')],y.get('play',[]),y.get('fire',[])]):
    for k in ks:
     if k and not k.endswith(':II'):c[k][j]+=1
 return dict(sorted(c.items()))
out['coverage']=coverage(x for name,d in runs.items() if name!='pilot' for x in d.values())
out['focus']=dict(n=len(focus),won=sum(x['won'] for x in focus),coverage=coverage(focus),
 target=[len(set(x['target'] for x in focus if any(x['target'] in y[k] for y in x['rows']))) for k in ['play','fire']])
if 'D2' in runs:
 d=runs['D2']
 extra={}
 for name in ['mixed','D2']:
  group=list(runs[name].values())
  c=coverage(group)
  extra[name]=dict(inboxHP=median(y['startHP'] for x in group for y in x['rows'] if y['stage']==3 and not y['attempt']),
     triggered=sum(bool(v[2]) for v in c.values()),branches={k:c[k] for k in ['a:B','h:B','u:B']})
 for rotate in [False,True]:
  paid=[]
  for x in d.values():
   if x['rotate']!=rotate:continue
   free=[y for y in x['rows'] if 'free' in y]
   if x['won']:assert [y['stage'] for y in free]==[9,12]
   for y in free:
    assert y['win'] and y['free']['hero'] not in y['team']
    paid.append(any(y['free']['key'] in z['reservePlays'] for z in x['rows'] if z['stage']>y['stage']))
  extra['rotate' if rotate else 'steady']=[sum(paid),len(paid)]
 extra['heal']=median(y['healed'] for x in d.values() for y in x['rows'] if 'healed' in y)
 delta=[time(x)-time(runs['mixed'][k]) for k,x in d.items() if x['won'] and runs['mixed'][k]['won']]
 extra['pairedD']=median(delta)
 extra['fasterD']=sum(t<0 for t in delta)
 out['comparison']=extra
print(json.dumps(out,indent=1,sort_keys=True))
