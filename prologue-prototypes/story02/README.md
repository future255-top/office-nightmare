# P12.2 – Prvá záchrana

Oddelený návrh. Médiá vrátane hudby a súbor Prva_zachrana_R2.html ponechať súkromné. Skopíruj tento adresár mimo repozitára ako rescue. Z jeho nadradeného adresára na Linuxe s Python 3, Node, Playwright a Chromium spusti v čistom pracovnom priestore s výstupným adresárom /mnt/data nasledujúce príkazy.

    python rescue/unpack.py /cesta/Prva_zachrana_R2.html
    python rescue/build.py
    CHROMIUM=/cesta/chrome node rescue/test.cjs

Test používa samostatný profil. Po potvrdení nasleduje iba avízo Excel Hydry. Produkčný save a súboje ostávajú nedotknuté.
