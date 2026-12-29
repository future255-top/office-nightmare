# Office Nightmares – pravidlá projektu

## Nadradené rozhodnutie používateľa (28.12.2026): ilustrované kartové RPG
**Jediná záväzná výtvarná predloha je posledný dodaný obraz boja s Excel Hydrou, Aegis/Chronos/Ember a piatimi kartami.** Používateľ chce čo najpresnejšiu zhodu celej hry s týmto obrazom. Vizuál a karty majú prednosť pred technológiou animácie. Kvalitné vrstvené 2D ilustrácie so vzhľadom detailnej štylizovanej 3D maľby sú finálny smer. Žiadny ďalší model-first, Blender, GLB, rigging, Quaternius, retarget ani generovanie old-style assetov. Staršie prototypy a rozporné výtvarné zadania sú archív, nie backlog. Vetva `backup/v2-before-illustrated-20261228` zachováva stav pred zmenou; privátne 3D zálohy nezverejňovať.

- **Výhradne landscape:** pri otváraní na výšku neukazovať interaktívnu hru, iba výzvu na otočenie; fullscreen sa pokúsi zamknúť orientáciu na šírku, pri obmedzeniach prehliadača funguje manuálne otočenie bez resetu. Privátny 2.0 playtest oddelene od verejného 1.x. Landscape 16:9: detailná nočná kancelária, dominantný boss, trojica hrdinov zozadu/3/4, svietiace kruhy, kompaktné zdravie/intencie hore, výrazné zdobené ilustrácie kariet dole; tmavomodrý HUD, zlaté akcenty.
- Postavy môžu byť statické. Namiesto 3D modelu vyrábať potrebné obrazové kľúčové pózy (idle, cast/attack, guard, hit, defeat; podľa potreby victory) s konzistentným outfitom, tvárou, proporciami, perspektívou, svetlom a zarovnaním chodidiel. Efekty ako štíty, projektily, matematika a oheň vrstviť samostatne; animovať len tam, kde to podporuje vizuál. Netreba 100 obrázkov na jednu animáciu.
- Chronos károvaná hnedá košeľa, tmavé nohavice, okuliare, brada, hnedé vlasy, červené matematické symboly a Σ podľa poslednej predlohy; Aegis šedý vrch, béžové nohavice, modrá ochrana; Ember blond bob, červený vrch a šál, tmavé nohavice, oranžový oheň; Elixir zelené hojenie. Nevnášať nekonzistentné staré dizajny.
- Ulti / špeciálne schopnosti: tri odlišné obrazové kľúčové pózy (príprava, zhromažďovanie energie, vypustenie), dlhšia animácia, energiu viditeľne zbierať z okolia, silný tematický vrstvený efekt; bežné karty nech sú kratšie. Nemeň pravidlá ani cenu bez zadania.
- Každá karta má vlastnú kvalitnú, významovo relevantnú ilustráciu, energetickú cenu, slovenský názov a skutočný dynamický účinok. Chronos červená, Aegis modrá, Ember oranžová, Elixir zelená. Priorita: čitateľnosť na mobile a pôsobivý art.
- Prvé MVP ostáva 4 hrdinovia, 2 bossovia, 12 štartovných + 4 odomykateľné karty, tri postavy v súboji. Po schválení prvého ilustrovaného výrezu pokračovať ďalšími vizuálmi v tom istom štýle. Nevyžadovať schválenie samostatných 3D modelov; nepredkladať zbytočné koncepty; predkladať funkčné vizuálne podbloky.
- Externé assety len bezplatné s jasnou licenciou umožňujúcou úpravy, komerčné použitie a redistribúciu; preferovať originálne projektové ilustrácie. Evidencia pôvodu a hashov, bez skutočných mien kolegov a súkromných fotografií v public repozitári.

## Poznatky z playtestu 29.12.2026
- **Nové pravidlo vizuálnych zmien:** najprv predložiť obrazový návrh celého menu, hrdinských VFX, zvýraznenia oprávnených cieľov, boss štítov a rámy kariet; po používateľovom výslovnom schválení až implementovať. Náčrty archivovať oddelene od aktívnych assetov. Technické/audio opravy môžu ísť priamo do privátneho playtestu.
- Zachovať natívne proporcie všetkých arén a boss póz, používať rovnomerné škálovanie/crop a jasnú perspektívu: boss vzadu na podlahe, hrdinovia v popredí. Ochrana vizuálne smeruje k bossovi, nesmie zakrývať hrdinu veľkou modrou mriežkou. Dodatočné menu tlačidlá vizuálne zjednotiť s R5 rámami.
- V menu/výbere/detailoch použiť schválené tvárou viditeľné ilustračné pózy, nie zadné bojové sprity. V boji všetky postavy smerujú dovnútra k bossovi; vizuálna formácia nezávisí od poradia klikania, engine a výpočet cieľa ostávajú podľa ID.
- Menu hudba po povolenom dotyku/kliknutí; viditeľný stav prehrávania, neprepisovať uložené hlasitosti. Reálny posluch na mobile overiť. Odmeny musia byť skutočné ilustrované karty s aktuálnymi hodnotami, nie zoznam obyčajných tlačidiel.
 
## Vývojový workflow
1. GitHub `future255-top/office-nightmare` je zdroj pravdy. Načítaj AGENTS, ROADMAP_2.0, PROGRESS_2.0, BACKLOG, CHANGELOG, GAMEPLAY_2.0, HEROES a BOSSES; pre 1.x ROADMAP/PROGRESS.
2. Pokračuj v existujúcom engine na vetve `v2-3d` (historický názov vetvy, vizuál je už 2D). Zachovaj fungujúce mechaniky, príbeh, uloženia a separáciu 1.x. Nemeň balans bez zadania.
3. Pracuj po malých podblokoch. Zálohuj funkčný checkpoint pred zásadnou zmenou; neprepisuj živý 1.x playtest.
4. Testuj funkčné karty, výber cieľa, stav kampane, mobil/desktop, dostupnosť artu; pravdivo zaznamenaj obmedzenia. Nezamieňaj ilustráciu, mockup ani nepotestovaný asset za funkčnú hru.
5. Aktualizuj PROGRESS_2.0, PROGRESS, BACKLOG, CHANGELOG, podľa potreby ROADMAP a manifest, vytvor commit. Komunikuj po slovensky, predkladaj konkrétne výsledky na schválenie.
