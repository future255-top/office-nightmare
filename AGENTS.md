# Office Nightmares – pravidlá projektu

Vyvíjaj existujúcu fantasy kartovú RPG hru z kancelárskeho prostredia. Zachovaj jej vizuálnu identitu, funkčné mechaniky a príbehovú kontinuitu. Komunikuj po slovensky; zachovaj existujúci jazyk herného rozhrania a anglické názvy schopností. Skutočné mená kolegov sú výhradne interné, nikdy ich nezobrazuj v hre.

## Povinný workflow
1. Získaj originálny zdrojový kód a assety, over ich verziu a vytvor zálohu pred zásahom.
2. Prečítaj CURRENT_STATE.md, BACKLOG.md, ROADMAP.md a PROGRESS.md.
3. Realizuj jeden blok alebo menší podblok; nevykonávaj všetky zmeny naraz.
4. Over existujúce mechaniky v kóde, nevymýšľaj ich hodnoty. Zachovaj uložený progres alebo priprav migráciu.
5. Testuj funkčnosť, regresie, mobil aj desktop; zaznamenaj skutočné výsledky.
6. Aktualizuj PROGRESS.md a CHANGELOG.md, vytvor checkpoint. Publikuj až funkčnú verziu.

Pri nedostupnom zdroji nevydávaj náhradnú hru za originál. Pri vyčerpaní limitu ulož rozpracovaný stav, ďalší krok a výsledky testov. Oddeľ generovanie grafiky od programovania. Neoznačuj neoverené zmeny ako hotové.

GitHub je centrálne úložisko. Po každom podbloku aktualizuj PROGRESS.md, BACKLOG.md a CHANGELOG.md a vytvor commit. Do verejného repozitára nevkladaj reálne mená ani súkromné fotografie.

## Samostatný projekt Office Nightmares 2.0
Pri úlohe k 2.0 načítaj ROADMAP_2.0.md a PROGRESS_2.0.md, pracuj izolovane na vetve `v2-3d`, nereštartuj existujúcu hru a nepublikuj rozpracované 3D zmeny na 1.x playtest. Landscape 16:9, Three.js skutočné 3D animácie, moderné civilné kancelárske oblečenie s malým fantasy akcentom. Staršie obrazové koncepty s fantasy odevmi sú len kompozičné/atmosférické referencie. Schváľ prvý plnohodnotný 3D vertical slice pred výrobou celého rosteru/kampane. Po každom podbloku aktualizuj PROGRESS_2.0.md a súvisiaci BACKLOG/CHANGELOG. Pre v1.x zostáva ROADMAP.md a PROGRESS.md.

Pri návrhu hrdinov 2.0 použi už dodanú 3×3 polygonálnu montáž ako záväznú konkrétnu predlohu, nie iba štýl. Zachovaj strih, farby, vrstvenie, vlasy, tváre, proporcie a doplnky, pridaj len subtílnu mágiu. Nežiadaj znovu referenčné fotografie, netvor nové outfity; iba pri nejednoznačnosti potvrď priradenie bunky ku konkrétnemu hernému ID. Žiadne súkromné predlohy ani mená do verejného GitHubu.

Záväzný výtvarný smer 2.0 (27.12.2026): živý, expresívny štylizovaný low-poly podľa najnovšej referenčnej montáže používateľa. Viditeľné polygonálne fazety, výrazné tváre, prirodzené pózy, plynulá kostrová animácia, civilný outfit a subtílna mágia. Realistické stvárnenie postáv v starších konceptoch ani primitívne testovacie modely neber za finálnu kvalitu. Koherentný polygonálny štýl aplikuj aj na bossov a prostredia. Montáž určuje konkrétne vzhľady; nejednoznačné priradenie k herným identitám potvrď. Podrobnosti v ROADMAP_2.0.md.

MVP 2.0 (27.12.2026): iba štyria hrdinovia, dvaja bossovia, tri štartovné karty na každého, role Tank/Fighter/Support; progres nových kariet a upgrade. Slovenské názvy analytických schopností, samostatná originálna ilustrácia každej karty, farba hrdinu (Chronos červená). [GAMEPLAY_2.0.md](GAMEPLAY_2.0.md) je aktuálny návrh mechaniky; starý engine nie je záväzný pre nový balans. Zvyšný obsah odložiť do výslovného schválenia MVP. Samostatné uloženia 2.0, žiadna zmena 1.x.

## Povinné schvaľovanie vizuálov (2.0, 27.12.2026)

