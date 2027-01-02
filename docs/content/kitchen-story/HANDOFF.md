# Odovzdanie C2 hlavnému agentovi

Balík KS1 až KS9 na vetve [content-kitchen-story](https://github.com/future255-top/office-nightmare/tree/content-kitchen-story/docs/content/kitchen-story) je pripravený na prevzatie do oddelenej testovacej zostavy. Základ aj overená záloha `backup/content-kitchen-story-before-ks1-88bcfe0f` sú na `88bcfe0fae04208f1e2872b8d876f2eaf83e0cd9`. Presné SHA odovzdania je v sprievodnej správe. Pred prevzatím ho porovnaj s výsledkom `git rev-parse HEAD` na pracovnej vetve. Rozdiel voči základu má byť iba v `docs/content/kitchen-story/`.

## Rozsah

Štyri hlavné scény, desať osobných príbehov po štyroch častiach, 120 dobrovoľných otázok s odpoveďami, 52 spontánnych rozhovorov a 60 stavov pätnástich predmetov. [Prehľad](README.md) vedie k dátam a scenárom. [Regresia](TEST_REPORT.md) má 18 úspešných testov. Referenčné body pred každým blokom sú v [zázname](PROGRESS_2.0.md).

## Odporúčaný prvý integračný test

1. Over lokálne testy. Do izolovanej zostavy pripoj sedem produkčných modulov podľa [rozhrania](INTEGRATION.md). Klient zodpovedá za zobrazenie, časovače, boj a trvalé úložisko.
2. Prejdi Firewall → Auditor s Hex → kuchynka → KPI s Aurorou. Po deviatej výhre skontroluj desať zdravých postáv, jedno vylepšenie základnej karty rezervy a dve voľné miesta popri Aurore. Dočasné II nesmie preniknúť do trvalých kariet.
3. Otvor nástenku a DOC-07, preruš čítanie prvej kapitoly poslednej zachránenej hrdinky a obnov aplikáciu. Over rovnakú repliku a jediný nález. Zmeň obťažnosť a trvalú špecializáciu, odíď a po potvrdení sa vráť. Over stratu iba oznámeného postupu bez ďalšej odmeny.
4. Po Replikátorovi over druhé vylepšenie a povinnú Nexus. Na telefóne skontroluj dve najdlhšie repliky, zväčšené písmo, bezpečné okraje, výber prekrývajúcich sa bodov a obmedzenie pohybu.

## Čo zostáva pri integrácii

- Hostiteľ musí zapísať kampaň, stav miestnosti a čakajúce udalosti spolu. Zmerať náklady obnovy dlhej histórie. Pri zmene formátu pripraviť migráciu.
- Pre profil použiť adaptér štvrtého agenta. Zmenu obťažnosti pošli osobitne z jedinej udalosti C2. Starší popis profilu očakával jej odvodenie z príkazu. Dokumenty a úspechy ostávajú v profile.
- Kľúče ilustrácií, pohyb kamery, ruchy a gestá sú podklady pre budúce spracovanie. Nepribudli žiadne médiá. Hra, simulátor a centrálne dokumenty ostali bez zásahu. Vetva nebola zlúčená ani nasadená.
