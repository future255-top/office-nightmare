"""Aggregate paired campaign starts and retain stage-specific denominators."""
import json,sys,statistics as st
modes=['control','A','B','C','C2','C3']
data={m:{} for m in modes}
for path in sys.argv[1:]:
 for line in open(path):
  a=json.loads(line)
  key=(a['seed'],a['rescue'],a['rotate'],a['loadout'])
  d=data[a['mode']]
  assert key not in d
  d[key]=a
base=data['control']
assert len(base)==168 and all(d.keys()==base.keys() for d in data.values())
for k in base:
 def early(m,n):return [r for r in data[m][k]['rows'] if r['stage']<=n]
 assert early("C",11)==early("C2",11)
 assert early("C2",14)==early("C3",14)
 for m in modes[1:]:
  assert early(m,2)==early('control',2)
  assert early(m,5)==early('A',5)
def quant(v):
 a=sorted(v)
 return [a[round((len(a)-1)*q)] for q in [.1,.5,.9]]
def clean(a):return a['won'] and not any(r['limit'] for r in a['rows'])
def turns(a):return sum(r['turns'] for r in a['rows'])
def minutes(a,s):return 57.5+.5*(len(a['rows'])-15)+turns(a)*s/60
common=[k for k in base if all(clean(d[k]) for d in data.values())]
def summarize(d):
 rows=[r for a in d.values() for r in a['rows']]
 good=[a for a in d.values() if clean(a)]
 stages=[]
 reached=len(d)
 for i in range(1,16):
  attempts=[r for r in rows if r['stage']==i]
  first=[r for r in attempts if not r['attempt']]
  assert len(first)==reached
  wins=sum(r['win'] for r in first)
  reached=sum(r['win'] for r in attempts)
  stages.append(dict(n=len(first),wins=wins,pct=round(100*wins/len(first),1),stuck=len(first)-reached,tries=len(attempts)))
 assert reached==sum(a['won'] for a in d.values())
 return dict(n=len(d),won=reached,clean=len(good),attempts=len(rows),limits=sum(r['limit'] for r in rows),
  turns=quant([turns(a) for a in good]),retries=quant([len(a['rows'])-15 for a in good]),
  times={s:[st.median(minutes(a,s) for a in good),sum(240<=minutes(a,s)<=360 for a in good)] for s in [45,60,75,90]},
  pairedN=len(common),pairedExtraMinutes75=quant([minutes(d[k],75)-minutes(base[k],75) for k in common]),
  final=quant([r['phase3'] for r in rows if r['phase3']]),stages=stages)
print(json.dumps({m:summarize(d) for m,d in data.items()},indent=2))
