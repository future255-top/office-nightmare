import json,sys
from statistics import median
from pathlib import Path
runs=[json.loads(line) for path in sys.argv[1:] for line in open(path)]
seeds={i+j for i in [40000,50000,60000,70000] for j in range(1,7)}
rescues={x['rescue'] for x in runs}
assert len(rescues)==7 and len(runs)==336
assert {(x['seed'],x['policy'],x['rescue']) for x in runs}=={(s,p,r) for s in seeds for p in ['steady','rotate'] for r in rescues}
assert all(x['shield']==12 and x['boost']==3 and x['powers'] for x in runs)
old=json.loads(Path(__file__).with_name('d5.json').read_text())['12']
def report(group):
 xs=[x for x in runs if group=='all' or x['policy']==group]
 rows=[r for x in xs for r in x['rows']]
 completed=[x['rows'] for x in xs if x['won'] and not any(r['limit'] for r in x['rows'])]
 def minutes(rs,sec):return 57.5+sum(r['turns'] for r in rs)*sec/60+.5*(len(rs)-15)
 first=[[r for r in rows if r['stage']==i and not r['attempt']] for i in range(1,16)]
 wins=[sum(r['win'] for r in a) for a in first]
 return dict(n=len(xs),attempts=len(rows),finished=len(completed),rawWins=sum(x['won'] for x in xs),
  flagged=[[x['seed'],x['rescue'],x['policy'],r['stage'],r['attempt']+1,r['turns'],r['limit']] for x in xs for r in x['rows'] if r['limit'] or r['turns']>=40 or (not x['won'] and r is x['rows'][-1])],
  previous=old[group]['first'],first=wins,entered=list(map(len,first)),retries=median(len(rs)-15 for rs in completed),
  times={sec:dict(median=median(minutes(rs,sec) for rs in completed),target=sum(240<=minutes(rs,sec)<=360 for rs in completed)) for sec in (60,75,90)})
print(json.dumps({g:report(g) for g in ['all','steady','rotate']},indent=1))
