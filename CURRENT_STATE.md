# Existujúca hra – overený stav zdroja 27.12.2026

- Názov: Office Nightmares. Playtest: https://office-nightmare-playtest.dewybiscuit2.chatgpt.site
- Aktuálna verzia: v0.8 / Sites verzia 8, zdrojový commit 58f504c07ffd0a3f5bfbb834bc3f946148255ffd; prístup public.
- Originálny zdroj: c224903db07cfd14e4254adf5fde3178b68e63ef, statický HTML/CSS/JS v dist/. Assets v dist/assets/ (grafika a audio), testy v tests/.
- 9 hrdinov: Aegis, Chronos, Ember, Elixir, Oracle, Nox, Volt, Hex, Nexus. 63 kariet, 5 existujúcich kômb.
- 6 bossov: Excel Hydra, Report Wraith, Deadline Titan, Closing Colossus, Project Chimera, Audit Archon.
- Obtiažnosti easy/normal/hard (Ľahká/Stredná/Ťažká). Existujú perzistentný progres, odmeny, obchod s kúzlami, výbava, voľby udalostí, prológ a záchranné scény.
- Hydra od v0.6 používa jedno spoločné HP, štít a spoločný cyklus útokov. Tri hlavy zostali vo vizuáli; odstránené individuálne ovládanie a roly.
- Bojové UI od v0.7: HUD mimo bojovej scény, zväčšený boss, pevné rozmery kartu/bez kariet, kompletný text pasív pri výbere; engine a assety bez zmien.
- +4 HP od v0.8: voliteľný permanentný bonus po prvom víťazstve (udalosti levelov 1–5); kumulatívny max. +20 HP pre všetkých hrdinov vrátane rezerv a budúcich, aktuálne HP je plné na začiatku súboja. Profil schémy 6, migrácia ešte aktívneho starého bonusu, replay nepridáva bonus. UI ukazuje efektívne HP aj trvalý bonus.
- V0.8: 7/7 testov a verifikácia 300 kampaní PASS. Browser QA Level 3→4, reload, výmena Nox a HP popisy desktop/mobilné viewporty 320×568, 390×844 PASS. Fyzické mobilné zariadenie a širší vizuálny audit zostávajú v backlogu.
- Ostatné otvorené požiadavky viď BACKLOG.md a ROADMAP.md.
