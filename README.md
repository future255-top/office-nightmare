# Office Nightmares

Fantasy kartové RPG v kancelárskom prostredí.

- [Playtest](https://office-nightmare-playtest.dewybiscuit2.chatgpt.site) – existujúce nasadenie.
- Zdroj statickej hry: `dist/`; spusti lokálne cez `python3 -m http.server 8000 --directory dist`.
- Testy: `node --test tests/*.test.cjs` (Node.js, bez externých závislostí).
- Projektové pokyny a checkpointy: AGENTS.md, CURRENT_STATE.md, BACKLOG.md, ROADMAP.md, PROGRESS.md, CHANGELOG.md.
- Hrdinovia a bossovia: HEROES.md, BOSSES.md (návrhy a ciele, nie vždy aktuálna implementácia).

Originálny zdroj bol obnovený zo Sites a zálohovaný v podbloku 01.1. Pokračuj po menších podblokoch; pred úpravami zálohuj, po úpravách testuj a commituj.

## Office Nightmares 2.0 (plánovaná 3D reforma)
- [Roadmap 2.0](ROADMAP_2.0.md) – 12 blokov a menšie podbloky, landscape 16:9, Three.js a reálne 3D animácie, kancelárske outfity s decentným magickým akcentom.
- [Checkpointy 2.0](PROGRESS_2.0.md) – aktuálny stav a ďalší krok. Pracovná vetva `v2-3d`; 1.x playtest zostáva nedotknutý.
