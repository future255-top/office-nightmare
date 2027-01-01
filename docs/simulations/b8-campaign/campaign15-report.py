"""Aggregate complete paths only for time. Keep every reached stage for difficulty."""
import json,sys,statistics as st
from collections import Counter
data=[json.loads(line) for path in sys.argv[1:] for line in open(path)]
assert len({(a['seed'],a['rescue'],a['rotate'],a['loadout']) for a in data})==len(data)
def pct(v,p):
 a=sorted(v)
 i=(len(a)-1)*p
 return round(a[int(i)]+(a[min(int(i)+1,len(a)-1)]-a[int(i)])*(i-int(i)),2)
def describe(v):
 return [pct(v,x) for x in [.1,.5,.9]]
def time(a,seconds):
 return 5+15*3.5+(len(a['rows'])-15)*.5+sum(x['turns'] for x in a['rows'])*seconds/60
def totals(a):
 won=[x for x in a if x['won']]
 clean=[x for x in won if not any(r['limit'] for r in x['rows'])]
 return dict(n=len(a),finished=len(won),clean=len(clean),blocked=Counter(x['rows'][-1]['stage'] for x in a if not x['won']),
  turns=describe([sum(r['turns'] for r in x['rows']) for x in clean]),retries=describe([len(x['rows'])-15 for x in clean]),
  teams=st.median(len({tuple(sorted(r['team'])) for r in x['rows'] if r['win']}) for x in clean),
  heroes=st.median(len({i for r in x['rows'] if r['win'] for i in r['team']}) for x in clean),
  secondsToGoal=[round(st.median(60*(bound-57.5-(len(x['rows'])-15)*.5)/sum(r['turns'] for r in x['rows']) for x in clean),1) for bound in (240,360)],
  times={s:[*describe([time(x,s) for x in clean]),sum(240<=time(x,s)<=360 for x in clean)] for s in (30,45,60,75,90)})
def stage(data,i):
 allrows=[r for a in data for r in a['rows'] if r['stage']==i]
 first=[r for r in allrows if not r['attempt']]
 wins=sum(r['win'] for r in first)
 return dict(stage=i,first=len(first),wins=wins,pct=round(100*wins/len(first),1),attempts=len(allrows),
  stuck=len(first)-sum(r['win'] for r in allrows),firstTurns=describe([r['turns'] for r in first]),
  hp=st.median(r['startHP'] for r in first),limits=sum(r['limit'] for r in allrows),
  fullTeam=sum(r['win'] and all(r['life']) for r in first) if i<15 else None,
  pairs=sum(r['pairs'] for r in allrows),extra=sum(r['extra'] for r in allrows),triples=sum(r['secret'] for r in allrows),
  avgTurns=round(st.mean(r['turns'] for r in first),1))
def report(data):
 a=[r for x in data for r in x['rows']]
 f=[r for r in a if r['stage']==15 and r['phase3']]
 return dict(overall=totals(data),groups={str(i):totals([x for x in data if x['loadout']==i or x['rotate']==i]) for i in ['none','hydra','keeper',False,True]},
  stages=[stage(data,i) for i in range(1,16)],attempts=len(a),events={k:sum(r.get(k,0) for r in a) for k in ['pairs','extra','secret','ult','redirect','memory','fragment','found','total']},
  phase3=dict(n=len(f),turns=describe([r['phase3'] for r in f]),both=sum(r['used']==2 for r in f),target=sum(4<=r['phase3']<=6 for r in f),win=sum(r['win'] for r in f)))
assert len(data)==840
# Earlier traces counted flavour lines on string boss IDs. These never affect moves.
for path in data:
 for row in path["rows"]:
  if row["stage"]<14:row["memory"]=False
out=report(data)
for a in data:
 for i in range(1,16):
  rows=[r for r in a['rows'] if r['stage']==i]
  assert [r['attempt'] for r in rows]==list(range(len(rows)))
  if rows:assert not any(r['win'] for r in rows[:-1])
  if rows and not rows[-1]['win']:assert len(rows)==6 and a['rows'][-1]['stage']==i
 assert a['won']==(a['rows'][-1]['win'] and a['rows'][-1]['stage']==15)
probes=[json.loads(line) for path in sys.argv[1:] for line in open(path+'.probe')]
assert {(p['seed'],p['rescue'],p['g']) for p in probes}=={(a['seed'],a['rescue'],a['loadout']) for a in data}
assert len(probes)==420
out['probes']={k:sum(bool(p.get(k)) for p in probes) for k in ['stuck','heal4','heal8','old','focus']}
out['probes']['n']=len(probes)
out['withSecret']=sum(any(r['secret'] for r in a['rows']) for a in data if a['won'])
print(json.dumps(out,indent=2))
