# B07 · Dôkazový základ

BD55 `60870bee90af2542062d8fceb50fe6fac75c6398` bol pred zásahom uložený a skontrolovaný ako 180 súborov. Pripnutý engine pre test je B11.12c `f795b2eeb784fd656679a77e83feb14f14278df1`. Pri štarte bola vetva v2-3d o štyri commity ďalej na `155d943e013cd1aafeaca9ad16aad131ef1955a2`. Novšie zmeny zasahujú aj meeting-path, path a druhú kuchynku kvôli ďalším bojom. Nepremiešavať verzie počas merania.

|Čo sleduje klient|Dôkaz|Kedy mlčí|
|---|---|---|
|Vstup|confirmMeeting, primárny zápis, readSave, currentMeeting, prázdny žurnál|room2, film 11a, zvyšný run.s Keepera|
|Príkaz|Zhodný začiatok meetingLog.events, jeden nový príkaz, last.move a pôvodné legal.moves|Náhľad, zlyhanie zápisu, stará pozícia, cudzie okno|
|Avízo|announcement a last.announcement, potom prepočet po akcii|Zmena cieľa ani sily nie je zásah ani dôkaz učenia|
|Vykonanie|last.result.strike, blocked a loss, zmena živých identít|Koniec pred úderom alebo nulové poškodenie nedostáva komentár o zásahu|
|Koniec|battle.outcome a free7 alebo pri automatickej obnove priamo meetingDone|Pri odmene, scéne 11b, prehre a internom draw bez posledného zásahu|
|Návrat|Aktívna zmluva, obe návštevy kuchynky, história druhej a index nového pokusu|História po návrate má inú identitu aj s rovnakou rukou|

`encounter5` preberá stage 7 a oddeľuje ho od pôvodného `mechanics5`. `mechanics6` používa výlučne dvojicu potvrdených snímok. `priority5` a `session5` ostávajú pôvodnými vstupmi pre B03–B06. Pre B07 je potrebné viazať potvrdenie aj na okno hostiteľa. `fixtures6` používa cestu k externej kópii, jej prehratie pravidiel samo osebe nepreukazuje zápis kampane.
