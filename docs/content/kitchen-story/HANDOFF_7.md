# KS84 · Firewall Guardian, Grand Auditor a návrat

Pre hlavného agenta · 2. januára 2027 · vetva content-kitchen-story · východisko [KS72](https://github.com/future255-top/office-nightmare/commit/f2fce0326636c10d2b4ed202c78b4548b08fb24c). Odovzdávané SHA je commit obsahujúci tento súbor. Over ho príkazom `git log -1 --format=%H -- docs/content/kitchen-story/HANDOFF_7.md` na odovzdanej vetve.

**Výsledok.** Všetkých 21 kombinácií záchrany a zmluvy prešlo cez oba boje po auditorDone a bezpečne späť do room2. Osobitne sú potvrdené tri návraty po B08 s obnovením oboch volieb, tri prehry s výmenou tímu v každom boji a deväť prijatých námietok. Opravená je obnova nepovinných polí kotvy. Prešlo 15 nových a 93 pôvodných testov KS, 225 súčasných a 200 pôvodných testov kampane. Výsledky pochádzajú z izolovaných zostavení.

- [Vstupné rozhranie](host7.mjs) a [presný návod](INTEGRATION_7.md)
- [Poradie udalostí a obnova](EVENTS_7.md)
- [Skúšky, SHA, reprodukcia, čas čítania a obmedzenia](TEST_REPORT_7.md)
- [21 trás](routes7.json), [180 bodov](trace7.jsonl), [ukážkový priechod](sample7.json)
- [Spúšťač](check7.mjs) a [ukážky](demo7.mjs)

## Prvý integračný krok

V izolovanom zostavení nad B11.14e nechaj pôvodné zdroje KS72 a pridaj jedenásť súborov uvedených v návode. Ponechaj prepínač vypnutý v klientovi. Spusť najprv `node check7.mjs /src/B11.14e /src/BD67 /src/MP79 /src/KS72 --quick`, potom úplný príkaz z reportu. Na seede 47 s Elixir a zmluvou Pracovný deň over h-B, aktívnu Ember v B08, v-A a trojicu Oracle, Hex, Volt v B09.

Po otázke Ember „Takže naozaj nikdy neurobil chybu?“ ulož a zavri slot. Obnovenie má začať otočením listu. Až po uzavretí 13b sa sprístupnia oba výpisy pre 15 a údaj o vylepšení Obsidiánu pre Nox. Pri preskočení oboch dvojíc scén nevznikne nová odmena. Návrat obnoví deväť ľudí, štyri platné nároky a históriu pôvodných volieb. Na opakovanej trase sa neponúka druhé nové odhalenie ALL-07.

## Otvorené body

- **P1 pred aktiváciou.** Oficiálny spoločný slot siaha po B07. Doplniť v hostiteľovi podporu B08/B09 a atómové uloženie revízie hry, denníka, dôveryhodnej väzby a stavu reči. Overiť súbeh kariet, ukončenie procesu a import do iného slotu. Pri chybe nikdy neopakovať herný príkaz kvôli textu.
- **P2 pred skúškou v klientovi.** Zapájať len potvrdené okná BD. Skontrolovať odmlčanie pri príbehu, návrat z filmu a vypnutú výučbu na skutočnom zariadení. Overené sú texty a izolované udalosti. Filmové podklady zostávajú v správe filmového tímu.
- **P3 redakcia.** Pri budúcom zobrazení protokolu v 12.1b zachovať pečať pred účinnosťou. Konkrétne dátumy register neuvádza.

Žiadna zmena jadra, balansu, klienta, centrálnych súborov ani iných vetiev. Bez médií, zlúčenia a nasadenia. Scéna 15 je iba odovzdaný kontext.
