# 2.01.3a – prvý deterministický kartový engine

**Zámer:** overiť základné pravidlá MVP pred výrobou artu. Toto ešte nie je hrateľná webová verzia; engine je oddelený od UI a 3D rendereru.

## Rozhodnutia z pilotu
- Katalóg 4 hrdinov, 3 štartovné karty pre každého; zo 4 vybrať 3, balík 9 unikátnych kariet. Zachované 12 slovenských názvov/efektov a sfarbenie (Chronos červená, Aegis modrá, Ember oranžová, Elixir zelená). Unikátne art ID a popis ilustrácie; obrázky sa zatiaľ negenerovali.
- Energia 4 na ťah, 5 kariet na začiatku, max. 7 v ruke; po vyčerpaní premiešať odklad. Rozhraná ťahacia karta sa do odkladu presunie až po vyhodnotení. Padlý hrdina odstráni svoje karty zo všetkých aktívnych kôp (zachované v exhausted); heal ho nevzkriesi.
- Útoky podľa ATK + modifikátora karty, heal a shield podľa efektu; shield trvá do konca najbližšej boss akcie. Burn sa raz vyhodnotí pred boss akciou, ignoruje shield; oslabenie znižuje najbližší damaging intent na každý cieľ a nevyčerpá sa pri fortify. Shield Hydry sa obnovuje minimálne na hodnotu intentu, nestackuje sa za každú obnovu. Single target podľa najnižšieho percenta HP, zhoda podľa poradia tímu. Deadline: permanentný +1 damage za ukončený ťah a +4 damage v druhej fáze (<=50 % HP), ktorá ovplyvní až nový avizovaný útok, nie už avizovaný. Všetky hodnoty sú pracovné.
- Stav je čistý JSON, RNG je seedovaný, akcie sú nemutujúce a vracajú eventy; pravidlá nezávisia od animácií. Zatiaľ žiadne odomykanie/kúpa ďalších kariet, ranky, save ani integrácia do scény.

## Predbežný balans (nie plnohodnotný playtest)
Heuristický hráč, 64 deterministických seedov na každú zo 4 zostáv a 2 bossov; maximálne 40 ťahov. Invarianty palúb, HP, štít a energie sa kontrolujú po každej akcii. Heuristika prioritizuje lethal damage, škodu, štít a heal podľa avizovanej hrozby, nie optimálnu stratégiu.
- Prvé hodnoty Hydra 58 HP / Keeper 90 HP: 512/512 výhier. Upravené testovacie hodnoty 80/120 (Keeper pressure +2): najpomalšia zostava len 19/64 výhier, príliš trestajúce. 80/110, +1 pressure a phase +3 dávali 511/512. Zvolený predbežný kompromis: Hydra 80 HP, single 13 / all 8 / fortify 11; Deadline 112 HP, single 15 / all 9 / single 13, +1 pressure, phase +4.
- **Finálny pracovný výsledok:** 508/512 výhier, 4 prehry, 0 timeoutov. Všetky 4 zostavy zvládli oba levely bez upgrade; rozdiel v rýchlosti aj preživších. Pravdepodobne treba zlepšiť rozlíšenie obtiažností až po progres mechanike; výsledky nie sú dôkaz ideálneho balansu, jeden typ heuristiky a fixné poradie tímu.

| Zostava | Hydra win/64 | Ø ťahov | Keeper win/64 | Ø ťahov |
|---|---:|---:|---:|---:|
| Aegis / Ember / Elixir | 64 | 5.13 | 64 | 7.19 |
| Chronos / Ember / Elixir | 64 | 3.55 | 64 | 4.98 |
| Chronos / Aegis / Elixir | 64 | 5.86 | 60 | 9.15 |
| Chronos / Aegis / Ember | 64 | 3.78 | 64 | 4.86 |

`npm test`: 21/21 testov PASS (16 engine + 5 foundation); `node tests/simulate.mjs`: 512 súbojov, žiadna porucha invariantov; `npm run build`: PASS (kalibračná scéna stále bez napojenia enginu). Regresný browser smoke nezmenenej 3D kalibrácie: 3/3 simulované viewporty a 2/2 WebGL fallback scenáre PASS; samotný engine zatiaľ nemá UI. Ďalší krok: 2.01.3b progres kariet a izolovaný profil; následne controller / 3D shell.
