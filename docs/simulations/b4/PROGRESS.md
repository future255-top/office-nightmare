# B4.1 · Postup modelovania bossov

## 31. 12. 2026 · B4.1a · Excel Hydra

Na vetve `b4-bosses` je pripravený a otestovaný **1 z 10** modelov. [Hydra](hydra.mjs) počíta z dodaného stavu avízo a výsledok jedného ťahu. Má 80 spoločných HP a jednu fázu.

| Poradie | Avízo | Účinok a obrana |
|---|---|---|
| 1 | Chyba vzorca | 13 na živého hrdinu s najviac HP. Pri zhode má prednosť skoršie miesto v zostave. Štít 5 ponechá 8 poškodenia. |
| 2 | Trojitý výdych | 8 každému živému raz. Oslabenie o 3 a tímový štít 5 pokryjú celý zásah. |
| 3 | Ochrana dát | Bez útoku. Ak Hydra od avíza stratí menej než 18 HP, doplní štít aspoň na 11. Inak jej ostane iba zvyšok starého štítu. |

Cyklus sa opakuje od Chyby vzorca. Smrteľné horenie pred akciou zastaví aj obnovu štítu.

[Skúšky a rozhranie](PROGRESS_2.0.md) · [Zmeny](CHANGELOG.md) · [Zadanie](README.md)

**Ďalej** nasleduje [B4.1b · Deadline Keeper](BACKLOG.md). Integráciu, meranie úspešnosti a ladenie treba vykonať samostatne.
