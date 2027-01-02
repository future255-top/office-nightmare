# B11.14 · Grand Auditor · deviaty súboj

## B11.14a · Povinná Hex a dočasné vylepšenie

[Príprava](../v2/campaign/auditor-prep.mjs) využíva pravidlá D5. Od potvrdenia siedmej odmeny poskytuje jadro informáciu, že do deviateho súboja treba Hex. Až po ôsmej odmene sprístupní výber dvoch ďalších hrdinov. Hex môže stáť na ktoromkoľvek mieste. Ak padla v ôsmom boji, v príprave dostane polovicu zdravia zaokrúhlenú nahor. Ostatní vyradení ostávajú mimo výberu.

Ak nemá žiadnu vylepšenú kartu, jej prvá vybavená základná karta dostane dočasne úroveň II. Ani táto úroveň, ani návrat Hex neprepíšu ôsmu výhru. [Testy](../v2/campaign/test-auditor-prep.mjs) zahŕňajú aj vylepšenú kartu v rezerve, staršie zranenie a odmietnutie poškodenej pozície. Náhľad neukazuje ruku a nezačína boj. Deväť výhier zatiaľ jadro neumožňuje.

Prešlo 5 kontrol vrátane 756 príprav v siedmich poradiach záchran. Na troch uložených trasách po Firewalle bolo podľa vyradených hrdinov dostupných 36, 21 a 28 trojíc.

## B11.14b · Potvrdenie zostavy a otvorenie spisu

Po výbere ôsmej odmeny confirmAuditor uloží zostavu a zmeny výbavy. auditorEntry obnoví ruku, zdravie a prvý Záznam o pochybení. Semeno sa počíta pre deviaty boj so zachovaním pôvodnej postupnosti kariet D5. Na troch zmluvách má boss 151, 168 a 173 HP. Prvý útok má silu 14, 16 a 17. Dočasná II patrí iba do súboja. Námietka Hex vyžaduje živú Hex a kladnú prirážku pri základnom útoku. Na začiatku nie je dostupná.

Na troch uložených trasách semena 47 prešli náhradná kópia v pamäti, odmietnutie duplicitnej a pozmenenej zostavy, zlyhanie zápisu aj návrat do druhej kuchynky so stratou siedmej a ôsmej výhry. [Skúšky](../v2/campaign/test-auditor-opening.mjs) v repozitári vytvárajú trasy od začiatku.
