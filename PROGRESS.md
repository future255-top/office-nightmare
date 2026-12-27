# Stav k 27.12.2026

## Checkpoint 01.1 – Foundation & Stability: získanie originálu
- Stav: dokončené získanie zdroja a záloha; 0/8 celých aktualizačných blokov.
- Originálny zdroj Sites: c224903db07cfd14e4254adf5fde3178b68e63ef; verzia Site 5 (posledná publikovaná verzia podľa metadát).
- GitHub obsahuje identické originálne súbory (61 blobov, porovnané SHA); hra je statická HTML/CSS/JS v dist/, bez build kroku. Obsahuje všetky 44 obrazové/zvukové súbory v assets/ a 10 embedded story obrázkov.
- Nezmenená záloha ZIP: Office_Nightmares_baseline_c224903.zip, SHA-256 e407f71e25d98732915d333efd54844d18a64d3d729ef5e87141cde40185ad65 (Library).
- Baseline test: `node --test tests/*.test.cjs` – 6/6 testovacích súborov úspešne; zahŕňa progres, migráciu, šesť levelov, mechaniky, kontrolér a simulácie obtiažností.
- Zdroj preverený na zjavné súkromné mená a grafiku: iba herné pseudonymy, fantasy ilustrácie, bez nájdených súkromných fotografií. Hra zatiaľ nezmenená.
- Vizuálne manuálne testovanie mobil/desktop ešte neprebehlo.
- Ďalší podblok 01.2: zjednotiť Hydru na jedno HP a spoločné útoky; odstrániť samostatné cielenie hláv a otestovať prechod levelov, potom ďalšie položky bloku 01.
