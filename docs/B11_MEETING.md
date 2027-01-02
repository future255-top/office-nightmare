# B11.12 · Meeting Puppeteer · siedmy súboj

## B11.12a · Vstup z druhej kuchynky

Po uložení tímu, výbavy a zmluvy v room2 uzamkne confirmMeeting voľbu v meetingOpening. Až meetingEntry sprístupní päť kariet, päť bodov energie a Tichý súhlas. [Test vstupu](../v2/campaign/test-meeting-opening.mjs) kontroluje prvý cieľ, chýbajúce dva hlasy, HP bossa 137, 152 a 157 podľa zmluvy, aj obnovu pri výpadku zápisu. Vstup na Pracovnom dni sa porovnával s rozdaniami simulátora.

Prešlo 24 kontrol vstupu, kuchynky a pravidiel hlasovania aj 33 historických testov B7. Na trase 47 bolo overených 84 zostáv na každej z troch zmlúv.

## B11.12b · Hlasovanie, poradie rečníkov a dve obmeny útokov

[Boj](../v2/live/meeting-rules.mjs) používa spoločné pravidlá hlasovania B7. Druhý odlišný hrdina zmení poradie programu, pri účasti dostávajú prednosť ďalší dostupní rečníci. Úplný blok zastaví rast námietky. Obmena 7a sleduje poradie bežných kariet, 7b vyhodnocuje dvojice. Náhľad aj zásah používajú rovnaký prepočet. Po osobitnom útoku sa pred určením ďalšej fázy zohľadní aj odložený účinok kombinácie. [Kontroly](../v2/campaign/test-meeting-combat.mjs) pokrývajú obe obmeny, blok a hranicu pod blokom, 84 tímov a štyri rozdania. V 239 súbojoch sa vyskytla 7a a v 193 súbojoch 7b.

Zhodných 336 porovnaní s D5 na Pracovnom dni vrátane zdravia, útokov, presmerovaní, výsledku a prehratia príkazov. Priemerná automatická stratégia na jedinej trase 47 vyhrala 80, 64 a 38 z 84 súbojov podľa zmluvy. Nejde o úspešnosť ľudí.
