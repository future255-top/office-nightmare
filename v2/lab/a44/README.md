# A4.4 · Tlak termínu R1

Používateľ schválil [Keepera a zasadačku A4.3](../a43/README.md). Táto ukážka z 30. 12. 2026 je návrhom jeho prvého útoku. Na posúdenie je gesto, pohyb jantárového ciferníka, dopad ručičky a čitateľnosť obrany. [Živá verzia v15.0](../../../docs/PWA_V15.md) sa nezmenila. Ukážky sú bez zvuku.

## Štyri situácie z druhého súboja

Sú to samostatné ukážky. Každá sa začína pred koncom ťahu. [Záznam vstupov](motion.mjs) nadväzuje na [víťazstvo nad Hydrou](../a42b/motion.mjs) v rozdaní 47. Hra vyhodnotí záchranu Elixir, zvolenú zostavu, odmenu a postupnosť akcií až po útok. Časy začiatkov záberov sú od začiatku príslušného videa v sekundách.

| Bojisko | Detail 0,5× | Cieľ | Výsledok |
|---|---|---|---|
| 0,00 | 0,00 | Elixir vpravo | Prvý ťah z A4.3. Pri zásahu sa 34 HP zmení na 19 HP. |
| 2,67 | 5,33 | Aegis vľavo | Validácia dát pohltí 8 z 15 bodov. Štít sa rozlomí a Aegis zostane 24 z pôvodných 31 HP. |
| 5,33 | 10,67 | Chronos v strede | Z 16 bodov štítu zostane 1. Chronos si zachová 19 HP. Nedobytný archív odrazí 7 bodov do hrude Keepera, ktorý klesne z 91 na 84 HP. Pamäť kryštálu pridá Aegis v ďalšom ťahu 1 bod štítu. |
| 9,35 | 18,70 | Ember v strede | Keeper má 56 zo 136 HP. V druhej fáze udrie za 18. Ember stratí posledných 18 HP a zostane na kolene. Chronos a Elixir pokračujú. |

[Pravidlá súboja](../../live/combat.mjs) určujú cieľ, fázu, blok, skutočné straty, odraz aj nové rozdanie. [Časovanie](../../live/cues.mjs) poskytne jednu udalosť zásahu. [Scéna](scene.mjs) môže tú istú snímku vykresliť opakovane bez odohratia ďalšieho ťahu. V detailnom zábere sa po odraze kamera presunie k Aegis. Kamera na bojisku je pevná.

## Gesto a časovanie

- Pred nárazom zostáva 0,720 s. Pri horení sa najprv vyhodnotí jeho účinok po 0,490 s. Smrteľné horenie vynechá celé gesto aj útok.
- Keeper prenesie váhu, mierne zakloní hlavu a zdvihne predlaktie. Počas švihu sa [zápästie aj záves hodiniek](../a43/keeper.mjs) pohybujú s telom. Vreckové hodinky sa dokývnu. Chodidlá sa neposúvajú. Obe fyzické hodiny ukazujú rovnaký čas.
- Po 0,266 s sa [ciferník kúzla](dial.mjs) odpúta od otvorenej ľavej dlane. Jeho poloha sa v tomto okamihu vypočíta z pohyblivej ruky. Let sleduje vlastnú krivku ku konkrétnemu cieľu. V čase 0,554 s sa ciferník ustáli a za posledných 0,121 s sa ručička predĺži. V druhej fáze je väčší a má červený stred. Samotný prechod medzi fázami je ďalšia úloha.
- [Dopad](impact.mjs) smeruje na štít alebo na plece podľa skutočnej obrany. Pri prelomení preskočí zvyšok energie na plece po 0,062 s. Ide o vizuálne doznenie jedného zásahu. Pri úplnom bloku sa lúče odklonia do strán. Odraz od štítu dorazí na pohyblivý ciferník na hrudi po ďalších 0,566 s.
- Výber cieľa rešpektuje aj prebratie útoku a odlišné poradie v zostave. Úder na Ember používa druhé miesto na obrazovke, hoci v údajoch súboja je tretia. Pri obmedzenom pohybe sa zobrazí výsledok bez lietajúceho ciferníka a bez častíc.
- Pri lete doľava kúzlo na okamih prejde pred trupom Keepera. Prsty pravej ruky pri úchope prekrývajú časť závesu. V strede môže hrdina zakryť časť topánky. Pri páde Ember sa po 0,298 s vystriedajú dve schválené kresby z [A4.2](../a42/README.md). V spomalenom detaile možno tento prechod postrehnúť.

## Oprava štítu v zdrojovom kóde

Na konci odozvy sa v rozhraní vrátila pôvodná hodnota obrany. Ak neprišla odplata ani odraz, oba okamihy mali rovnakú časovú značku a hodnota sa zobrazila nesprávne už pri náraze. Kópia výsledku pre zobrazenie teraz zachováva zostatok štítu až do ďalšieho rozdania. Dva [regresné testy](../../tests/live-party.test.js) najprv zopakovali chyby 8 namiesto 0 a 16 namiesto 1. Po oprave prešli. Výpočet poškodenia, uložený postup aj pravidlá [K1.6.1](../../../docs/K1_6_1_KEEPER.md) zostali zachované.

## Overenie a zopakovanie

Použiť Node.js 24, `@napi-rs/canvas`, FFmpeg s libx264 a písma Liberation Serif, DejaVu Sans a DejaVu Serif. Z [prípravy podkladov](../a42/README.md#overenie-a-zopakovanie) alebo z v15.0 treba mať v priečinku `$OUT` podpriečinok `combat14`. Začať v adresári `v2`. Cesta `$OUT` je absolútna.

```sh
npm test
for task in a41 a42 a42b a43 a44
do
  node "lab/$task/check.mjs" "$OUT/combat14"
done
cd lab/a44
bash export.sh "$OUT/combat14" "$OUT/pressure"
```

[Export](export.sh) zaznamenáva celé bojisko pri 60 snímkach za sekundu. [Detail](film.mjs) vzorkuje pohyb pri 120 snímkach za sekundu a prehráva ho pri 60. GIF spája prvé dva zásahy pri 75 % rýchlosti. Obraz aj čísla vznikajú pri prehrávaní zo stavu súboja. Ani jeden export sa nepoužíva na prehrávanie v hre.

[Kontrola A4.4](check.mjs) preverila 1 476 póz Keepera a 2 214 siluet hrdinov, štyri uvoľnenia z dlane a štyri body zásahu. Na okrajoch masiek zostalo najviac šesť jednotlivých bodov mimo hlavnej siluety. Prešlo 90 vykreslení vrátane obmedzeného pohybu a preskakovania snímok. Päť doplnkových skúšok pokrýva horenie, odplatu, prevzatie útoku, smrteľné horenie a oslabenie. Porovnanie stavu pred a po vykreslení neodhalilo ďalšiu zmenu. Skúška uvoľňuje pamäť po každom zábere. Prešlo 158 testov klienta, kontrola rozhrania a opakované skúšky A4.1, A4.2, A4.2b a A4.3. Obe videá aj GIF prešli úplným dekódovaním. Prehľady všetkých snímok boli skontrolované vizuálne. Výkon telefónu z exportov nemožno určiť.

Po schválení R1 pokračovať A4.5 · Nadčas B. Pri zostatku energie ukázať jeden cieľ a pri nulovej energii všetkých živých hrdinov. Pred nasadením zapojiť obe vetvy zobrazovania, overiť prerušenie a návrat, ukladanie, priebeh v kampani a výkon na fyzickom Galaxy A36.
