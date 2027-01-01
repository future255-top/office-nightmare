import json,sys
from collections import Counter
runs=[json.loads(line) for path in sys.argv[1:] for line in open(path)]
assert len(runs)==len({(x['seed'],x['policy'],x['rescue']) for x in runs})==168
assert all(x['shield']==12 and x['boost']==3 and x['seed'] in [*range(1,7),*range(10001,10007)] for x in runs)
out={}
for i in range(1,16):
 rows=[r for x in runs for r in x['rows'] if r['stage']==i]
 hits=Counter();total=shield=full=0
 for r in rows:
  events=r.get('audit',[])
  assert r['resolved']==[a['id'] for a in events]
  assert r['history'][:len(events)]==r['resolved']
  for a in events:
   hits[a['id']]+=1
   assert a['preview']==a['hit']
   for n,b in zip(a['hit'],a['blocked'],strict=True):
    assert 0<=b<=n
    total+=n;shield+=b;full+=int(b==n>0)
   if a['id']=='15a':assert a['prediction'] is None
   if a['id']=='15d':assert a['prediction'] is not None
 out[i]=dict(actions=hits,executed=hits.total(),announced=sum(len(r['history']) for r in rows),incoming=total,blocked=shield,fullTargets=full)
print(json.dumps(out,ensure_ascii=False,indent=1,sort_keys=True))
