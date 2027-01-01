import json,sys
from pathlib import Path
from collections import Counter
w=Path(sys.argv[1])
tally={k:Counter() for k in ('used','play','fire')}
for p in ['steady','rotate']:
 for i in [40000,60000]:
  path=f'{p}-{i}'
  xs=list(map(json.loads,(w/('log-'+path)).open()))
  assert len(xs)==84
  for x,y in zip(xs,map(json.loads,(w/('v-'+path)).open()),strict=True):
   for r in x['rows']:
    ids=r.pop('comboLog')
    assert all(1<=n<=85 for n in ids)
    assert len(ids)==r['pairs']+r['secret']
    assert sum(n>55 for n in ids)==r['extra']
    tally['used'].update(ids)
    for k in ['play','fire']:tally[k].update(r[k])
   assert x==y
out={}
for label,lo,hi in [('base',1,45),('secret',46,55),('reward',56,85)]:
 out[label]={i:tally['used'][i] for i in range(lo,hi+1)}
for k in ('play','fire'):out[k]=tally[k]
print(json.dumps(out,indent=1,sort_keys=True))
