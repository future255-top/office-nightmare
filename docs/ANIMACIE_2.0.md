# Animácie súbojov 2.0 – pracovný plán

Schválené sú [bojisko R2.1](visuals/bojisko-R2.1.png) a [víťazstvo R2.2](visuals/vitazstvo-R2.2.png). Implementácia pohybu je návrh. Bez nasadenia, zmien zvukov, pravidiel, sily kariet alebo uložených kampaní.

## Technický základ

Východisko 039a2ee9 na v2-3d. Canvas 2D v illustrated-renderer.js prekresľuje aktívnu akciu. r8-motion.js používa pre tri postavy 16 snímok a jeden bod kúzla na postavu. battle-presentation.js oddeľuje herné udalosti od vykreslenia. Zachovať túto hranicu. Zaznamenať polohu oboch dlaní, chodidiel, hrude, papúľ a zásahu pre každý relevantný záber. Všetky body prevádzať rovnakou transformáciou ako kresbu, vrátane zrkadlenia. Zásah synchronizovať s udalosťou poškodenia.

## Poradie a podmienky postupu

1. A0 – Záloha, snímky v13 a samostatná skúšobná scéna R2.1. Oddeliť pozadie, tiene, postavy, mágiu a rozhranie. Porovnať mierku, siluety, farby a polohu chodidiel oproti predlohe. Pri chýbajúcich vrstvách schváliť čistý statický záber pred pohybom.
2. A1 – Chronos a Hydra. Pripraviť slučku dýchania, obojručný útok, kontakt s hrudným znakom, reakciu a návrat. Blender pre priestorové pózy, oporu nôh a trajektórie. Ručne skontrolované kreslené medzifázy v pôvodnom štýle. Prehrať normálne, spomalene aj po snímkach. Pred rozšírením schváliť ukážku.
3. A2 – Pokojový pohyb tímu a bossa. Nezávislé rytmy dýchania, šatka, pohyb rúk, oddelené krky, oči a krídla. Stabilná kamera a ukazovatele. Pozastaviť mimo záberu, v pauze a pri skrytej karte prehliadača.
4. A3 – Nové útoky a kúzla po postavách. Zámer, príprava, vypustenie, let, dopad a návrat. Chronos používa obe ruky a matematické obrazce, Aegis kryštál a lomené plochy štítu, Ember plameň a žeravé úlomky. Elixir po odomknutí. Ultimátky majú tri kľúčové pózy spojené medzifázami, východiskové trvanie 3,2 s.
5. A4 – Hydra útočí z konkrétnej papule, pri plošnom útoku zasiahne správne ciele. Odlišné reakcie na plný blok, čiastočný prienik, zásah, prelomenie štítu, liečenie, priebežný efekt a vyradenie. Skontrolovať aj zelený štít a prerušovanie akcií.
6. A5 – Porážka bossa, víťazstvo a odmeny R2.2 bez zmeny mierky alebo polohy hrdinov. Pôvodná hodnota → zelená nová hodnota, NEW len na novej karte. Zachovať filtrovanie, listovanie a jedno potvrdenie.
7. A6 – Testy v prehliadači aj na Samsungu A36. Cieľ 60 snímok/s, pri záťaži najprv obmedziť sekundárne častice. Skontrolovať pamäť, dlhé zápasy, pauzu, návrat, znížený pohyb a rôzne pomery strán. Až po schválení preniesť systém na ďalších bossov a postavy.

## Kontrola kvality

Snímkové hárky WebP s priehľadnosťou a samostatné efekty. Podľa meraní zvážiť WebGL len pre svetlo a častice. FFmpeg na kontrolné videá, Playwright na opakované rovnaké herné situácie. Ručne preveriť každú novú snímku, najmä ramená, lakte, zápästia, účes, okuliare, prívesok, kontakt s podlahou a zdroje kúziel. Bez naťahovania celej ilustrácie. Porovnať výsledok rovnakého súboja so zapnutým a vypnutým pohybom. Pred každým zásahom záloha, po podbloku testy a záznam. Nasadenie len na samostatný pokyn.