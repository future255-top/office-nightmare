# B5 · História zmien

## 31. 12. 2026 · B5.1b

- [Bodové odmeny](rewards.mjs) podporujú náhľad, potvrdenie nákupu a obnovu balíka po načítaní histórie. Pôvodný režim jednej voľby zostal zachovaný.
- [Nákupy](purchases.mjs) porovnávajú tri termíny odomknutia III, strážia cenu a strop úrovne a pri výmene kontrolujú vlastníka, útok hrdinu a štíty v trojici.
- Pribudlo [12 testov](purchases.test.mjs) a [porovnanie s K2.7 a v21](PROGRESS_2.0.md). Čísla sú pracovné. Klient a nasadenie zostali bez zmeny.

## 31. 12. 2026 · B5.1a

- Pridaný [samostatný model](rewards.mjs) prvých víťazstiev pre jednu kampaň. Porovnáva jednorazovú ponuku s pripísaním dvoch odložiteľných bodov.
- História uchováva pôvod výhry a účastníkov pred záchranou. Kuchynka a finále nepridávajú bežné odmeny. Neplatný stav nemôže automaticky otvoriť už získanú odmenu.
- Pridané [testy](rewards.test.mjs) vrátane porovnania s oboma bojmi v21 na rozdaní 47 a [záznam výsledkov](PROGRESS_2.0.md).
- Rozsah je obmedzený na simulátor B5. Nákupy, výber príjemcu, liečenie a návraty zostávajú v [otvorených úlohách](BACKLOG.md).
