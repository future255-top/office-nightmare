# BD34 · Profil opakovaného hráča

Jeden modelový poslucháč prehral rovnaké okná 216 začiatkov kampane až po druhú odmenu alebo limit pokusov. [Porovnanie](repeat.json) používa totožných 518 pokusov v režime `salient`. Test končí pred tretím súbojom. Počas prehry je ticho, v 86 prípadoch nasledovala odveta. Každé porovnanie berie posledný zodpovedajúci výskyt v poradí prehrávania.

|Čo sa zhodovalo|Len v kampani|Pamäť profilu|
|---|---:|---:|
|Veta rovnakého hlasu pri rovnakej udalosti|694/2 231|175/2 232|
|Úvod bossa pri rovnakom type pokusu|154/514|0/514|
|Úvod toho istého bossa po prehre|28/84|0/84|
|Dvojica viet tých istých hlasov v rovnakom poradí|38/249|19/250|
|Vtip rovnakej dvojice pri rovnakom kombe|8/12|6/12|
|Rovnaká téma po sebe u toho istého hlasu|109/2 289|97/2 288|
|Z toho iný slovný variant|70|95|

Tému odhadujeme cez druh, udalosť, bossa, kombo a recept. Nie každá zmena slov je skutočné synonymum. Pamäť nahrádza časť doslovných opakovaní podobnými vetami. Nepotláča automaticky celú tému. Dvanásť porovnaní vtipov nestačí na hodnotenie humoru.

`voiceHistory(profile,stored)` uchová najviac 48 ID skupín, z toho chráni posledných 12 ID odviet a podpichovaní pred vytlačením bežnou vetou. Maximum v meraní bolo 1 018 bajtov v JSON. Pred novým bojom použiť `prior(campaignId,currentMemory)`. Po skutočnom prevzatí zavolať `heard(line)` a uložiť `save()`. Počas obnovenia rozbehnutého boja má prednosť snímka mostíka. Zmena kampane prenesie iba texty, zmena profilu vyprázdni aj tie. Modul nemá prístup k bojovému RNG.
