# BD35 · Kontrola hlasov podľa identity

Pôvodný katalóg má 1 393 replík. Pre každého hrdinu sú v ňom tri reakcie na zásah, kombo, kritický stav, víťazstvo aj odvetu, reakcie na príslušnú rolu pri ochrane alebo liečení a rozhovory s deviatimi kolegami. Pri potvrdenej ulti nemal ani jeden hrdina vlastnú odpoveď. Sonda BD32 zachytila 452 použití ulti. Doplnená je jedna krátka veta na postavu. Voliteľný `deliveryCatalog` má 1 403 replík. Pôvodný export `catalog` a predvolený výber ostávajú zachované.

|Hrdina|Pôvodné repliky aj vo výmenách|Kontrola prejavu pri ulti|
|---|---:|---|
|Chronos|59|Suchá poznámka k zaokrúhľovaniu, bez tvrdenia o presnej sile.|
|Aegis|57|Drží tím za štítom. Vrátená pošta odkazuje na pripravený odraz.|
|Ember|55|Uštipačná narážka na teplo bez sľubu, že sa vošli ďalšie dávky ohňa.|
|Elixir|57|Predpisuje prestávku, nesľubuje vzkriesenie.|
|Oracle|55|Otvorená možnosť, žiadny názov ďalšej karty.|
|Hex|69|Drobné písmo, bez tvrdenia o ďalšom zásahu kliatby.|
|Aurora|67|Povzbudenie o svitaní, bez vymysleného počtu obnovených HP.|
|Volt|57|Netrpezlivá otázka o zásuvke, bez predpokladu prelomenia štítu.|
|Nexus|73|Spoločná ochrana, bez označenia konkrétneho pacienta.|
|Nox|69|Krátka pointa o podpise, bez záruky vyradenia.|

`personal:true` je samostatná skúšobná voľba. Hovorí iba živý aktér pri potvrdenej ulti a voľnom limite. Nedávno použitá veta ustúpi tichu. Kontrola všetkých troch pozícií, neprítomnosti, pádu a tutoriálu je v `ult-voices.test.mjs`. Klient B11 využije zatiaľ iba prvé štyri identity. Meranie BD33–34 má túto voľbu vypnutú.
