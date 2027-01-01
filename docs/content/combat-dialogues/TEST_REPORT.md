# BD8 · Test dialógového systému

Spustenie z koreňa repozitára v Node.js 24 bez externých balíkov.

```sh
node --test docs/content/combat-dialogues/*.test.mjs
```

**14/14 testov prešlo.** Kontrolujú identity, odkazy, počet variantov, fázy, normalizovanú textovú zhodu, smer všetkých kombinácií, úlohy v tíme, živých účastníkov, návštevy bez povinných postáv, pamäť a obnovu. Cielené sondy s konštruovanými udalosťami a rôznymi semenami vyvolali všetkých 1 051 záznamov vrátane oboch poradí rečníkov v každej dvojici. Pri kontrole metadát sme výslovne doplnili mechaniku prediction k reakciám v prvej fáze Architekta.

## Reprodukovateľné priebehy

[trials.mjs](trials.mjs) používa 120 trojíc × 15 protivníkov × 2 pokusy. Dĺžky sú 4, 5, 7, 8, 9, 10, 11, 12, 15 a 18 ťahov. Priebeh zahŕňa úbytky členov, výhru, prehru, remízu, prekrytie výučbou a výber proti súperovi bez povinnej hrdinky vo voľnom režime. Rovnaké semeno dostane kontrolný priebeh bez obnovy. Každý z 3 600 uložených stavov prešiel JSON obnovou v polovici, kontrolou dvojitého odoslania rámca a porovnaním všetkých ďalších replík aj koncového stavu. V 1 800 opakovaniach sa úvod zmenil.

| Vzorka | Priebehy | Repliky bossov | Repliky hrdinov | Podpichovania | 3 až 4 boss | 1 až 2 hrdinovia |
|---|---:|---:|---:|---:|---:|---:|
| Krátke | 661 | 1 576 | 953 | 31 | 281 | 639 |
| Bežné, 7 až 12 ťahov | 2 001 | 7 886 | 3 761 | 204 | 1 996 | 2 001 |
| Dlhé | 662 | 2 648 | 1 311 | 75 | 662 | 662 |
| S výučbou | 276 | 545 | 255 | 0 | 0 | 255 |

Bežný priebeh mal priemerne 3,94 repliky bossa a 1,88 repliky hrdinov. Podpichovanie zaznelo v 10,2 % bežných priebehov a spotrebovalo obe repliky hrdinov. Päť bežných priebehov ostalo pod tromi vetami bossa. Systém nedopĺňa vety umelo. Ticho, neplatný účastník a ukončený pokus majú prednosť. Všetky limity a odstupy platili.

V dávke sa objavilo 647 rôznych záznamov. Zvyšok pokrývajú osobitné sondy. Ide o vstupné udalosti bez výpočtu boja. Frekvencie závisia od pripravených príležitostí. Nedokazujú pravdepodobnosť mechaník D5 ani dosiahnuteľnosť každej situácie v klientovi. Na zariadení treba odmerať čitateľnosť a čas, pri dlhých bojoch aj rozloženie ticha v závere.
