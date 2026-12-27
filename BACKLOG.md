# Schválené požiadavky a návrhy (18 bodov)

- [x] 01 Získaný originál Sites c224903; záloha ZIP s kódom, grafikou a audiom; 61 identických blobov v GitHube; baseline 6/6 testov. (2026-12-27)
- [ ] 02 Oracle a Hex: upraviť vzhľad podľa referencií, odlíšiť postavy, zachovať schopnosti a štýl; portréty aj bojové modely.
- [ ] 03 Aurora: desiata hrdinka, bielo-zlatý odev, tyrkysová svetelná mágia, Support/DPS. Dawnlight: každá tretia karta chráni najslabšieho spojenca; Solar Flare: damage; Radiant Shield: ochrana; Prism Burst: damage + team heal; Rising Sun: silný útok + dočasný buff. Vybalansovať.
- [x] 04 Bojové UI: väčší boss a kompaktný HUD oddelený od bojiska, stabilná veľkosť bojiska s kartami aj bez nich, neorezané pasíva pri výbere. Browser QA Levelu 1 na 320×568, 390×844, 510×936: 5 → 0 → 5 kariet bez zmeny rozmerov bojiska; 6/6 testov PASS. Publikované v0.7. Širší audit ostatných hrdinov/bossov a fyzických zariadení v bodoch 06/11. (2026-12-27)
- [x] 05 Bossovia: odstránené samostatné mechaniky troch hláv Hydry; zachovaná trojhlavá grafika a spoločné útoky. Automatizovaný kontrolér prešiel všetkých 6 levelov, preverenie obtiažností PASS; desktop prehliadač overil Level 1. Nasadené v0.6. (2026-12-27)
- [ ] 06 Testovať všetkých hrdinov, levely, mobil/desktop, zdieľanie, publikovanie a zálohu.
- [ ] 07 Overiť +4 HP odmenu, aktualizáciu UI a perzistenciu pri zmene zostavy. Návrh: permanentné max HP a aktuálne HP +4 aj rezervám; potvrdiť podľa existujúcej mechaniky.
- [ ] 08 Zobraziť všetky dostupné kombá pre zostavu, zvýrazniť vhodné karty, názov, efekt, animáciu.
- [ ] 09 Prehra nesmie resetovať hru: retry, zmena zostavy, návrat na nižší level na farmenie mincí, obchod. Zachovať progres, mince, odomknutia, permanentné bonusy. Návrh: permanentná odmena iba za prvé víťazstvo.
- [ ] 10 Po finálnom bossovi príbehový epilóg, rozhovory hrdinov, kancelársky humor, záverečné štatistiky.
- [ ] 11 Regresný test načítania obrázkov bossov (aktuálne podľa používateľa fungujú).
- [ ] 12 Prológ aj epilóg: automatický motion comic, 2.5D parallax, živé postavy, pohyb kamery, plynulé prechody, hudba, dialógové bubliny smerujúce k hovoriacemu, časovanie podľa textu, Pause/Resume/Skip. Prológ 60–90 s, epilóg 45–75 s, 5–8 scén (schválený koncept). Epilóg podľa víťaznej zostavy. Referencie na ďalšie overenie: Gravity Rush 2, E.X. Troopers, Max Payne 2.
- [ ] 13 Každá dvojica z 10 hrdinov má vlastné kombo (45). Tri hrdinovia tvoria 3 dvojice; používateľ chce 2 použiteľné kombá v boji, návrh výberu dvoch pred bojom zatiaľ nepotvrdený. Rôzne damage, heal, shield, taktické efekty, vlastné animácie a zvuky.
- [ ] 14 Desať bossov podľa BOSSES.md; unikátne tematické útoky a stupňovanie mechaník.
- [ ] 15 Prepočítať HP, damage, energiu, ceny kariet, ekonomiku a levelovanie; simulovať 120 trojčlenných zostáv. Silné útoky avizovať, umožniť obranu a viacero životaschopných zostáv.
- [ ] 16 Medium náročnejšie; návrh +15 % HP, +20 % damage, +25 % špeciálne útoky oproti súčasnému Medium, overiť simuláciami, nie slepo aplikovať. Easy/Medium/Hard/Nightmare sú navrhované úrovne.
- [ ] 17 Medzi bojmi klik na hrdinu otvorí schopnosti, pasíva, kombá, štatistiky a výbavu; nasadiť/vymeniť/odobrať predmety, porovnanie štatistík, NEW, upozornenie na loot, perzistencia aj pri zmene zostavy, prístup k rezervám. Sloty zbraň/brnenie/amulet sú návrh.
- [ ] 18 Audio: nahradiť Temporal Fracture hlbokým magickým zvukom narušenia času bez pískania; unikátne špeciálne spelly, ultimátky, kombá, bossovia, odlíšenie heal/shield/crit/debuff, synchronizácia, normalizácia hlasitosti, prevencia prekrývania, oddelená hlasitosť hudby a SFX.
