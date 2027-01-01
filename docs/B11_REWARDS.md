# B11.5 · Odmeny D5 a výbava

## B11.5a · Pravidlá postupu

[Postup kampane](../v2/campaign/progression.mjs) používa rovnaké [pravidlá odmien](simulations/b8-campaign/mastery.mjs) ako simulátor. Údaje z tabuľky [špecializácií](simulations/b8-campaign/SPECIALIZACIE.md) sa pri zostavení prevádzajú do modulu bez čítania súborov počas hry. Po úprave tabuľky použiť `node v2/campaign/build-mastery.mjs`, na kontrolu pridať `--check`. Popisy troch neskôr zmenených vetiev zohľadňujú D2 a D3.

- Po druhej výhre hrdinu sa jeho štvrtá karta odomkne aj pri návšteve kuchynky. Ostane neaktívna, kým ju hráč nezaradí. Vylepšenia ostávajú každému vlastnenému kúzlu aj pri zmene výbavy.
- Za výhry 1, 2, 4, 5, 7, 8, 10, 11, 13 a 14 patrí vylepšenie víťaznej trojici. Po siedmej výhre možno prejsť z II na III A alebo B. V kuchynkách po 9. a 12. výhre sa dajú bezplatne meniť aj vetvy rezervy. Za každú z týchto dvoch výhier dostane základná karta rezervy II. Pri rovnakej účasti rozhoduje číslo kampanového rozdania a poradie bossa, nezávisle od počtu prehier.
- Pravidlá kontrolujú dostupnosť hrdinov podľa trasy a povinné hrdinky. Pri príprave tímu sa držia tri aktívne karty na osobu, aspoň jeden útok a zdroj kliatby Hex. Zmena výbavy hlási iba dotknuté už objavené postupy.
- Záznam výhier a potvrdených volieb umožňuje spätne zostaviť úrovne a vlastníctvo. Funkcia prípravy validuje karty. Dostupnosť obrazovky má určiť stav kampane.

`node --test v2/campaign/test-progression.mjs docs/simulations/b8-campaign/mastery.test.mjs` overuje výber oboch vetiev pre 40 kariet, priebeh cez 15 zapísaných výhier vrátane rezervných odmien a zmeny výbavy. Ide o model postupu. Vykonanie všetkých 80 účinkov v súbojoch klienta, všetci hrdinovia a neskoršie kapitoly zostávajú samostatnou úlohou.
