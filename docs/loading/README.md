# Načítanie · dve rady

[100 herných tipov](herne.md) · [100 pracovných tipov](pracovne.md)

Každá zobrazená načítavacia obrazovka má dve jasne oddelené časti s nadpismi **Herný tip** a **Tip, ktorý ti v hre nijak nepomôže**. Ruší sa pôvodný pomer 40/60, samostatný tip aj automatický prechod. Po príprave obsahu sa aktivuje tlačidlo **Pokračovať**. Žiadny časovač ani umelé predlžovanie načítania. Prednačítanie na pozadí samo neotvára obrazovku.

## Integrácia do klienta

1. Načítaj oba lokálne texty cez catalog(game,work). Pre PWA ich zahrň do offline balíka. Zachovaj poradie piatich rád o bossoch podľa postupu D5.
2. Raz pri otvorení zavolaj pick(bank,{wins,heroes,pairs},history). Použi počet dokončených súbojov, identifikátory zachránených hrdinov a príznak vysvetlených dvojíc. Prvých 30 rád je dostupných od začiatku. Nový výber patrí iba novej obrazovke.
3. Ulož obe histórie na úrovni zariadenia mimo troch pozícií kampane. Pri zmene orientácie či obnove tej istej obrazovky ponechaj výber. Po minutí dostupných textov v danej kategórii sa použije najdávnejšie čítaný vhodný tip. Nové odomknuté rady majú prednosť.
4. screen(root,selection,ready,proceed) očakáva dve sekcie s h2 a p, tlačidlo Pokračovať a prísľub pripravenosti. Pri zlyhaní ponúkne klient opakovanie načítania s rovnakou dvojicou. Pri zatvorení zavolaj vrátenú funkciu na odstránenie obsluhy.
5. Tipy pre pracovný život sprístupni aj v Kancelárskej príručke. Ukážka so všetkými odomknutými textami je samostatný test. Nasadenie do PWA, perzistencia profilu a kontrola na telefóne zostávajú otvorené.

Test modulu spustíš cez `node --test docs/loading/tips.test.mjs`.
