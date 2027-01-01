from pathlib import Path
import json,sys
from statistics import median
w=Path(sys.argv[1])
def read(prefix):
 return [x for p in ['steady','rotate'] for x in map(json.loads,(w/(prefix+p)).open())]
base=read('exact-')
rev=read('rev-')
assert len(base)==len(rev)==168
assert base==[x for p in ['steady','rotate'] for x in map(json.loads,(w/('v-'+p+'-40000')).open())]
for a,b in zip(base,rev):
 assert all(a[k]==b[k] for k in ('policy','loadout','seed','rescue'))
 assert [r for r in a['rows'] if r['stage']<3]==[r for r in b['rows'] if r['stage']<3]
def summary(xs):
 rs=[r for x in xs for r in x['rows']]
 good=[x['rows'] for x in xs if x['won'] and not any(r['limit'] for r in x['rows'])]
 return dict(finished=len(good),limits=sum(r['limit'] for r in rs),attempts=len(rs),
  archFirst=sum(r['stage']==15 and r['attempt']==0 and r['win'] for r in rs),
  minutes=median(57.5+1.25*sum(r['turns'] for r in rows)+.5*(len(rows)-15) for rows in good))
print(json.dumps(dict(baseline=summary(base),candidate=summary(rev),different=sum(a!=b for a,b in zip(base,rev))),indent=1))
