# Meta profil 2

Od MP13 je tento profil súčasťou [ON/1](SAVE_FORMATS.md). Pri samostatnom importe kampane pribudne attach bez spätnej výplaty.

Jeden profil mimo troch pozícií. Klient má vlastné uloženia. Balík neotvára localStorage, IndexedDB ani žiadne klientské súbory. Hostiteľ by mal vyhradiť nový priestor office-nightmares/meta/2 a samostatný predchádzajúci bezpečný export.

| Pole v pamäti | Význam |
|---|---|
| version, log | Verzia 2 a usporiadané potvrdené udalosti |
| slots, runs | Tri ID kampaní alebo null, história behov s najvyššou kapitolou a minimálnou použitou obťažnosťou |
| defeated, credits | Množina porazených bossov a potvrdené titulky |
| achievements, rewards, equipped | Stabilné ID získaných úspechov, odmien a aktívnych vzhľadov |
| documents, secrets, scenes | Množiny nálezov a dostupných bonusových scén |
| metrics, collections | Počítadlá a množiny unikátnych kariet, trojíc, kombinácií, návštev a dní |
| challenges, daily, rush | História pokusov špeciálnych a denných výziev, výsledky Uzávierok |

## Ukladanie

commit vracia novú kópiu profilu a rozdiely awards, rewards, scenes a duplicate. Pôvodný objekt pri chybe ostane nezmenený. Kroky jedného profilu zapisuj sekvenčne v jednej transakcii s potvrdením herného rozhodnutia alebo s trvalým radom udalostí. Zobraz oznamy až po úspešnom zápise. Prehrávanie denníka pri importe nevracia oznamy. Kľúč udalosti a identifikátor pokusu trvalo priraď pred prvým doručením. Rovnaký obsah posielaj s rovnakým poradím polí. Konfliktný duplikát odmietni.

exportProfile vráti JSON obálku s data.version, data.log a kontrolným súčtom checksum. Odvodené hodnoty sa obnovia prehratím denníka. Súčet zisťuje náhodné poškodenie. Neoveruje pravosť záznamov. importProfile odmietne poškodenú obálku, neznámu verziu, chybu v poradí alebo neplatné pravidlá. recover skúsi poslednú bezpečnú verziu. Ak zlyhajú obe, nezapisuj nič.

Starší samostatný návrh v1 má tvar {"version":1,"events":[]} a čísluje sloty od nuly. migrateV1 prevádza čísla na 1 až 3 a overí udalosti cez import. Toto je migračná schéma prototypu. Klient v21 konverziu nepoužíva. Pri importe na nové zariadenie najskôr over oddelenú kópiu. Na zariadení s profilom použi reconcile. Pri spoločnej histórii zachovaj dlhšiu verziu, pri rozdielnych históriách uchovaj obe a vyžiadaj výber. Automatické spájanie odlišných vetiev sa nepodporuje.

## Návraty

- Pri novej kampani vytvor nové run ID. Obsadenie rovnakého slotu ponechá zbierky aj staré výsledky. Nová kampaň dostáva pôvodné základné karty.
- Pri návrate do kuchynky ukáž stratené rozhodnutia a vyžiadaj potvrdenie v klientovi. Obnov RNG, ruky a herný stav iba v kampani. Profil ponechaj. Ten istý pár run a visit zvýši počet návštev iba raz. Pri návrate obnov aktuálnu obťažnosť udalosťou difficulty bez zvýšenia historického minima.
- Pokračovanie rozhraného boja zachová attempt. Potvrdené opakovanie po skončení dostane nový attempt. Remízu vyhodnoť iba pri definitívnom potvrdení, obnovenie posledného kroku nesmie generovať ďalší výsledok.
- Pri načítaní skoršej pozície zachovaj najvyššiu dosiahnutú kapitolu v profile a používaj oddelenú aktuálnu kapitolu klienta na viditeľnosť predmetov. Už prečítané dokumenty sú spoločné. Neprideľuj druhýkrát odmeny, scény ani rovnaké nálezy. Pred prepisom slotu vyprázdni frontu jeho potvrdených udalostí.

## Limity

Prototyp kopíruje celý denník. Pri dlhej prevádzke rastie čas zápisu aj objem zálohy. Pred nasadením zmerať na telefóne a navrhnúť kompaktné kontrolné body so zachovaním potvrdených ID. Záloha profilu neobsahuje rozbehnutý boj ani tri klientské kampane. Zálohu kampane, príslušné ID a denník rozbehnutej Uzávierky uchovávaj osobitne.
