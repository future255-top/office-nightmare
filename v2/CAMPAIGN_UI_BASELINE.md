# 2.01.3c3c2 – integračný QA prototyp kampane (27.12.2026)

- Existujúci technický HUD A2: `battle.html`; bez nových finálnych grafických prvkov, verejného nasadenia alebo zmeny enginu.
- Neutrálne checkboxy štyroch hrdinov s rolami. Výber je pracovný (neprepíše profil), povolený štart jedine pri presne troch a odomknutom bossovi. Poradie výberu sa prenesie do zostavy. Pri neúspešnom pokuse sa dá zopakovať pôvodný tím, pri prerušenom pokuse retry od 1. ťahu s pôvodným seedom/zostavou. Seed 99 je zámerne deterministický pre QA, nie finálna herná politika.
- Po výhre perzistentná odmena, odomknutie Keepera, upgrade rank II, stav dokončenej kampane; reset iba 2.0 s potvrdením aj pri čakajúcej odmene/prerušenom pokuse. Zrušenie nič nezmaže. Pri zlyhaní uloženia výsledku retrySave, možnosť návratu k uloženému profilu pri stale profile. Rozbehnutý súboj sa neukladá po každej karte.
- Pred zmenou záloha `Office_Nightmares_v2_before_2.01.3c3c2.tar.gz` (43 súborov; SHA256 bceca275f8f6055bb081c1a43b40019bcd2e75fb2e7ee256912695307b3e5052), parent 61ad06dd9f2559b5c60028297b53e2f273a3c91d.

## Overenie
```sh
npm test
npm run build
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/campaign-ui-browser.mjs
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/battle-ui-browser.mjs
CHROMIUM_EXECUTABLE=/tmp/chromium node tests/browser-smoke.mjs
```
Ak je nainštalovaný Playwright Chromium, premenná CHROMIUM_EXECUTABLE nie je potrebná.
- 78/78 unit a multi-entry build.
- 2/2 celé kampane skutočnými klikmi (1280×720 myš, 844×390 emulovaný dotyk): 2/3/4 výber, zamknutý boss, reload prerušeného boja, nový ID pokusu, Hydra výhra 4. ťah, Keeper výhra 5. ťah. Browser je riadený iba používateľskými akciami, nezávislý referenčný model kontroluje po každom kroku HP/energiu/ťah/ruku; výhra oboch bossov, odmena prežije reload, odomknutie Zlyhania makra a rank II, potvrdený/zrušený reset, neporušený kľúč 1.x. Na desktope simulovaná porucha zápisu terminálnej Hydra výhry a úspešné znovuuloženie. Bez pageerror.
- Regresia: 5/5 battle UI (raycast/klávesnica/emulovaný dotyk/fallback/context loss) a 5/5 kalibračné browser smoke PASS.
- Neoverené: fyzické zariadenia, produkčný UI dizajn, všetky možné zostavy a interakcie na UI, finálny 3D art/animácie. Širšie balance simulácie sú v predošlých checkpointoch.
- Nasleduje 2.01.3c3c3: predložiť konkrétny vizuálny návrh pohybov/animácií na schválenie pred produkciou. Finálne menu, model sheets, card art a arény schvaľovať samostatne.
