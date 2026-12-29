# A2 · Pokoj na bojisku

Samostatná 12-sekundová slučka na schválenie. Používa schválený obrázok [R2.1](../../../docs/visuals/bojisko-R2.1.png), existujúce vrstvy, postavu Chronosa, znak Σ a čisté pozadie z [A0 a A1](../a01). Nové sú obrysy postáv, kĺby, trajektórie, procedurálne svetlo, kryštál a oheň. Žiadne nové externé assety. Plátno zostáva v mierke R2.1. Karty a horná lišta sú súčasťou predlohy. Ukážka neupravuje boj, zvuky, kampaň ani uloženie.

- Aegis a Ember majú samostatné ramená, lakte, ruky a hlavy. Pohyb copu a troch častí šatky zaostáva za pohybom tela. Kryštál sa otáča okolo zvislej osi cez dlaň. Oheň má meniace sa plamene a odlietajúce iskry.
- Chronos dýcha s odlišnou fázou. Okolo znaku Σ obiehajú čísla a symboly. Ruka za chrbtom je čiastočne zakrytá, prívesok na opasku zostáva viditeľný.
- Hydra pohybuje hruďou, tromi krkmi, oboma krídlami a chvostom. Každá hlava má vlastné okamihy žmurknutia.
- Rozbaľovací zoznam priblíži jednu postavu. Tlačidlo Predloha pozastaví pohyb a ukáže zdrojový záber v rovnakom priblížení. Späť na A2 obnoví pôvodný stav. Možno vypnúť efekty v dlaniach a krokovať po snímkach.
- Časovač zastaví prehrávanie mimo záberu, pri skrytej stránke a v pauze. Pri systémovej voľbe obmedzeného pohybu čaká na vedomé spustenie.

## Kontrola a export

Z adresára v2/lab/a2. Rovnaké nástroje ako pri A1, Node 22+, esbuild z inštalácie v2, @napi-rs/canvas 0.1.100 dostupný pre require a FFmpeg s libx264. Výstupy patria mimo projektu.

```sh
out="$(mktemp -d)"
node validate.cjs
node bundle.cjs "$out/Bojisko_A2.html"
node offline-check.cjs "$out/Bojisko_A2.html"
bash export.sh "$out"
```

Export zapisuje aj šesť hárkov po 60 snímok tímu bez efektov a päť po 72 snímok hláv Hydry. Kontrola všetkých 360 snímok sleduje spojitosť siluet a rúk, dĺžky končatín, polohu dlaní, prívesok, žmurkanie, pevné oblasti šiestich topánok, rozhranie a prechod cez koniec slučky. Test prehrávača v Node používa simulované ovládacie prvky. Výkon v prehliadači a na telefóne zostáva na overenie v A6.
