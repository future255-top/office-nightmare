# Existujúca hra – overený stav zdroja 27.12.2026

- Názov: Office Nightmares. Playtest: https://office-nightmare-playtest.dewybiscuit2.chatgpt.site
- Aktuálna verzia: v1.2 / Sites verzia 12, zdrojový commit 1e34da27dad1515b7367c283034b5a1f48ae9b43; prístup public.
- Originálny zdroj: c224903db07cfd14e4254adf5fde3178b68e63ef, statický HTML/CSS/JS v dist/. Assets v dist/assets/ (grafika a audio), testy v tests/.
- 9 hrdinov: Aegis, Chronos, Ember, Elixir, Oracle, Nox, Volt, Hex, Nexus. 63 kariet, 5 existujúcich kômb.
- 6 bossov: Excel Hydra, Report Wraith, Deadline Titan, Closing Colossus, Project Chimera, Audit Archon.
- Obtiažnosti easy/normal/hard (Ľahká/Stredná/Ťažká). Existujú perzistentný progres, odmeny, obchod s kúzlami, výbava, voľby udalostí, prológ a záchranné scény.
- Hydra od v0.6 používa jedno spoločné HP, štít a spoločný cyklus útokov. Tri hlavy zostali vo vizuáli; odstránené individuálne ovládanie a roly.
- Bojové UI od v0.7: HUD mimo bojovej scény, zväčšený boss, pevné rozmery kartu/bez kariet, kompletný text pasív pri výbere; engine a assety bez zmien.
- +4 HP od v0.8: voliteľný permanentný bonus po prvom víťazstve (udalosti levelov 1–5); kumulatívny max. +20 HP pre všetkých hrdinov vrátane rezerv a budúcich, aktuálne HP je plné na začiatku súboja. Profil schémy 6, migrácia ešte aktívneho starého bonusu, replay nepridáva bonus. UI ukazuje efektívne HP aj trvalý bonus.
- Od v0.9: po prehre retry, zmena tímu, mapa, obchod/výbava; opakované víťazstvo dá 18 % coinov (min. 15), žiadne nové permanentné odmeny. V hlavnom menu Nová hra s potvrdením kompletne resetuje lokálnu kampaň, ponechá nastavenie zvuku; bez potvrdenia nič nemaže.
- V0.9: 7/7 testov a verifikácia 300 kampaní PASS. Browser QA prehry Level 4 (320×568, 390×844, 510×936), retry/zmena tímu/obchod/mapa, reset a reload čistého profilu PASS. Fyzické mobilné zariadenie a širší vizuálny audit zostávajú v backlogu.
- Od v1.0: audit 30 WebP, 10 vložených JPEG a 14 MP3, všetkých 6 bossov a 9 hrdinov; statická náhradná bojová scéna pri zlyhaní atlasu/renderera, záložné obrázky mapy a príbehu, opakovateľné načítanie zvuku. Pôvodné médiá, engine a progres bez zmien. 8/8 testov a verifikácia 300 kampaní PASS; browser QA troch viewportov vrátane umelého výpadku atlasu. Hardvérové WebGL, fyzický mobil a subjektívny zvukový mix zatiaľ neoverené. Bod 11 dokončený; širší bod 06 otvorený.
- Od v1.1: Hrdinovia z menu/mapy a Detail pri výbere tímu; odomknuté rezervy, všetky efektívne štatistiky, pasíva, sedem kariet na hrdinu s rankom/odomknutím, existujúce kombá a nasadený predmet. Odkazy do existujúceho obchodu/výbavy s návratom na detail; rozpracovaná zostava a zvolená miestnosť zachované. Prezeranie nič neukladá, engine a profil v6 nezmenené. 9/9 testov a simulácie PASS; browser QA 3 viewportov vrátane zmeny výbavy, kúpy a návratu do boja. Fyzický mobil neoverený.
- Od v1.2: štvrtá karta Výbava v detaile, inventár s držiteľmi, náhľad pred/po/rozdiel všetkých 6 štatistík a straty pôvodného držiteľa. Potvrdené nasadenie, výmena, presun, odobratie; zrušenie alebo neúspešný zápis nič nemenia. Jeden predmet na hrdinu, unikátne predmety, profil v6, engine a ostatné mechaniky bez zmeny. 10/10 testov, 81 porovnaní a verifikácia 300 kampaní PASS. Browser QA troch viewportov vrátane zmeny výbavy rezervy a reálneho boja. Fyzický mobil neoverený.
- Blok 01 dokončený; 02.1–02.2 dokončené, nasleduje 02.3 NEW/loot upozornenia a audit.
- Ostatné otvorené požiadavky viď BACKLOG.md a ROADMAP.md.
