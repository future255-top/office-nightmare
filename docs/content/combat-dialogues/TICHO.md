# BD27 · Kedy ponechať priestor pre ďalší hlas

[Meranie](silence.json) páruje nezmenené BD18 a rozšírený zber na 336 cestách. Zhodné odtlačky oboch behov po 253 395 krokoch, 5 817 pokusov. Všetky nové časovania dostali rovnaké udalosti. 4 414 bežných pokusov trvá 7–12 ťahov. Extrémov od 40 ťahov je iba 11. Medzera je počet celých tichých ťahov vrátane možného začiatku a konca. Priemer medzier je priemer najdlhšej medzery každého pokusu.

|Voľba|Boss Ø bežný|Tím Ø|Boss 3–4|Rozhovory|Podiel|Medzera Ø od 13|Medzera Ø od 40|Maximum od 40|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|bd18|3,55|1,51|4185|35|0,79 %|6,52|37,45|114|
|reserve|3,63|1,44|4278|31|0,70 %|6,66|37,45|114|
|interval|3,62|1,44|4276|47|1,06 %|5,97|36,91|114|
|health|3,61|1,47|4277|86|1,95 %|6,33|35,45|110|
|adaptive|3,60|1,47|4277|61|1,38 %|6,18|30,91|69|

- `bd18` je pôvodný zber s `reserve`. Samotné doplnenie mechaník v `reserve` uberá štyri rozhovory, pretože súťažia o rovnaké okno.
- `interval` predlžuje odstup a odkladá štvrtý hlas. `health` rozkladá hlasy podľa zostávajúcich HP. `adaptive` pridáva časové hranice pri stagnácii. Po 96 ťahoch môže uvoľniť tretí hlas aj v I. fáze Architekta. Odložené vety sa nehromadia. Na ďalší hlas musí existovať nová oprávnená udalosť.
- Kandidát dvojice po potvrdení základného komba má prah humoru navýšený o 2, 5 alebo 3 desatiny v poradí uvedenom vyššie. Zákazy pri ohrození, strate kolegu, nulovom humore, scéne a tutoriáli zostávajú. Ide o spoločné varianty načasovania a prahu, vplyv samotného prahu nemožno oddeliť.
- Elixir 50003, štvrtý pokus. Pri limite 120 pokles maxima zo 114 na 69, posledná veta v 97. ťahu. Samostatná diagnostika 193 ťahov mimo tabuľky má pokles zo 159 na 82. Ostali štyri repliky Architekta a jedna tímu. Je to kompromis, lebo nová príležitosť na druhú reakciu hrdinu sa nemusí objaviť. Hranice sú ladené aj na tomto prípade. Overiť na ďalšej vzorke.
- Do hráčskeho testu odporúčam porovnať pôvodných 0,79 % s cieľom **1–2 % bežných bojov** pri `adaptive`. Sleduj rozpoznanie vzťahu dvojice, preskočenia a rušenie pri čítaní avíza. Neprekročiť jeden rozhovor, štyri repliky bossa a dve hrdinské. Dlhú obrannú slučku treba posúdiť aj mimo dialógov.

V rozšírených aktívnych oknách sa objavilo 1365 potvrdení pre 23 odmenových dvojíc. ID 56, 57, 68, 69, 70, 72, 77 pokrýva len cielená skúška. Počty príležitostí zahŕňajú 1259 osamotení, 49 opakovaných omylov a 811 podpôr. Koncové okná vyhradené výsledku vysvetľujú rozdiel oproti meraniu samotnej mechaniky. Počet príležitostí sa nerovná počtu zobrazených viet.
