# B11.12 · Meeting Puppeteer · siedmy súboj

## B11.12a · Vstup z druhej kuchynky

Po uložení tímu, výbavy a zmluvy v room2 uzamkne confirmMeeting voľbu v meetingOpening. Až meetingEntry sprístupní päť kariet, päť bodov energie a Tichý súhlas. [Test vstupu](../v2/campaign/test-meeting-opening.mjs) kontroluje prvý cieľ, chýbajúce dva hlasy, HP bossa 137, 152 a 157 podľa zmluvy, aj obnovu pri výpadku zápisu. Vstup na Pracovnom dni sa porovnával s rozdaniami simulátora.

Prešlo 24 kontrol vstupu, kuchynky a pravidiel hlasovania aj 33 historických testov B7. Na trase 47 bolo overených 84 zostáv na každej z troch zmlúv.

## B11.12b · Hlasovanie, poradie rečníkov a dve obmeny útokov

[Boj](../v2/live/meeting-rules.mjs) používa spoločné pravidlá hlasovania B7. Druhý odlišný hrdina zmení poradie programu, pri účasti dostávajú prednosť ďalší dostupní rečníci. Úplný blok zastaví rast námietky. Obmena 7a sleduje poradie bežných kariet, 7b vyhodnocuje dvojice. Náhľad aj zásah používajú rovnaký prepočet. Po osobitnom útoku sa pred určením ďalšej fázy zohľadní aj odložený účinok kombinácie. [Kontroly](../v2/campaign/test-meeting-combat.mjs) pokrývajú obe obmeny, blok a hranicu pod blokom, 84 tímov a štyri rozdania. V 239 súbojoch sa vyskytla 7a a v 193 súbojoch 7b.

Zhodných 336 porovnaní s D5 na Pracovnom dni vrátane zdravia, útokov, presmerovaní, výsledku a prehratia príkazov. Priemerná automatická stratégia na jedinej trase 47 vyhrala 80, 64 a 38 z 84 súbojov podľa zmluvy. Nejde o úspešnosť ľudí.

## B11.12c · Siedma záchrana, špecializácie a návrat do druhej kuchynky

[Postup](../v2/campaign/meeting-path.mjs) ukladá príkazy od odchodu z druhej kuchynky. Po prehre sa dá zmeniť zostava a zvoliť jedna pomoc. Hrdinovia začínajú s plným zdravím, preto je dostupná energia alebo konkrétna karta. Hráč sa môže pomoci vzdať.

Siedma výhra sprístupní posledného hrdinu podľa poradia záchran. Hráč si vyberie jedno vylepšenie z kariet víťazného tímu. Karta na úrovni I môže postúpiť na II, karta na úrovni II po prvýkrát na III s vetvou A alebo B. Do uloženia vstupuje identifikátor, úroveň a prípadná vetva.

Návrat po potvrdení obnoví druhú kuchynku a ponechá objavy. Ak po ďalšej výhre zostáva pôvodná odmena dostupná, obnoví sa vrátane vetvy. Ak je mimo novej ponuky, hráč znovu obsadí to isté miesto odmeny. [Testy](../v2/campaign/test-meeting-path.mjs) pokrývajú aj odmietnutie starého potvrdenia, prerušený zápis a opakovanú výhru na trase 47.

Prešlo 247 testov kampane a pravidiel aj 4 nové testy postupu. Samostatná kontrola s náhradami závislostí prehliadača prešla na všetkých troch obťažnostiach. Telefón a reálny prehliadač zostávajú na overenie.
