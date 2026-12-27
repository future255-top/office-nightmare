# Aktualizačné bloky

Stav 27.12.2026: **2/8 blokov dokončených** – blok 01 (01.1–01.6), blok 02 (02.1–02.3), blok 03 rozpracovaný (03.1 Oracle/Hex dokončený, v1.4). Nasleduje 03.2: Aurora – audit odomknutia a schopností, implementácia/balans, vytvorenie grafiky a integrácia po podblokoch. Voliteľné viacnásobné sloty 17d posúdiť pri balanse v bloku 06.

| Blok | Názov | Rozsah backlogu |
|---|---|---|
| 01 | Foundation & Stability | 1,4,5,7,9,11,19; záloha ako prvá |
| 02 | Hero Management | 17 |
| 03 | Heroes Reborn | 2,3 |
| 04 | Combat Synergy | 8,13 |
| 05 | Rise of the Nightmares | 14 |
| 06 | Difficulty & Progression | 15,16; posúdiť návrh 17d |
| 07 | Cinematic Experience | 10,12 |
| 08 | Sound & Polish | 18,6; priebežné testy aj v predošlých blokoch |

Každý blok: snapshot → audit → implementácia → test → opravy → checkpoint → publikovanie. Rozdeliť na podbloky podľa rozsahu a dostupných limitov. Najprv funkčnosť, potom assety. Pri každom checkpointe zaznamenať verziu, zmenené súbory, testy a známe chyby.
