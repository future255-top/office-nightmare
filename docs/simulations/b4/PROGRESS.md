# B4.1 · Postup modelovania bossov

## 31. 12. 2026 · B4.1b · Deadline Keeper

Na vetve `b4-bosses` sú pripravené a otestované **2 z 10** modelov. [Keeper](keeper.mjs) začína so 136 HP. Fázu určí počet HP pri avíze. Pokles na 68 HP počas ťahu zvýši silu až od ďalšieho avíza.

| Avízo | Fáza I · 69–136 HP | Fáza II · 1–68 HP |
|---|---|---|
| Tlak termínu | 15 na jedného | 18 na jedného |
| Nadčas pri zostatku energie | 9 na jedného | 12 na jedného |
| Nadčas pri nule | 5 každému živému | 8 každému živému |
| Posledný podpis | 16 držiteľovi, 8 ostatným | 19 držiteľovi, 11 ostatným |

Tlak mieri na najvyššie HP. Nadčas s energiou vynechá skutočného príjemcu Tlaku, ak má iný živý cieľ. Podpis začína na živom hrdinovi s najviac HP a po každej karte alebo ulti ho preberie jej používateľ. Držiteľ dostane jediný silnejší zásah. [Príklad zmeny poradia, vstupy a testy](PROGRESS_2.0.md).

**Ďalej** nasleduje [B4.1c · Inbox Overlord](BACKLOG.md). Integrácia, meranie úspešnosti a ladenie ostávajú otvorené.

## 31. 12. 2026 · B4.1a · Excel Hydra

[Hydra](hydra.mjs) počíta z dodaného stavu avízo a výsledok jedného ťahu. Má 80 spoločných HP a jednu fázu.

| Poradie | Avízo | Účinok a obrana |
|---|---|---|
| 1 | Chyba vzorca | 13 na živého hrdinu s najviac HP. Pri zhode má prednosť skoršie miesto v zostave. Štít 5 ponechá 8 poškodenia. |
| 2 | Trojitý výdych | 8 každému živému raz. Oslabenie o 3 a tímový štít 5 pokryjú celý zásah. |
| 3 | Ochrana dát | Bez útoku. Ak Hydra od avíza stratí menej než 18 HP, doplní štít aspoň na 11. Inak jej ostane iba zvyšok starého štítu. |

Cyklus sa opakuje od Chyby vzorca. Smrteľné horenie pred akciou zastaví aj obnovu štítu.

[Skúšky a rozhranie](PROGRESS_2.0.md#hydra) · [Zmeny](CHANGELOG.md) · [Zadanie](README.md)
