# 2.01.4b – načítanie, offline a bezpečný retry (28.12.2026)

Pred zásahom obnovených a overených 56/56 v2 blobov priamo voči parentu `5a08d7f0bdfb72767929592efe89c71adaea3ab5`. Lokálny checkpoint `Office_Nightmares_v2_before_2.01.4b.tar.gz`, SHA256 `db61ee4957e7b24645baee6b07ea19f9bd107dc2fc999edad7870a1c849f3eca`.

## Kontrakt

- Inline bootstrap pred importmi na oboch vstupoch nezávisí od Three.js ani CSS bundle. Počas štartu je herné ovládanie inert. Chýbajúci modul/stylesheet, chyba inicializácie a 12 s watchdog zobrazia technické hlásenie s retry. Pomalý modul môže ešte dokončiť načítanie. Retry obnoví stránku, nemaže profil.
- Vite generuje relatívne odkazy a release hash z obsahu statických súborov a worker kódu. Výsledný `sw.js` po prvom úspešnom štarte pripraví versioned cache. Inštalácia sa neaktivuje, kým nie sú všetky súbory dostupné; kontrola HTTP/MIME, sekvenčné sťahovanie, 10 s limit na súbor, zmazanie neúplnej cache.
- Hra sa neblokuje pri nedostupnom service worker API. Po príprave cache možno načítať hru a kalibráciu bez siete. Nový worker nepreberá otvorené tabuľky násilne; po aktivácii vyčistí iba starý cache namespace tej istej cesty. Neznáme cesty, cudzie originy, externé požiadavky ani ukladanie profilu necacheuje.
- Dev server worker neregistruje. Nasadenie len v izolovanom adresári v2 cez HTTPS alebo localhost; žiadna produkčná publikácia. Obrázky/GLB/audio neskorších etáp ešte neexistujú v tomto builde. Ich overenie a asset streaming zostávajú v príslušných blokoch. Cache môže prehliadač odstrániť, prvé offline otvorenie bez už pripravenej cache nie je garantované.
- Reload rozhratého boja používa existujúci kontrakt prerušeného pokusu (retry od 1. ťahu), nie ukladanie každého ťahu. Profile key ani mechaniky sa nemenia.

## Overenie

- `npm test`: 88/88, `npm run build`: PASS.
- `CHROMIUM_EXECUTABLE=... node tests/startup-offline-browser.mjs`: 6/6 PASS v skutočnom headless Chromium (emulovaný dotyk). Testovaný samostatný prefix /v2/: zlyhanie modulu a CSS s retry, skrátený watchdog a neskoré načítanie, neúspešné precache 404 a opakovanie, offline nový tab a skutočný support spell (+8 štít Ember), reload a zachovanie aktívneho pokusu, offline druhý vstup, scope/legacy cache izolácia a zablokovaný worker. Cache 7 súborov, aktuálny kompletný build vrátane workeru 556 140 B (~543 KiB nekomprimovane).
- Regresia: landscape 4/4, battle UI 5/5, kalibrácia 5/5, presentation lifecycle 5/5 PASS. Reálny mobil, nasadenie HTTPS ani finálne modely/assety ešte neoverené; ďalší krok 2.01.5 meranie výkonu.
