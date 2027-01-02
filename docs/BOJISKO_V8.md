# Bojisko V8 · 1. január 2027

**2. 1. 2027 · R8.5.** [Prológ 01 R4](../PROLOGUE_2.0.md) je hlavná predloha celej hry. Jedinou výnimkou je farba vlasov Volt podľa B-009. Dej a repliky určuje aktuálne ID v scenári 8A, nástupy do boja pravidlá B+. Integrácia a nasadenie R4 čakajú.

**Schválený je výtvarný smer.** Po B9 a B10 predložiť rozsah prvého prototypu a počkať na výslovný súhlas v [Q1.0](../BACKLOG.md#q1). Panel a gesto detailu majú samostatné schválenie. Dovtedy zostáva klient bez vizuálnych zásahov. Pokračujú práce na pravidlách aj obsahu.

## Podklady a hranice

Súkromný archív `Office_Nightmares_Vizualne_referencie_V8-1.zip` obsahuje zadanie `ZADANIE_HLAVNY_AGENT.md` a päť referencií. SHA-256 archívu je `0272f489e152eaa4f6cd8da1a92c14954d8716058c9d02822895db0e001f6a14`. Obrázky uchovať oddelene od grafiky hry.

| Podklad | Čo preberáme |
|---|---|
| 01_SCHVALENE_VIZUALY/Excel_Hydra_V8_Bratislava.png | Hĺbka kancelárie, tlmená zelená, lokálna hmla pri Hydre. |
| 01_SCHVALENE_VIZUALY/Deadline_Keeper_Bratislava.png | Rovnaká obrazová logika, tlmený jantár a bronz, vlastné svetlo hodín. Hmlu z Hydry neprenášať. |
| 02_OTVORENE_NA_ROZHODNUTIE | Panel_3_karty.png, Panel_5_kariet_detail.png a Panel_7_kariet.png sú návrhy na porovnanie. |

Zachovať súčasný engine, uloženia, príbeh, animácie schopností a [rozhodnutia kampane](ROZHODNUTIA_2.0.md) s 15 bossmi. V8 určuje kompozíciu a atmosféru. HP, ceny, názvy, popisy, efekty, poradie postáv a cielenie určuje hra. Žiadne prepisovanie [D5](simulations/b8-campaign/D5.md) podľa obrázkov.

## Spoločná kostra

Temný dospelý polygonálny štýl 2.5D. Boss vzadu, trojica v popredí, stred čitateľný aj počas kúzla. Zachovať tváre, proporcie, odev, doplnky, fantasy prvky a siluety z predlôh. Grafitové rozhranie s jemným zlatom nadväzuje na menu. Neutrálny interiér má iba náznak Architektovej fialovej. Akcent bossa je lokálny, farby kúziel ostávajú vlastné.

Pre každú miestnosť založiť spoločnú predlohu pre film a boj. Zapísať identifikátor miesta a scény, smer kamery, horizont, polohy okien, dverí, nábytku, svetiel, charakteristických predmetov a stav poškodenia pred udalosťou a po nej. Pri prechode z filmu porovnať posledný a prvý záber. Rozbitý predmet sa po strihu sám neopraví. Pri zodpovedajúcom pohľade je vľavo hrad a historické mesto, vpravo downtown s Eurovea Tower. Pri otočení kamery overiť výhľad podľa polohy miestnosti.

Pri [príprave na boj](8A_PLAN_SCEN.md#príprava-na-boj) odlíšiť postavy príbehu od vybranej zostavy. Na prvom celku bojiska zobraziť tri skutočné postavy v poradí hráča. Pre každého bossa použiť jediný nástup podľa [registra](8A_REGISTER_SCEN.md). Po prípadnom zásahu podľa [B+](8A_AKCIA_B_PLUS.md) nechať hrdinov vrátiť sa k sebe. Kamera opustí skupinu a ustáli sa na pripravenom bossovi. Kým boss vyčkáva, hra prevezme pohľad a vykreslí zvolenú trojicu. Zachovať poškodenie miestnosti aj pri preskočení, hudbu bez nového nástupu a hodnoty podľa uloženia.

## Navrhované podbloky po schválení

1. **V8.1 · Predloha a meranie.** Zálohovať aktuálnu verziu. Na Samsungu A36 na šírku zaznamenať rovnaký priebeh oboch bojov, rozlíšenie, FPS, najdlhšie snímky a prvé kúzlo. Pripraviť dve predlohy miestností a skontrolovať zhodu so scénami.
2. **V8.2 · Hydra.** Zostaviť statický exteriér, oblohu s miernou búrkou a vzdialený fialovomodrý blesk orezaný otvorom okna. Pred ne umiestniť sklo, rámy a interiér. Overiť prekrytie aj pri hrane ľavého okna. Použiť oddelené sprity, kontaktné tiene a jemnú zelenú hmlu v hĺbke pri bosse. Krátke zosvetlenie iba pripravenou 2D vrstvou s plynulým útlmom pod rozhraním.
3. **V8.3 · Keeper.** Zopakovať kontrolu perspektívy a ukotvenia nôh. Overiť vlastné osvetlenie, logiku odrazov, poškodenie a vrstvenie hodín, postáv a dráh kúziel aj v druhej fáze. Efekty pridávať podľa príbehu. Žiadne plošné blikanie, dynamické tiene, objemové simulácie ani živé odrazy.
4. **V8.4 · Panel mimo klienta.** Predložiť porovnanie 3, 5 a 7 kariet pri pevnej výške a mierke bojiska. Porovnať ikonu informácií a podržanie s dočasným detailom. Vyhodnotiť čitateľnosť, dotykové plochy a zakrytie cieľov. Počkať na výber. Až po ňom overiť 0 až 7 kariet vrátane prázdnej ruky ako testu zobrazenia. Zatvorenie detailu, návrat, dvojdotyk ani prerušenie gesta nesmú zahrať kartu. Overiť výber aj zrušenie cieľa. Nezvýrazňovať odporúčané kombinácie.
5. **V8.5 · Porovnanie na A36.** Zopakovať meranie v rovnakých podmienkach pri pokoji, blesku, prvom kúzle a ulti. Pri záťaži najprv obmedziť častice, hmlu a záblesky. Porovnať aj režim bez atmosféry. Overiť rovnaké avíza, ciele, náklady, HP a výsledok pri totožných vstupoch. Rozdiely výkonu a snímky prechodov predložiť pred rozšírením na ďalšie bojiská.

Po každom podbloku uložiť výsledky skúšok, aktualizovať dokumentáciu a vytvoriť commit. Výkon, prototypy aj dotykové ovládanie V8 zatiaľ čakajú na overenie.
