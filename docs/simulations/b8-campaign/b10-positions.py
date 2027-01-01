import json,sys
from collections import Counter
from pathlib import Path
w=Path(sys.argv[1])
keep=[];late={s:[] for s in [13,14,15]}
for policy in ['steady','rotate']:
 for offset in [40000,60000]:
  path=f'{policy}-{offset}'
  a=list(map(json.loads,(w/('pos-'+path)).open()))
  b=list(map(json.loads,(w/('v-'+path)).open()))
  assert len(a)==len(b)==84
  for x,y in zip(a,b):
   for r in x['rows']:
    trial=r.pop('probe',None)
    if not trial: continue
    s=r['stage']
    assert not r['attempt']
    if s==2:
     assert len(trial['hands'])==len(trial['results'])==20
     assert all(len(set(h))==5 for h in trial['hands'])
     keep.append((x['seed'],int(r['win']),sum(trial['results'])))
    else:
     assert len(set(trial['pair']+['aegis','ember']))==4
     if s==13:assert 'nexus' in trial['pair']
     late[s].append(trial['tests'])
   assert x==y
assert len(keep)==336
out={}
for stage,rows in late.items():
 assert rows
 counts={h:[sum(t[h][j] for t in rows) for j in range(3)] for h in ('aegis','ember')}
 flips={h:sum(len(set(t[h]))>1 for t in rows) for h in counts}
 out[str(stage)]=dict(n=len(rows),wins=counts,flips=flips)
out['keeper']={}
for start in [40000,50000,60000,70000]:
 group=[(a,b) for seed,a,b in keep if start<seed<=start+6]
 assert len(group)==84
 out['keeper'][start]=dict(original=sum(a for a,b in group),swaps=sum(b for a,b in group),
  lostToWin=sum(b for a,b in group if not a),winToLost=sum(20-b for a,b in group if a),rescued=sum(not a and b>0 for a,b in group))
print(json.dumps(out,indent=1))
