import json,sys
from pathlib import Path
from statistics import median
from collections import Counter
work=Path(sys.argv[1])
def read(name):
 runs=[json.loads(line) for offset in [40000,60000] for line in (work/f'{name}-{offset}').open()]
 d={(x['seed'],x['rescue']):x for x in runs}
 assert len(runs)==len(d)==168
 return d
groups={g:read(g) for g in ['v-steady','crossR','crossS','v-rotate','anchor']}
base=groups['v-steady']
for g,d in groups.items():
 assert d.keys()==base.keys()
 for k,x in d.items():
  assert x['loadout']==base[k]['loadout'] and x['shield']==12
  for r in x['rows']:
   assert len(set(r['team']))==3
   assert 0<=r['attempt']<6
   if r['stage'] in [9,10,12,13]:assert {9:'hex',10:'aurora',12:'nox',13:'nexus'}[r['stage']] in r['team']
def before(x,n):return [r for r in x['rows'] if r['stage']<n]
def first(x,n):return next(r for r in x['rows'] if r['stage']==n and r['attempt']==0)
def compare(a,b,n):
 changes=Counter()
 for k in base:
  x,y=groups[a][k],groups[b][k]
  assert before(x,n)==before(y,n)
  for i in [13,14,15]:
   p,q=first(x,i),first(y,i)
   if p['win']!=q['win']:changes[str(i)+('+' if q['win'] else '-')]+=1
 return changes
out={'pairs':{b:compare(a,b,n) for a,b,n in [('v-steady','crossR',8),('crossS','v-rotate',8),('v-rotate','anchor',13)]}}
for g,d in groups.items():
 rows=[r for x in d.values() for r in x['rows']]
 out[g]=dict(first=[sum(first(x,n)['win'] for x in d.values()) for n in range(1,16)],
  clean=sum(x['won'] and not any(r['limit'] for r in x['rows']) for x in d.values()),
  retries=sum(r['attempt']>0 for r in rows),long=sum(r['turns']>=40 for r in rows),
  capped=sum(r['limit'] for r in rows),unique=median(len(set(h for r in x['rows'] if r['stage']>=8 and not r['attempt'] for h in r['team'])) for x in d.values()))
out['priority']={i:Counter(first(x,i)['team'][0] for x in groups['anchor'].values()) for i in [13,14,15]}
out['retry']={}
for x in map(json.loads,(work/'retry').open()):
 k=x['seed'],x['rescue']
 n=8 if x['seed']==60002 else 15
 def attempts(a):return [r for r in a['rows'] if r['stage']==n]
 a,b=attempts(base[k]),attempts(x)
 assert a[-1]['win'] and b[-1]['win']
 out['retry'][str(k)]=dict(original=[r['turns'] for r in a],retry=[r['turns'] for r in b],stopped=sum(bool(r.get('abandoned')) for r in b))
assert len(out['retry'])==4
out['early']={}
for i in [2,3]:
 out['early'][i]=[sum(first(x,i)['win'] for g in ['v-steady','v-rotate'] for x in groups[g].values() if start<x['seed']<=start+6) for start in range(40000,80000,10000)]
out['solo']={}
for g in ['solo','attack']:
 tests={}
 for x in map(json.loads,(work/g).open()):
  k=x['seed'],x['rescue']
  orig=next(r for r in base[k]['rows'] if r['turns']>=40 and sum(v>0 for v in r['life'])==1)
  row=next(r for r in x['rows'] if (r['stage'],r['attempt'])==(orig['stage'],orig['attempt']))
  assert row['history'][:24]==orig['history'][:24]
  tests[str(k)]=[orig['turns'],row['turns'],row['win'],row['limit']]
 assert len(tests)==4
 out['solo'][g]=tests
print(json.dumps(out,indent=1,sort_keys=True))
