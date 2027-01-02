# Štyri priebehy s režimom salient

Každý riadok zoskupuje potvrdené príkazy podľa hráčovho ťahu. Pri hláške je v zátvorke poradie akcie a číslo okna. Keď odpoveď bossa otvorí novú fázu, hláška patrí už do nového ťahu. Hviezdička označuje vstup, pri end je uvedená skutočná odpoveď. HP patrí bossovi po poslednom kroku riadka. Dvojhlas v jednom okne má rovnaké číslo. Fáza je posledná viditeľná fáza.

## Inbox · Home Office · 300680 · win

|Ťah|Fáza|Príkazy a odpoveď|HP|Počuté repliky alebo ticho|
|---:|---:|---|---:|---|
|1|1|(0) ∗ · (1) u · (2) a · (3) v 2 · (4) end → Duplicitné správy|110|(0, okno 1) **inbox** „Dostali ste správu o mojej správe?“|
|2|1|(5) d · (6) p · (7) !1 · (8) end → Odpovedať všetkým|81|Ticho medzi výmenami|
|3|2|(9) v 2 · (10) a · (11) u · (12) end → 3a|60|(9, okno 3) **inbox** „Nový štít? Mením adresáta.“|
|4|2|(13) p · (14) d · (15) g · (16) end → Duplicitné správy|53|Ticho medzi výmenami|
|5|2|(17) r · (18) v 0 · (19) u · (20) w · (21) a · (22) end → Odpovedať všetkým|32|(22, okno 5) **inbox** „Odpoveď pre všetkých šetrí môj čas.“|
|6|2|(23) u · (24) p · (25) end → Hlásenie o incidente|19|Ticho medzi výmenami|
|7|2|(26) a · (27) v 0 · (28) d · (29) w · (30) end → Duplicitné správy|2|(26, okno 7) **ember** „Ešte tleli uhlíky. Stačilo fúknuť.“|
|8|2|(31) v 2 · (32) p|0|Ticho medzi výmenami|

## Dashboard · Home Office · 400195 · win

|Ťah|Fáza|Príkazy a odpoveď|HP|Počuté repliky alebo ticho|
|---:|---:|---|---:|---|
|1|1|(0) ∗ · (1) a boss · (2) d dax · (3) v 1 · (4) g · (5) end → Filter ohrozených|129|(0, okno 1) **dashboard** „Zhasnite, prosím. Vyniknú mi grafy.“|
|2|1|(6) u boss · (7) !1 filter · (8) p boss · (9) end → Miera rizika|120|Ticho medzi výmenami|
|3|1|(10) a boss · (11) h · (12) v 0 · (13) d boss · (14) end → Obnova dát|100|(10, okno 3) **dashboard** „Rozbili ste mi prezentačné sklo!“|
|4|1|(15) u boss · (16) p boss · (17) w · (18) end → Filter ohrozených|86|Ticho medzi výmenami|
|5|1|(19) g · (20) d dax · (21) w · (22) end → Miera rizika|86|(20, okno 5) **dashboard** „DAX je preč. Ostáva umelecký dojem.“|
|6|1|(23) u filter · (24) a boss · (25) p boss · (26) r · (27) g · (28) end → Obnova dát|73|Ticho medzi výmenami|
|7|1|(29) d boss · (30) w · (31) r · (32) h · (33) v 1 · (34) end → Filter ohrozených|64|(29, okno 7) **aegis** „Tak. Teraz máme priestor.“|
|8|2|(35) a boss · (36) u boss · (37) p boss · (38) end → Miera rizika|36|(38, okno 9) **ember** „Už idem na poslednú zápalku.“|
|9|2|(39) d boss · (40) g · (41) end → Prerušený vzťah|32|Ticho medzi výmenami|
|10|2|(42) u boss · (43) a boss · (44) p boss · (45) v 0 · (46) end → Filter ohrozených|9|Ticho medzi výmenami|
|11|2|(47) v 0 · (48) d boss · (49) g · (50) a boss|0|(50, okno 11) **dashboard** „Vypnite projektor, prosím.“|

## Query · Nadčasy · 503456 · loss

