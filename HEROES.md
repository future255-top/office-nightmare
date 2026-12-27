# Hrdinovia

## MVP 2.0 – návrh hrateľnosti
Iba štyria hrdinovia: Chronos (navrhovaný červený Fighter), Aegis (modrý Tank), Ember (oranžový Fighter), Elixir (zelený Support); roly, štatistiky, tri štartovné karty a návrh ďalších kariet v [GAMEPLAY_2.0.md](GAMEPLAY_2.0.md). Roster a hodnoty čakajú na potvrdenie/testy. Anglické názvy a hodnoty 1.x nižšie sú historický základ, nie predpis 2.0. Zvyšných šesť postáv odložených.

## Vizuálny smer 2.0
Pre 3D verziu platí živý expresívny low-poly štýl podľa používateľovej montáže (27.12.2026): viditeľné fazety na modeloch a vlasoch, výrazné tváre, prirodzené pózy, kancelárske oblečenie s malým magickým akcentom, skutočné plynulé 3D animácie. Montáž je potvrdená konkrétna predloha všetkých zobrazených postáv; zachovať ich oblečenie, účesy, tváre a siluety. Chronos je muž v strede; Aegis je používateľom potvrdená žena v ľavej hornej bunke. Ember je používateľom potvrdená žena v hornej strednej bunke; Elixir je používateľom potvrdená žena v ľavej strednej bunke. Všetky štyri identity MVP sú priradené. Podrobnosti a schvaľovanie: [ROADMAP_2.0.md](ROADMAP_2.0.md). Nižšie uvedené opisy fantasy odevov platia pre 1.x, nie pre 2.0.

**Aegis 2.0:** modrý tank, potvrdená ľavá horná bunka montáže: sivý rolák, krémové široké nohavice, svetlé tenisky, tmavý nízky cop, strieborné kruhové náušnice a prívesok polmesiaca, hodinky. Jemná modrá holografická ochranná mágia, bez fyzickej zbroje. Model sheet R1 (6 pohľadov) výslovne schválený 28.12.2026, 2D podklad pre budúci model a rig.

**Ember 2.0:** oranžový fighter, potvrdená horná stredná bunka: blond bob, bordový sveter, červený šál, tmavé nohavice s manžetami, hnedé šnurovacie členkové topánky. Oranžové ohnivé dátové kúzla, subtílny žiariaci koniec šálu. Model sheet R1 (6 pohľadov) výslovne schválený 28.12.2026, 2D podklad pre budúci model a rig.

**Elixir 2.0:** zelený support, potvrdená ľavá stredná bunka: dlhé hnedé kučeravé vlasy, krémový top, zelené široké nohavice, hnedé topánky, hnedá taška s bylinkami a malou zelenou fľaštičkou. Zelená regenerujúca dátová mágia, drobné listové fragmenty. Model sheet R1 (6 pohľadov) výslovne schválený používateľom 28.12.2026, 2D podklad pre budúci model a rig.

**Chronos 2.0:** červený matematický analytik; vek približne 30 rokov, civilná károvaná košeľa, okuliare, upravená brada, mladšia tvár a plné vlasy. Magické prvky: číslice, funkcie, matice, znak Σ, bez časového motívu; model sheet R1 (6 pohľadov) výslovne schválený 28.12.2026; podklad pre budúci GLB/rig, nie hotový model. Jeho kúzla: Absolútna hodnota, Náhodná vzorka, Súčet hodnôt, Maticový súčin.

Známe herné názvy v historickej verzii 1.x: Chronos (čas), Ember (oheň), Aegis (obrana), Elixir (liečenie), Nox (temnota), Oracle (proroctvo), Hex (kliatby). Ďalšie existujúce postavy zistiť zo zdroja, nevymýšľať. Aurora je od v1.5 desiata hrateľná postava. Volt a Nexus sú ďalšie existujúce postavy.

Oracle: dlhé svetlohnedé vlasy. Hex: rovné hnedé vlasy. Aurora: blond vlasy, bielo-zlatý fantasy odev, tyrkysová mágia. Zachovať existujúci výtvarný štýl. Referenčné fotografie zostávajú v pôvodnom chate, nie v balíku. Od v1.4 majú Oracle a Hex nové fiktívne portréty, zadné idle a cast pózy podľa textového opisu a existujúcich atlasov (dist/assets/heroes-v14/). Fotografie neboli dostupné a nepoužili sa. V príbehových scénach zatiaľ pôvodné ilustrácie. Schopnosti nezmenené.

## Aurora – Svetelná mágka (v1.5)
- Odomkne sa po Leveli 4 spolu s Volt, automaticky aj v starších kampaniach. HP 33, sila 6, obrana 6, INT 9, rýchlosť 7, crit 7 %.
- Dawnlight: každá tretia úspešná karta Aurory dá +5 štítu živému spojencovi s najnižším percentom HP.
- Solar Flare (1 energia, 7 damage), Radiant Shield (1, 8 shield), Prism Burst (2, 8 damage + 3 heal pre každého živého), Dawn Ward (2, 7 team shield), Sun Lance (2, 14 pierce, 35 coinov), Halo (2, 8 team heal, 48 coinov), Rising Sun (3, 19 damage a +2 damage do konca ďalšieho ťahu, 68 coinov). Hodnoty sú základné, pred rankom a stat bonusmi. Prvé tri dostupné hneď, ďalšie od kapitoly 6. 
- Schválené samostatné portrét/idle/cast v dist/assets/heroes-v15/. Kombá ostávajú blok 04.

## Kombá – pracovné príklady, nie potvrdené existujúce mechaniky
- Chronos + Ember: Temporal Inferno (opakovaný ohnivý damage); používateľ videl Time Bolt + Ember Strike.
- Chronos + Aurora: Eternal Dawn (energia + heal).
- Aegis + Ember: Molten Fortress (štít + protiútok).
- Oracle + Hex: Forbidden Prophecy (oslabenie obrany + kliatba).
- Hex + Aurora: Eclipse (svetelný a temný damage).
- Elixir + Nox: Toxic Remedy (otrava + heal).
- Aegis + Aurora: Divine Bastion (skupinový štít).

Doplniť všetkých 45 dvojíc až po audite kompletného rosteru a schopností.

## Záväzný výtvarný smer pre 2.0
Existujúci vzhľad a assety 1.x sú zachované. Pre 2.0 používateľ výslovne potvrdil, že už dodané polygonálne postavičky sú konkrétne predlohy. Zachovať všetky civilné outfity, vlasy, proporcie, tváre a charakter; iba drobný fantasy akcent (prívesok, malé hodinky, svetelná runa). Už viditeľné jemné magické doplnky zachovať, nerobiť nový outfit. Nie je potrebné žiadať pôvodné fotografie. Pred 3D výrobou potvrdiť len prípadné nejasné priradenie identity k bunke montáže. Súkromnú predlohu nevkladať do verejného repozitára; žiadne reálne mená.
