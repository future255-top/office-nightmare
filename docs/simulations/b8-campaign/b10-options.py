from pathlib import Path
import json,sys
from statistics import median
w=Path(sys.argv[1])
keeper=[];teams={13:[],14:[],15:[]}
for p in ['steady','rotate']:
 for i in [40000,60000]:
  path=f'{p}-{i}'
  xs=list(map(json.loads,(w/('options-'+path)).open()))
  assert len(xs)==84
  for x,y in zip(xs,map(json.loads,(w/('v-'+path)).open()),strict=True):
   for r in x['rows']:
    trial=r.pop('probe',None)
    if not trial:continue
    if r['stage']==2:keeper.append((x['seed'],r['win'],trial))
    else:teams[r['stage']].append(trial)
   assert x==y
def compare(batch):
 result={'n':len(batch),'original':sum(win for _,win,_ in batch)}
 for name in ['balance','cost']:
  a=[(win,probe[name][1]) for _,win,probe in batch if probe[name][0]>=0]
  gain=sum(y and not x for x,y in a);loss=sum(x and not y for x,y in a)
  result[name]=dict(swaps=len(a),gain=gain,loss=loss,wins=result['original']+gain-loss)
 return result
out={'total':compare(keeper),'keeper':{n:compare([x for x in keeper if n<x[0]<=n+6]) for n in range(40000,80000,10000)},'teams':{}}
for n,rows in teams.items():
 assert len(rows)==len(keeper)==336
 assert all(set(r)==set(rows[0]) for r in rows)
 out['teams'][n]={h:dict(wins=sum(r[h][0] for r in rows),turns=median(r[h][1] for r in rows)) for h in rows[0]}
print(json.dumps(out,indent=1))
