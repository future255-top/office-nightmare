# Office Nightmares 2.0 – Android aplikácia

Stav 30.12.2026: schválený vizuál ikony, požiadavka na vytvorenie aplikácie zapísaná. Android projekt, APK a AAB ešte neexistujú v rámci tohto bloku. Žiadne nasadenie.

## Oficiálna ikona
![Schválená ikona R5 č. 1](visuals/office-nightmares-icon-r5-1.png)

Používateľ schválil presne R5 č. 1: samotný Architekt, čelný pohľad, čierno-fialový polygonálny štýl, žiariaca bezústna maska a fialové levitujúce úlomky. Bez budov, zlatého rámu a textu. Nezamieňať s inými variantmi alebo meniť motív bez schválenia. Originálny PNG je výrez 426 × 426 px zo schválenej montáže (bez pretvárania vizuálu), SHA-256 `44dd638622092b97dd1b7e59a2735d12a4009f987a7ab221da03111aa6ab0f77`. Pri implementácii pripraviť vysokokvalitný 1024 px master a Android adaptive vrstvy s bezpečnou zónou; zobrazenie overiť na reálnej ploche a prípadnú viditeľnú zmenu vyžiadať na schválenie.

## Rozsah a poradie
- AND1: zhodnotiť existujúci build 2.0, runtime, závislosti a assety, bez prepisu hry. Navrhnutá technológia Capacitor, samostatný Android wrapper, identifikátor balíka potvrdiť pred vydaním. Zachovať všetky existujúce webové funkcie, rozhranie a oddelenie 1.x.
- AND2: zahrnúť schválenú ikonu a názov Office Nightmares; použiť schválené intro Future Gaming ako hernú úvodnú animáciu (iba ak je dostupný autorizovaný master). Režim landscape a fullscreen, Android späť/pauza/obnovenie, zvuk, vibrácie a existujúci progres. Otestovať offline hranie, ak sú všetky assety lokálne a dostupné.
- AND3: zostaviť podpísateľný/inštalovateľný APK na priame testovanie na Samsung Galaxy A36. Zabezpečiť konzistentný package ID a podpis testovacích aktualizácií, overiť zachovanie uložených dát. Klientové a Android testy na fyzickom zariadení; neoznačiť za schválené bez dôkazu.
- AND4: navrhnúť GitHub Actions pre opakovateľný APK build iba na explicitné spustenie; oddeliť testovacie a release podpisy, nikdy neukladať súkromné kľúče do verejného repozitára. Google Play AAB, aktuálne požiadavky Play Console, zásady súkromia a kontrola licenčných práv všetkých distribuovaných assetov (vrátane audio) až ako samostatný blok pred verejným vydaním.

Používateľ chce čo najjednoduchšiu cestu k skutočnej ikone aplikácie na ploche a priamemu nainštalovaniu bez povinného Google Play. Capacitor je odporúčaná cesta, nie dôvod prepísať engine ani začať vývoj odznova. Poradie voči aktuálnym herným blokom určí používateľ. Pred každým vývojovým podblokom dodržať AGENTS.md a odporučiť model/úroveň rozmýšľania. Bez automatického nasadenia, distribúcie verejnosti alebo public push súkromných herných podkladov.
