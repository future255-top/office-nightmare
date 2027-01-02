# MP77 · Obnova na druhej návšteve

Node v24.24.0, Linux, ON/1 v pamäti. Každý prípad použil 30 dvojíc s rovnakým uložením Elixir 47, Home Office. Prvá zahrievacia dvojica sa nepočíta. Poradie pred a po sa striedalo. Časť merania prebiehala súbežne s ďalšími testami. Časy sú v milisekundách. Medián je priemer stredných dvoch hodnôt, p95 je 29. hodnota po zoradení. [Presné merania](performance6.json) · [Merací skript](bench6.mjs).

| Náhľad a potvrdenie | Pôvodný medián / p95 | Nový medián / p95 |
|---|---:|---:|
| free6 | 578.906 / 2320.263 | 458.197 / 1173.864 |
| free7 | 376.718 / 1002.066 | 352.585 / 683.295 |
| meetingDone | 362.693 / 1255.327 | 256.384 / 707.912 |

## Samostatné merania po zmene

| Pozícia | Bajty | Kontrola ON/1 | Path.readSave | JSON | CAS | Prvé načítanie | Náhľad | Potvrdenie | Návrat |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| free6 | 34404 | 0.213 / 1.559 | 70.918 / 189.473 | 0.256 / 2.301 | 0.851 / 10.28 | 126.454 / 507.415 | 208.431 / 732.678 | 221.613 / 641.373 | 458.197 / 1173.864 |
| free7 | 41313 | 0.192 / 1.741 | 82.464 / 276.932 | 0.265 / 2.857 | 0.938 / 11.971 | 91.07 / 247.424 | 89.961 / 223.361 | 196.272 / 478.748 | 352.585 / 683.295 |
| meetingDone | 41599 | 0.209 / 3.218 | 90.559 / 254.163 | 0.262 / 2.38 | 0.899 / 7.613 | 90.592 / 397.52 | 83.18 / 261.335 | 172.635 / 386.336 | 256.384 / 707.912 |

Kontrola tvaru, prehratie uloženej histórie enginom, serializácia aj samostatný skúšobný zápis sú nezávislé sondy. Ich časy sa nesčítavajú. Prvé načítanie zahŕňa projekciu. Návrat je súčet náhľadu a potvrdenia v jednej vzorke. Ide o teplý proces s novou inštanciou adaptéra pre každú vzorku. Úplná kontrola zálohy vrátane prehratia všetkých príkazov pri importe je ešte náročnejšia.

## Čo sa mení

Pri bezprostrednom náhľade po restore(s, revízia) sa môže využiť jediný už overený pohľad. Musí súhlasiť run, revízia, úplná serializácia aj porovnanie s nezávislou kópiou Path. Tvar ON/1 a zhoda všetkých polí sa kontrolujú vždy. Import bez revízie túto skratku nepoužíva. Nastavenie reuse na false ju vypína. Kontroly Path pri potvrdení, jednorazový náhľad aj transakcia zostali povinné.

Vo všetkých 90 dvojiciach sa zhodoval úplný výsledok vrátane náhľadu a nového koreňa. Test cache6 mení polia hrdinu aj históriu s novým kontrolným súčtom. Obe poškodenia sa odmietli. Vplyv na telefón a trvalé úložisko ostáva otvorený. Pred použitím v klientovi zmerať na zariadení, pri pomalom prehratí presunúť výpočet mimo hlavného vlákna.