Pred tvorbou finálnej grafiky alebo jej implementáciou priprav konkrétny vizuálny návrh (obrázok, mockup, model sheet alebo náhľad animácie podľa typu práce) a ukáž ho používateľovi priamo v chate. Platí pre scény/arény, menu a HUD, vzhľad kariet a ich jedinečné ilustrácie, hrdinov, bossov, 3D modely, efekty, animácie, ikony a všetky ostatné grafické prvky. Pokračuj do finálnej produkcie príslušného vizuálu až po výslovnom schválení používateľom; všeobecné „pokračuj“ bez predloženého návrhu nepovažuj za schválenie nového vzhľadu. Pri pripomienkach uprav návrh a opäť ho predlož. Zásadné zmeny schváleného návrhu predlož znovu. Už výslovne schválené nezmenené koncepty netreba opätovne schvaľovať; nové model sheets, konkrétne pohľady a animácie ukáž pred ich produkciou. Vychádzaj zo schváleného polygonálneho štýlu a konkrétnych predlôh. Do schválenia môže pokračovať programovanie a testovanie mechaník s existujúcimi neutrálnymi dočasnými placeholdermi; nesmú byť vydávané za finálnu grafiku. V PROGRESS_2.0.md eviduj stav vizuálu (návrh / čaká na schválenie / schválené / implementované a otestované).

**Spresnenie používateľa (27.12.2026):** Chronos má pri 3D modelovaní pôsobiť ako muž približne vo veku 30 rokov. Zachovať okuliare, upravenú bradu, civilnú károvanú košeľu a doplnky podľa predlohy, ale navrhnúť mladšiu tvár a prirodzené plné vlasy bez dojmu plešiny/ustupujúcej vlasovej línie. Model sheet najprv predložiť na schválenie. Každý hrdina má konzistentnú hlavnú farebnú identitu medzi magickými efektmi, doplnkami a kartami (rám, detaily, dominantné tóny unikátnej ilustrácie). Oblečenie z predlohy nepremaľovať len kvôli farbe karty; zjednotenie môže byť cez kúzla. Chronos červená, Aegis modrá, Ember oranžová, Elixir zelená. Karty jedinečné, nie identický obrázok prefarbený do rôznych farieb.

**Chronos 2.0 – matematika, nie čas (27.12.2026):** Chronos zostáva meno hrdinu a červený fighter, ale tematika je odteraz čísla, matematické funkcie, analýza dát a výpočty. Žiadne časové kúzla, hodiny, ciferníky, hodinky ako magický fokus, kalendáre alebo manipulácia s časom. Pri tvorbe 3D modelu zachovať civilnú košeľu, okuliare a bradu, mladší vzhľad približne 30 rokov a plné vlasy; časový doplnok z predlohy nahradiť malým červeným príveskom so znakom Σ alebo kompaktným analytickým fokusom (návrh na schválenie). Mágia: červené holografické čísla, matematické operátory, zátvorky, grafy a matice, nie časové kruhy. Všetky štyri karty majú jedinečný matematický art: Absolútna hodnota, Náhodná vzorka, Súčet hodnôt, Maticový súčin. Návrh A obsahuje starý časový motív a názvy; Chronosova časť je nahradená týmto zadaním, nie schváleným finálnym artom.

**Prirodzená anatómia pohybu (27.12.2026):** Realistická anatómia pohybu je záväzná aj pri štylizovaných polygonálnych postavách: rotácie hlavy, krku, ramien, trupu a končatín musia byť prirodzene koordinované. Pri prijatí support kúzla sa príjemca iba jemne natočí/oznámi reakciu postojom, nemusí pozerať na sesielateľa ani kameru, kým čelí bossovi. Žiadne neprirodzené pretáčanie kĺbov, hlavy proti trupu alebo skokové zmeny póz; pri potrebe väčšej rotácie sa plynulo zapojí trup a chodidlá. Zachovať čitateľnosť súboja a pôvodný štýl.

**Sekvenčná tvorba postáv (28.12.2026):** Vizuály hrdinov aj bossov riešiť po jednej konkrétnej postave. Pre aktuálnu postavu možno vytvoriť viac vizuálov, celotelový turnaround (spredu, zboku, zozadu) aj odlišné prirodzené pózy, detail tváre a kúziel. Všetky pohľady majú zachovať jednu identitu, outfit, farby a proporcie. Najprv predložiť návrhy v chate; až po výslovnom schválení alebo úprave aktuálnej postavy sa presunúť k ďalšej. Modelovanie až zo schváleného model sheetu; 2D náhľad nie je GLB/rig. Nezverejňovať súkromné predlohy/návrhy bez povolenia.
