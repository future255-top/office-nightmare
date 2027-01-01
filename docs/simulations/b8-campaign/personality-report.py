"""One comparison per paired start. Percentages use only teams reaching that boss."""
import sys,json,statistics as st
from collections import Counter
validation='--validation' in sys.argv
if validation:sys.argv.remove('--validation')
modes=['C2','D','light','fast'] if validation else ['C2','legacy','none','hp','energy','card','D','light','fast']
d={m:{} for m in modes}
for file in sys.argv[1:]:
 for line in open(file):
  x=json.loads(line)
  k=x['seed'],x['rescue'],x['rotate'],x['loadout']
  g=d[x['trial']]
  assert k not in g
  g[k]=x
base=d['C2']
assert len(base)==168 and all(g.keys()==base.keys() for g in d.values())
def done(x):return x['won'] and not any(r['limit'] for r in x['rows'])
def turns(x):return sum(r['turns'] for r in x['rows'])
def minutes(x,s):return 57.5+.5*(len(x['rows'])-15)+turns(x)*s/60
def dist(v):
 a=sorted(v)
 return [a[round(.1*(len(a)-1))],st.median(a),a[round(.9*(len(a)-1))]]
def stats(g):
 rows=[r for x in g.values() for r in x['rows']]
 good=[x for x in g.values() if done(x)]
 n=len(g)
 stages=[]
 for i in range(1,16):
  runs=[r for r in rows if r['stage']==i]
  first=[r for r in runs if not r['attempt']]
  assert len(first)==n
  wins=sum(x['win'] for x in first)
  n=sum(x['win'] for x in runs)
  sequences=Counter(tuple(r['history'][:3]) for r in first if len(r.get('history',[]))>=3)
  stages.append(dict(openings=len(sequences),common=max(sequences.values(),default=0),first=len(first),wins=wins,pct=round(100*wins/len(first),1),stuck=len(first)-n,tries=len(runs),turns=st.median(x['turns'] for x in first)))
 assert n==sum(x['won'] for x in g.values())
 for a in g.values():
  if not a['won']:assert a['rows'][-1]['attempt']==5
 for r in rows:
  h=r.get('history',[])
  assert not any(i==j for i,j in zip(h,h[1:]))
  if not r['attempt']:assert r.get('aid','none')=='none'
 return dict(n=len(g),won=n,clean=len(good),limits=sum(x['limit'] for x in rows),tries=len(rows),
  retries=dist([len(x['rows'])-15 for x in good]),turns=dist([turns(x) for x in good]),
  times={s:[*dist([minutes(x,s) for x in good]),sum(240<=minutes(x,s)<=360 for x in good)] for s in [45,60,75,90]},
  final=dist([r['phase3'] for r in rows if r['phase3']]),stages=stages,
  used=Counter(x['aid'] for x in rows if x['attempt'] and 'aid' in x),
  announced=Counter(k for x in rows for k in x.get('history',[]) if k[0].isdigit()),
  resolved=Counter(k for x in rows for k in x.get('resolved',[]) if k[0].isdigit()))
def compare(m,n):
 a,b=d[m],d[n]
 keys=[k for k in a if done(a[k]) and done(b[k])]
 return dict(shared=len(keys),minutes75=dist([minutes(b[k],75)-minutes(a[k],75) for k in keys]),
  saved=sum(not a[k]['won'] and b[k]['won'] for k in a),lost=sum(a[k]['won'] and not b[k]['won'] for k in a))
# Exact matching until the first failure, before any assistance.
retries={m:[] for m in modes[1:-2]} if not validation else {}
for k in base if retries else []:
 idx=next((i for i,r in enumerate(d['none'][k]['rows']) if not r['win']),None)
 if idx is None:continue
 for m in retries:
  x=d[m][k]['rows']
  assert x[:idx+1]==d['none'][k]['rows'][:idx+1]
  assert x[idx+1]['attempt']==1
  retries[m].append(x[idx+1]['win'])
out={m:stats(d[m]) for m in modes}
comparisons=[('C2','D'),('D','light'),('D','fast')]
if not validation:comparisons.extend([('C2','legacy'),('none','D'),('legacy','D'),('none','energy')])
out['matched']={m+'-'+n:compare(m,n) for m,n in comparisons}
for k in base:
 assert [r for r in d['D'][k]['rows'] if r['stage']<15]==[r for r in d['fast'][k]['rows'] if r['stage']<15]
if not validation:
 from pathlib import Path
 old=json.loads(Path(__file__).with_name('balance.json').read_text())['C2']
 for x,y in zip(old['stages'],out['C2']['stages']):
  assert all(y['first' if k=='n' else k]==v for k,v in x.items())
out['firstRetry']={m:[sum(v),len(v)] for m,v in retries.items()}
print(json.dumps(out,indent=2,sort_keys=True,ensure_ascii=False))
