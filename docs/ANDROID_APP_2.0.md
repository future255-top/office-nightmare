# Office Nightmares 2.0 – Android aplikácia

## 2026-12-30 – 8A · Plán 19 častí a Prvá záchrana R3

V [pláne príbehu](8A_PLAN_SCEN.md) sa počíta s lokálnou dostupnosťou všetkých videí pred prvým bojom. Pri APK pripraviť obsah pri inštalácii alebo jednorazovo pred začiatkom kampane. Zapisovať na úložisko, v pamäti držať iba prehrávaný úsek. Pred spustením overiť úplnosť a verziu balíka. Pri prerušení doťahovať chýbajúce súbory mimo boja. Počas súboja sa scény nesťahujú ani nedekódujú. Po skončení scény uvoľniť prehrávač. Približne 500 MB je zatiaľ orientačný cieľ, výsledok zmerať na finálnych strihoch. Overiť offline spustenie, nadviazanie po prerušení, snímkové časy a pamäť na telefóne. Zatiaľ bez zmien distribúcie alebo klienta.

## 2026-12-30 – A3.5c · Živý boj a súkromná PWA v14

[PWA v14](PWA_V14.md) zachováva pôvodnú doménu, manifest, ikony a bezpečné okraje. Aktualizuje sa web a inštalácia cez Chrome. APK zostáva v pôvodnom stave.


## 2026-12-30 – AND3.2 · Oprava orezania v PWA pre Chrome

PWA je oddelená od natívnej aplikácie. Chrome používa úložisko svojho profilu na pôvodnej doméne, takže progres z APK sa do nej automaticky neprenáša. Aktualizácia zachováva schválené ikony 192 a 512 px, režim celej obrazovky na šírku a cestu `/`. Obsah vychádza z rovnakého buildu ako AND3.1. Webová verzia zachováva registráciu service workera, manifest a samostatné ukladanie súborov prológu. Nová vyrovnávacia pamäť `v13-pwa-02` sa po stiahnutí aktivuje po zavretí všetkých kariet aj otvorenej PWA. Pri aktualizácii netreba vymazávať dáta webu.

## AND3.1 · Súkromný Android test 30.12.2026

Prvá testovacia aplikácia použila lokálny Android WebView. Aktualizácia `2.0-test.13.2` zvyšuje `versionCode` z 13001 na 13002. Identifikátor `sk.futuregaming.officenightmares.test`, podpisový certifikát, pôvod lokálneho obsahu, natívny kód a herný JavaScript zostali rovnaké. APK ani podpisové údaje nepatria do verejného repozitára. Capacitor a AAB ostávajú v pláne.

- Základom je `npm run build` v `v2/`. V súkromnej kópii pre APK má `playtest.html` na prvku `html` príznak `data-standalone="true"`.
- Bezpečné odstupy sa uplatnia na vonkajšie okraje. Ak je v bočných pásoch dosť miesta, stred aj veľkosť bojiska sa zachovajú. Pri menšej dostupnej ploche sa podľa nej nastavia rozhranie a aréna spoločne.
- Regresiu po zostavení spustí `node tests/safe-area-browser.mjs` v `v2/`. Test využíva emuláciu výrezu v Chromium. Kontrola zabalených súborov samostatne prešla v ôsmich rozloženiach.
- Overený podpis v2/v3 a zarovnanie. SHA-256 APK je `cc5913bf2858a4e8a908632f2c906dc6cbf50b4f87248c0deb7e50157ce71a51`.
- Na zariadení ešte overiť aktualizáciu pôvodnej aplikácie, stav kampane a dostupnosť tlačidiel s výrezom na oboch stranách. Prerušený súboj sa podľa existujúcich pravidiel opakuje od prvého ťahu. Žiadne nasadenie na web ani do obchodu.

## Oficiálna ikona
![Schválená ikona R5 č. 1](visuals/office-nightmares-icon-r5-1.png)

Používateľ schválil presne R5 č. 1: samotný Architekt, čelný pohľad, čierno-fialový polygonálny štýl, žiariaca bezústna maska a fialové levitujúce úlomky. Bez budov, zlatého rámu a textu. Nezamieňať s inými variantmi alebo meniť motív bez schválenia. Originálny PNG je výrez 426 × 426 px zo schválenej montáže (bez pretvárania vizuálu), SHA-256 `44dd638622092b97dd1b7e59a2735d12a4009f987a7ab221da03111aa6ab0f77`. Pri implementácii pripraviť vysokokvalitný 1024 px master a Android adaptive vrstvy s bezpečnou zónou; zobrazenie overiť na reálnej ploche a prípadnú viditeľnú zmenu vyžiadať na schválenie.

## Rozsah a poradie
- AND1: zhodnotiť existujúci build 2.0, runtime, závislosti a assety, bez prepisu hry. Navrhnutá technológia Capacitor, samostatný Android wrapper, identifikátor balíka potvrdiť pred vydaním. Zachovať všetky existujúce webové funkcie, rozhranie a oddelenie 1.x.
- AND2: zahrnúť schválenú ikonu a názov Office Nightmares; použiť schválené intro Future Gaming ako hernú úvodnú animáciu (iba ak je dostupný autorizovaný master). Režim landscape a fullscreen, Android späť/pauza/obnovenie, zvuk, vibrácie a existujúci progres. Otestovať offline hranie, ak sú všetky assety lokálne a dostupné.
- AND3: zostaviť podpísateľný/inštalovateľný APK na priame testovanie na Samsung Galaxy A36. Zabezpečiť konzistentný package ID a podpis testovacích aktualizácií, overiť zachovanie uložených dát. Klientové a Android testy na fyzickom zariadení; neoznačiť za schválené bez dôkazu.
- AND4: navrhnúť GitHub Actions pre opakovateľný APK build iba na explicitné spustenie; oddeliť testovacie a release podpisy, nikdy neukladať súkromné kľúče do verejného repozitára. Google Play AAB, aktuálne požiadavky Play Console, zásady súkromia a kontrola licenčných práv všetkých distribuovaných assetov (vrátane audio) až ako samostatný blok pred verejným vydaním.

Používateľ chce čo najjednoduchšiu cestu k skutočnej ikone aplikácie na ploche a priamemu nainštalovaniu bez povinného Google Play. Capacitor je odporúčaná cesta, nie dôvod prepísať engine ani začať vývoj odznova. Poradie voči aktuálnym herným blokom určí používateľ. Pred každým vývojovým podblokom dodržať AGENTS.md a odporučiť model/úroveň rozmýšľania. Bez automatického nasadenia, distribúcie verejnosti alebo public push súkromných herných podkladov.
