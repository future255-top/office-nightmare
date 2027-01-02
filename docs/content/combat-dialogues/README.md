# Office Nightmares 2.0 · Bojové dialógy

Samostatný slovenský obsah pre mobilné bubliny. Východisko [88bcfe0f](https://github.com/future255-top/office-nightmare/commit/88bcfe0fae04208f1e2872b8d876f2eaf83e0cd9). Bez zápisu do hry, profilu alebo bojového generátora náhody.

Poradie určuje [D4](../../simulations/b8-campaign/D4.md), účinky [D5](../../simulations/b8-campaign/D5.md) a hranice príbehu [rozhodnutia](../../ROZHODNUTIA_2.0.md). Hlasy vychádzajú z [diskusie](../../simulations/b8-campaign/DISKUSIA.md#osobnosti) a [útokov](../../simulations/b8-campaign/UTOKY_PRIBEH.md). Profily v PERSONALITIES.md sú réžia prejavu. Nepridávajú postavám schopnosti.

## Siedma etapa

[Odovzdanie BD68–BD79](HANDOFF_7.md) · [Zapojenie Firewallu a Auditora](INTEGRATION_7.md) · [Merania](TEST_REPORT_7.md) · [Prepisy](TRANSCRIPTS_7.md). Vstupom pre B08 a B09 je voliteľný [bridge7.mjs](bridge7.mjs). Reprodukciu spustí `bash verify7.sh /ref/B11.14e /ref/BD67 /ref/KS72 /ref/MP79`. MP79 ešte nepotvrdzuje hlas B07 ani spoločné sloty ďalších dvoch bojov.

## Šiesta etapa

[Odovzdanie BD56–BD67](HANDOFF_6.md) · [Zapojenie Meeting Puppeteer](INTEGRATION_6.md) · [Testy](TEST_REPORT_6.md) · [Prepisy](TRANSCRIPTS_6.md). V adresári bojových dialógov spusti `bash verify6.sh /cesty/B11.12c /cesty/BD55 /cesty/KS60 /cesty/MP66`. Voliteľná vrstva B07 nepriznáva odmeny ani nezapisuje do profilu.

## Piata etapa

[Odovzdanie BD43–BD55](HANDOFF_5.md) · [Zapojenie B01–B06](INTEGRATION_5.md) · [Regresia a merania](TEST_REPORT_5.md) · [Prepisy](TRANSCRIPTS_5.md). Vstupom pre Inbox až SAS je [encounter5.mjs](encounter5.mjs). Reprodukciu spustí `node verify5.mjs /cesta/B11 /cesta/KS47 /cesta/MP52`. Pôvodný zoznam obsahu nižšie patrí prvej etape.

## Štvrtá etapa

[Odovzdanie BD30–BD42](HANDOFF_4.md) · [Zapojenie a reprodukcia](INTEGRATION_4.md) · [Regresia](TEST_REPORT_4.md) · [Férovosť](FAIRNESS_4.md). Pre potvrdené akcie Hydry a Keepera je vstupom [client.mjs](client.mjs). Pôvodný mostík zostáva dostupný pre už normalizované udalosti.

## Tretia etapa

[Odovzdanie BD19–BD29](HANDOFF_3.md) · [Mapa D5](MAPA.md) · [Párované súboje](POROVNANIE.md) · [Časovanie](TICHO.md) · [Reprodukcia](REPRODUKCIA.md). Voliteľný vstup cez `liveEvents` vyžaduje aj `events.mjs` a `rewards.mjs`. Experimenty so správaním bossov bežia iba v samostatných procesoch.

## Druhá etapa

Vstup druhej etapy je [safe.mjs](safe.mjs). Začni dokumentom [HANDOFF_2.md](HANDOFF_2.md). Pozri aj [výsledky po postavách](STATISTICS.md), [párový test D5](D5.md) a [vzťahy 45 dvojíc](relationships.mjs).

## Obsah

| Súbor | Rozsah | Repliky |
|---|---|---:|
| [bosses.mjs](bosses.mjs) | 15 bossov × 13 situácií × 3 varianty | 585 |
| [heroes.mjs](heroes.mjs) | 10 hrdinov × 9 situácií × 3 varianty | 270 |
| [pairs.mjs](pairs.mjs) | 45 dvojíc × 2 rozhovory × 2 hlasy | 180 |
| [story.mjs](story.mjs) | 4 príbehové väzby × 12 výmen × 2 hlasy | 96 |
| [architect.mjs](architect.mjs) | Ďalšie repliky pre tri fázy, 15 + 15 + 28 | 58 |
| [context.mjs](context.mjs) | Reakcie na potvrdené udalosti a opakovania | 204 |
| **Spolu** | **1 255 záznamov vrátane 138 rozhovorov** | **1 393** |

Jedna replika patrí jednému rečníkovi. Dvojhlasná výmena tvorí jeden záznam. Katalóg je dostupný cez pomenovaný export `catalog` z [dialogue.mjs](dialogue.mjs).

## Použitie

- [Profily a hranice humoru](PERSONALITIES.md)
- [Pôvodné rozhranie a mapa ID](INTEGRATION.md)
- [Syntetické výsledky BD9](TEST_REPORT.md)
- [Prvé odovzdanie BD9](HANDOFF.md)

Z koreňa repozitára spusti `node --test docs/content/combat-dialogues/*.test.mjs`. Testy potrebujú len Node.js.
