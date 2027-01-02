# BD38 · Férovosť rozhodnutí v D5

Meranie na d8b87ad0. Zo 672 modelových ciest vzniklo 11 630 pokusov vrátane opakovaní. Každý sme prehrali z pôvodného vstupu a overili zhodu celej pozorovanej stopy s pôvodným behom. Riadok udáva počet **súbojov** s aspoň jedným výskytom. Stĺpce sa prekrývajú.

| Boss | Pokusy | KO v 1. ťahu | Slabý cieľ | Úzka voľba | Po bloku | Z toho KO | Slučka | Nový cieľ | Preveriť |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| hydra | 672 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| keeper | 885 | 0 | 0 | 0 | 189 | 0 | 0 | 880 | 0 |
| inbox | 896 | 0 | 118 | 4 | 133 | 0 | 0 | 555 | 0 |
| dashboard | 722 | 0 | 83 | 0 | 220 | 0 | 0 | 380 | 0 |
| query | 736 | 0 | 47 | 4 | 196 | 0 | 0 | 316 | 0 |
| sas | 704 | 0 | 11 | 1 | 25 | 0 | 0 | 210 | 0 |
| meeting | 725 | 0 | 8 | 9 | 133 | 0 | 0 | 392 | 0 |
| firewall | 772 | 0 | 12 | 8 | 157 | 0 | 11 | 163 | 0 |
| auditor | 796 | 0 | 27 | 11 | 82 | 0 | 0 | 228 | 0 |
| kpi | 745 | 0 | 12 | 0 | 252 | 0 | 15 | 178 | 0 |
| archivist | 667 | 0 | 0 | 24 | 219 | 0 | 0 | 130 | 0 |
| replica | 722 | 0 | 3 | 11 | 51 | 0 | 0 | 73 | 0 |
| admin | 759 | 0 | 1 | 0 | 332 | 0 | 0 | 216 | 0 |
| hallucination | 832 | 0 | 18 | 9 | 137 | 0 | 0 | 176 | 0 |
| architect | 997 | 17 | 16 | 38 | 30 | 2 | 3 | 948 | 331 |

## Ako čítať signály

- Nula vyradení aj nula poškodení v otvorenom rozhodnutí bez legálneho ťahu. Povinné medzikroky bez voľby a záverečný protokol nemajú rovnaké pozorovanie. Úzka voľba znamená stratu HP bez rozpoznanej obrany, liečenia, ulti alebo manipulácie s kartami v prvej ponuke. Týchto 119 prípadov treba posúdiť osobitne, útok môže vyriešiť hrozbu tiež.
- Slabý cieľ má najviac tretinu HP pri najmenej dvoch živých spojencoch, jednocieľový útok mieril naň dvakrát za sebou. Po bloku sledujeme presmerovanie po úplnom bloku aspoň jedného cieľa a následnú stratu HP. Samotná následnosť nedokazuje trest za obranu.
- Slučka trvá osem ťahov v jednej fáze bez zmeny počtu živých, boss stratil najviac päť HP a tím aspoň štyrikrát blokoval alebo si polepšil na HP.
- Počas ťahu pribudol nový cieľ 8 665-krát v 4 845 súbojoch. Na preverenie vyberáme zmeny pri rovnakom počte cieľov bez zostávajúceho štítu a mimo útoku 3a. Všetkých 331 prípadov patrí Architektovi. Napríklad home 40001/hex/steady, prvý ťah, Ľudská chyba prešla z 0 na 1. Po každom potvrdenom kroku obnoviť avízo a vysvetliť posledného aktéra.
- Posledné avízo tesne pred úderom sa zhodovalo so silou a zoznamom cieľov pri všetkých 97 730 porovnateľných úderoch. Ide o vstup pred absorpciou. Tretia fáza Architekta nemá túto dvojicu údajov. Čitateľnosť musí ešte posúdiť hráč.

## Reprodukcie podľa priority

1. **Architekt, deň 50005/volt/steady**, prvý pokus, HP 47/14/23. Úder za 18 vyradil Ember. Okamžitý koniec ťahu nechal všetkých nažive s 29/14/23. Postup `r, C(0), d, u, v(0), !0` odvrátil všetku stratu. V 17 úvodoch s KO sme preverili 48 539 ukončení prvého ťahu vrátane skorého odovzdania. Všetkých 17 má postup bez KO. V 16 sme vyčerpali ponúknuté vetvy modelu a minimum straty bolo 1 až 17 HP podľa vstupu. V jednom sme skončili pri nule. Platí pre ponuku modelu a jeho povinné kroky, bez dôkazu o výsledku celého boja.
2. **Architekt, deň 50004/hex/steady**, pokus 1, ťah 13. Po bloku a presmerovaní rozšíril Prepočet rizika cieľ z [0] na [0,2]. Pri HP 39/0/12 a sile 19 na cieľ prišlo KO. Tím napokon vyhral. Treba odlíšiť rozšírenie cieľa od bonusu za blok.
3. **Firewall, Home Office 40003/nox/rotate**, ťah 22, druhá fáza. Zachytená slučka, výhra v 35. ťahu. Osobitne sledovať limit 120 a Elixir 50003, pozri BD40.

`fairness-4.json` obsahuje prvý príklad podľa javu a bossa, počty podľa režimu a všetkých 17 úvodov vrátane vstupov a svedkov. `index` obsahuje index vzorky, záchrany a súboja od nuly. Príkazy sú v INTEGRATION_4.md. Signály slúžia na výber situácií pre hráčsky test. Žiadne úpravy balansu.