|Ťah|Fáza|Príkazy a odpoveď|HP|Počuté repliky alebo ticho|
|---:|---:|---|---:|---|
|1|1|(0) ∗ · (1) g · (2) u · (3) a · (4) end → INNER JOIN|142|(0, okno 1) **query** „Kto z vás spĺňa podmienku vstupu?“|
|2|1|(5) v 0 · (6) !0 · (7) d · (8) l 2 · (9) end → DELETE|120|Ticho medzi výmenami|
|3|1|(10) a · (11) t 2 · (12) d · (13) end → ROLLBACK|118|(13, okno 3) **query** „Posledný zápis už neplatí.“|
|4|1|(14) v 2 · (15) x · (16) l 2 · (17) r · (18) g · (19) end → INNER JOIN|112|Ticho medzi výmenami|
|5|1|(20) t 1 · (21) x · (22) end → DELETE|106|(22, okno 5) **query** „Kartu zatiaľ vynechám z výberu.“|
|6|1|(23) l 0 · (24) v 2 · (25) r · (26) g · (27) end → ROLLBACK|106|Ticho medzi výmenami|
|7|1|(28) t 2 · (29) v 1 · (30) a · (31) end → INNER JOIN|97|(28, okno 7) **elixir** „Pomaly. Farba sa ti vracia.“|
|8|1|(32) d · (33) g · (34) l 2 · (35) r · (36) x · (37) end → DELETE|87|Ticho medzi výmenami|
|9|1|(38) u · (39) t 0 · (40) end → ROLLBACK|87|Ticho po výbere udalostí a kontrole limitov|
|10|2|(41) l 2 · (42) r · (43) x · (44) u · (45) end → INNER JOIN|71|Ticho po výbere udalostí a kontrole limitov|
|11|2|(46) d · (47) a · (48) t 1 · (49) end → DELETE|59|(49, okno 11) **aegis** „Zostaň dole, postrážim ťa.“|
|12|2|(50) v 1 · (51) u · (52) a · (53) r · (54) end → ROLLBACK|41|Ticho medzi výmenami|
|13|2|(55) r · (56) u · (57) a · (58) v 1 · (59) end → INNER JOIN|23|(59, okno 13) **query** „Dve zhody v jednom dopyte.“|
|14|2|(60) d · (61) g · (62) v 1 · (63) end → DELETE|19|Ticho medzi výmenami|
|15|2|(64) g · (65) d · (66) v 1 · (67) end → ROLLBACK|12|Ticho pri prehre|

## SAS · Home Office · 600001 · win

|Ťah|Fáza|Príkazy a odpoveď|HP|Počuté repliky alebo ticho|
|---:|---:|---|---:|---|
|1|1|(0) ∗ · (1) Oracle-0 1 · (2) Oracle-1 boss · (3) a boss · (4) r · (5) Hex-2 boss · (6) !1 · (7) u boss · (8) Hex-1 · (9) end → Opakovaný výpočet|105|(0, okno 1) **sas** „Pamätáte si ešte nočné dávky?“|
|2|1|(10) Oracle-0 1 · (11) Hex-0 boss · (12) u boss · (13) Hex-1 · (14) end → Chýbajúca hodnota|89|Ticho medzi výmenami|
|3|2|(15) r · (16) Oracle-1 boss · (17) Hex-1 · (18) Hex-2 boss · (19) a boss · (20) end → Spojenie tabuliek|65|(16, okno 3) **sas** „Energia navyše pokryla réžiu dávky.“|
|4|2|(21) u boss · (22) Hex-0 boss · (23) Oracle-0 0 · (24) end → Obnovené záznamy|50|Ticho medzi výmenami|
|5|2|(25) u boss · (26) a batch2 · (27) r · (28) Oracle-1 boss · (29) Oracle-0 0 · (30) Hex-0 batch1 · (31) end → Celkový súčet|35|(26, okno 5) **sas** „O záznam menej na archiváciu.“|
|6|2|(32) Hex-2 boss · (33) Hex-1 · (34) a boss · (35) end → Opakovaný výpočet|14|Ticho medzi výmenami|
|7|2|(36) Hex-0 boss · (37) a boss|0|(36, okno 7) **hex** „Tá poznámka pod čiarou štípe, však?“|

