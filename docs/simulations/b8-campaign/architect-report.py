"""Read the JSON inputs and all CSV partitions of the paired study."""
import sys,json,csv,statistics as st
from collections import Counter,defaultdict
inputs=json.load(open(sys.argv[1]))
prefix={(x['i'],x['seed']):x for x in inputs}
assert len(prefix)==360
counts=Counter(x.get('loss','reached') for x in inputs)
rows=defaultdict(list)
unique=set()
for path in sys.argv[2:]:
 for mode,i,seed,hp,j,n,out,cards,breaks,strikes in csv.reader(open(path)):
  key=mode,int(i),int(seed),int(hp),int(j)
  assert key not in unique
  unique.add(key)
  x=prefix[int(i),int(seed)]
  assert int(j)<0 or int(j)%3==int(seed)-1
  assert mode=='clean' or 's' in x
  assert int(cards)<=min(2,int(n))
  rows[mode,int(hp),int(j)>=0].append((int(n),out,int(cards),int(breaks),int(strikes),x['turn']))
report={'prefix':counts,'groups':[]}
for (mode,hp,support),group in sorted(rows.items()):
 expected=360 if mode=='clean' else counts['reached']
 assert len(group)==expected*(35 if support else 1)
 turns,out,used,breaks,strikes,early=zip(*group)
 report['groups'].append(dict(mode=mode,hp=hp,support=support,n=len(group),endings=Counter(out),
  median=st.median(turns),mean=round(st.mean(turns),3),short=sum(n<4 for n in turns),
  target=sum(4<=n<=6 for n in turns),long=sum(n>6 for n in turns),
  both=used.count(2),noCard=used.count(0),interrupted=sum(bool(n) for n in breaks),
  strike=sum(bool(n) for n in strikes),totalMedian=st.median(a+b for a,b in zip(early,turns)) if mode=='full' else None))
assert len(rows)==12
print(json.dumps(report,indent=2,sort_keys=True))
