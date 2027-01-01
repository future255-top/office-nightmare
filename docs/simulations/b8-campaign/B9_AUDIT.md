# B9.1g · Útoky D5

V 168 simuláciách (12 pôvodných štartov × 7 záchran × 2 stratégie) sme zaznamenali 27 156 začatých avíz a 24 874 vyhodnotených akcií. [Počty podľa poradia v kampani](b9-audit.json) obsahujú aj obranné akcie. ID 11 patrí modelu KPI na 10. mieste, ID 10 Archivárovi na 11. mieste. Samostatný posledný protokol má vlastné pravidlá a do tejto štatistiky nevstupuje.

Pri každej vyhodnotenej akcii sa sily na všetky ciele v poslednom výpočte pred ukončením ťahu zhodovali s vyhodnotením. Skoršie avízo môže hráč kartami zmeniť. Overené aj poradie avíz a akcií. Jediná správna cesta sa 265-krát objavila mimo predpovede, Neprípustná odchýlka 79-krát počas predpovede. Toto meranie samo nepreukazuje, že išlo vždy o opakovanie rovnakého omylu.

Štíty hrdinov zachytili 222 281 zo 472 082 bodov útoku (47,1 %). Administrátor 67,9 %, KPI 57,3 %, Architekt 37,6 %. Ide o podiel pred obmedzením straty zostávajúcim HP. Nevyjadruje zmenu úspešnosti po odobratí štítov. Pri hráčskom teste sledovať najmä dĺžku obranných slučiek a pochopenie zmeny avíza po zahraní kariet.

## Reprodukcia z koreňa projektu

Node 24 a Python 3.11. Pozorovanie používa dočasný nástroj pri načítaní modulu. Súbory modelu ostávajú nedotknuté.

```sh
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
work=$(mktemp -d)
for p in steady rotate; do node "$D/b9-audit.mjs" "$p" 0 12 > "$work/$p"; done
python3 "$D/b9-audit.py" "$work/steady" "$work/rotate" | diff - "$D/b9-audit.json"
```
