# BD25 · Reakcie na štýl

Výhry hráča z 210 na stĺpec. Vpravo počet iných sekvencií útokov pri najsilnejšej reakcii oproti D5. Každý riadok používa tie isté otvorenia Pracovného dňa z dvoch skupín po siedmich cestách, 14 na bossa. Spolu 1 680 vstupov × 4 behy. Rozpis podľa protivníka a obojstranné zmeny výhier sú v styles.json.

|Štýl|D5|Osobnosť|Mierna|Silná|Iná sekvencia|
|---|---:|---:|---:|---:|---:|
|Útok|123|133|133|134|54|
|Obrana|197|197|197|196|61|
|Liečenie|169|179|179|179|54|
|Kombá|200|203|200|200|41|
|Šetrenie ulti|182|187|186|186|48|
|Skoré ulti|177|190|189|188|53|
|Experiment|142|143|142|141|60|
|Začiatočník|163|165|162|163|45|

Útok, obrana a začiatočník používajú pôvodných botov. Ostatné politiky vychádzajú z priemerného hráča. Vyberajú najväčší okamžitý úbytok chýbajúcich HP živých, dokončenie alebo prípravu dostupnej dvojice, odklad ulti nad 30 % HP bossa, dostupné ulti alebo deterministický index legálneho ťahu. Povinné akcie majú prednosť. Ide o preferencie v izolovanom súboji. Výber zostavy, nákupy a záverečný protokol zostávajú pôvodné.

`voice` pridá 5,5 percentuálneho bodu pri dostupnej preferovanej alternatíve, inak uberie dva. `react` a `strong` pridajú po úplnom krytí aspoň jedného cieľa 20 alebo 42 bodov násobených podielom ochoty zmeniť taktiku (1 − tvrdohlavosť). Po kombe body uberú. Krytie má prednosť a signál trvá jedno rozhodnutie. Hranice sú 2 až 95 %. Povinné prechody, prázdna ponuka a ochrana pred opakovaním zostávajú pôvodné. Zmena šance nezaručuje konkrétny útok. Boss nedostáva označenie stratégie.

Ani najvyššia citlivosť nezrušila všetky stratégie. Pri útoku hráči dokonca získali 11 výhier navyše v čistom súčte. Obrana a kombá majú vysokú úspešnosť už v D5. Malá vzorka spoločných otvorení a závislosť medzi súbojmi jednej cesty vylučujú záver o vyvážení celej kampane.
