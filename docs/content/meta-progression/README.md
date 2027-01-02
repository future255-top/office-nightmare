# Office Nightmares 2.0 · Meta progres

**MP80–MP93** · [Odovzdanie po Auditorovi](HANDOFF_7.md) · [Zapojenie](INTEGRATION_7.md) · [Skúšky](TEST_REPORT_7.md) · [Merania](PERFORMANCE_7.md) · [Stopa](trace7.jsonl). Tri sloty po B09, návrat do room2 a obnova nárokov. Skutočný IndexedDB a telefón zostávajú otvorené.

**MP67–MP79** · [Odovzdanie B07](HANDOFF_6.md) · [Integrácia](INTEGRATION_6.md) · [Testy](TEST_REPORT_6.md) · [Výkon](PERFORMANCE_6.md) · [Kontrolné body](trace6.jsonl). Tri kampane, siedma záchrana, špecializácia a potvrdený návrat do druhej kuchynky. Skutočný IndexedDB čaká na skúšku. B11.8g ostáva otvorené.

**MP53–MP66** · [Odovzdanie pre B11.8g](HANDOFF_5.md) · [Integrácia](INTEGRATION_5.md) · [Testy](TEST_REPORT_5.md) · [Výkon](PERFORMANCE_5.md). Kontrola troch kampaní po druhú kuchynku. Prehliadač čaká na overenie.

**MP38–MP52** · [Odovzdanie B11.6a, BD29 a KS33](HANDOFF_4.md) · [Integrácia](INTEGRATION_4.md) · [Testy](TEST_REPORT_4.md) · [Audit](AUDIT_4.md) · [Výkon](PERFORMANCE_4.md). Spustenie cez `bash run4.sh`. Skutočný IndexedDB ostáva na overenie.


Staršie odovzdanie MP13–MP24 nájdeš v [HANDOFF_2.md](HANDOFF_2.md). Pred spustením real.test.mjs priprav tri presné referencie podľa [TEST_REPORT_2.md](TEST_REPORT_2.md). [Formáty](SAVE_FORMATS.md) · [Migrácia v21](MIGRATION_21.md) · [Ukážka bez rozhrania](example-save.mjs)

Samostatné dátové a pravidlové moduly pre budúcu integráciu. Vetva content-meta-progression vychádza z 88bcfe0fae04208f1e2872b8d876f2eaf83e0cd9. Rozsah je docs/content/meta-progression/. Žiadna zmena klienta ani simulátora. Pravidlá čerpajú zo [schválených rozhodnutí](../../ROZHODNUTIA_2.0.md), B1, B2, B8 a poradia D4 s návrhmi D5.

| Obsah | Kde začať |
|---|---|
| 60 úspechov, 9 odmien a 30 interakcií | [Osobný spis](ACHIEVEMENTS.md) |
| 15 úplných textov a bonusová scéna | [Spis 04](SECRET_DOCUMENTS.md) |
| Voľný súboj a 40 špeciálnych výziev | [Archív](archive.mjs) a [výzvy](CHALLENGES.md) |
| Tri Uzávierky a denné zadania | [Boss Rush](BOSS_RUSH.md) a [denná výzva](DAILY_CHALLENGE.md) |
| Zdieľaný profil troch kampaní | [Schéma](PROFILE_SCHEMA.md) a [udalosti](INTEGRATION.md) |
| Export PNG | [Demo](index.html) a [Canvas](share.mjs) |
| Preberanie | [Výsledky](TEST_REPORT.md) a [odovzdanie](HANDOFF.md) |

## Lokálne spustenie

Z koreňa repozitára v Node 24 a Pythone 3.

```sh
cd docs/content/meta-progression
node --test meta.test.mjs
node verify-source.mjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Otvoriť [lokálny náhľad](http://127.0.0.1:8080/). ES moduly potrebujú HTTP. Herná logika aj generátor fungujú offline. V samostatnom termináli možno spustiť node canvas-check.mjs s voliteľným @napi-rs/canvas alebo python3 test_png.py s Playwright, Pillow a premennou CHROMIUM ukazujúcou na funkčný prehliadač. Test zdrojov potrebuje celý repozitár. Časť C2 sa spustí, keď bude dostupný súrodenecký priečinok kitchen-story.

Stav a históriu zaznamenávajú [PROGRESS.md](PROGRESS.md), [CHANGELOG.md](CHANGELOG.md) a [BACKLOG.md](BACKLOG.md).
## MP25–MP37 · Integračná zostava

Začni dokumentom [HANDOFF_3.md](HANDOFF_3.md). Obsahuje pripnuté referencie, spustenie a poradie prevzatia. [Výsledky](TEST_REPORT_3.md) rozlišujú živú logiku prvých dvoch súbojov, 336 behov D5 a pripravené testovacie vstupy. [Audit](AUDIT_3.md) uvádza otvorené rozhrania a reprodukcie.
