# MP53 · Rozhranie a bod obnovy

Východisko 732db929518bd40efd15467368b7af3fc13357f6 je nemenná záloha MP52. Pred úpravami vznikla aj lokálna kópia iba na čítanie. Na obnovu v oddelenom klone použiť git archive s týmto SHA a cestou docs/content/meta-progression/. V čase kontroly v2-3d zodpovedala c6bd011be48d781e6c62a2b661a81a288692c8c8. Pracovné vstupy sú v samostatných stromoch mimo projektu.

| Modul MP52 | Hranica a rozhodnutie |
|---|---|
| opening4 | Vie potvrdiť inboxOpening. Nevie commitInbox. Od prvého ďalšieho kroku použiť voliteľné rozšírenie slotu s príkazmi skutočného Path. |
| study4 | Snímka akcií Hydry a Keepera. Po prechode uchovať uzavretú históriu a neprenášať hlasy do Inboxu. |
| slots4 | Zachovať run, prázdny front pri odstránení a očakávanú revíziu koreňa. |
| recovery | Staršia kópia nemá právo vytvoriť návrat. Vyžadovať jednorazový previewKitchenReturn a confirmKitchenReturn nad tým istým súkromným úložiskom. |
| delivery | Zachovať jedno potvrdenie clear na run a kapitolu aj pri zmene tímu. Oddeliť profilový front od prechodných replík. |
| transfer | Zachovať ON/1 a pôvodné vetvy validácie. Pre novú históriu overovať pôvod, nadväznosť a prehratie. Starší klient ju nesmie otvoriť ako čistý v21. |

Pôvodný check-platform.mjs prešiel všetkými tromi zmluvami vrátane oboch vetiev free6. Vlastný inventory5.test.mjs reprodukuje hranicu a zamietnutie prepísania starším stavom.
