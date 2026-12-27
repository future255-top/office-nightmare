# Existujúca hra – overený stav zdroja 27.12.2026

- Názov: Office Nightmares. Playtest: https://office-nightmare-playtest.dewybiscuit2.chatgpt.site
- Aktuálna verzia: v0.7 / Sites verzia 7, zdrojový commit 5e66dc7a80d3ca3932a7432fcacfb65f6cde2f9b; prístup public.
- Originálny zdroj: c224903db07cfd14e4254adf5fde3178b68e63ef, statický HTML/CSS/JS v dist/. Assets v dist/assets/ (grafika a audio), testy v tests/.
- 9 hrdinov: Aegis, Chronos, Ember, Elixir, Oracle, Nox, Volt, Hex, Nexus. 63 kariet, 5 existujúcich kômb.
- 6 bossov: Excel Hydra, Report Wraith, Deadline Titan, Closing Colossus, Project Chimera, Audit Archon.
- Obtiažnosti easy/normal/hard (Ľahká/Stredná/Ťažká). Existujú perzistentný progres, odmeny, obchod s kúzlami, výbava, voľby udalostí, prológ a záchranné scény.
- Hydra od v0.6 používa jedno spoločné HP, štít a spoločný cyklus útokov. Tri hlavy zostali vo vizuáli; odstránené individuálne ovládanie a roly.
- Bojové UI od v0.7: HUD mimo bojovej scény, zväčšený boss, pevné rozmery kartu/bez kariet, kompletný text pasív pri výbere; engine a assety bez zmien.
- +4 HP je v súčasnom kóde dočasná odmena viazaná na konkrétny nasledujúci level; permanentná odmena je zatiaľ otvorená požiadavka.
- V baseline, v0.6 aj v0.7 prešli všetky 6 testovacie súbory a verifikácia obtiažností. Level 1 browser QA v0.7 na 320×568, 390×844, 510×936 úspešný; fyzické mobilné zariadenie a širší vizuálny audit zostávajú v backlogu.
- Ostatné otvorené požiadavky viď BACKLOG.md a ROADMAP.md.
