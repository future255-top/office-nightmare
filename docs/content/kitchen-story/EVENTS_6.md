# KS61 · Verejné hranice B11.12c a registra 8A

Vstup KS60 794b0d9ac511cc5da30bfb07bd2a813938a962b8. Obnova z Git cez `git archive 794b0d9ac511cc5da30bfb07bd2a813938a962b8 docs/content/kitchen-story/` do samostatnej kópie. Lokálny archív porovnaný so všetkými 118 pôvodnými blobmi.

| Úspešný zápis Path | Príbeh | Čo sa nesmie ponúknuť |
|---|---|---|
| free6 → room2 cez commitKitchen | 10, IN-2 raz, prasklina a studená káva | meno väzňa, budúca odmena, ALL-07 |
| room2 → meetingOpening cez confirmMeeting | 11a pre všetky tímy, výsledok 10 ku 0, pôvodná trojica | vysvetlenie výsledku, hlasovanie v hre pred dokončením úvodu |
| commitMeeting → meeting | len zverejnené avízo currentMeeting, pri porážke meetingRetryOptions | opakovaný film, liečenie, skryté rozdanie |
| potvrdená výhra → free7 alebo priamo meetingDone | 11b, Z podľa meetingVictory.hero, potom 12 (ALL-07) | iná identita, hlas posledného väzňa, záloha namiesto platného stavu |
| free7 → meetingDone cez commitMeetingReward | iba aktuálna ponuka z meetingRewards do potvrdenia | druhé priznanie alebo ďalší film |
| confirmKitchenReturn → room2 | návrat, 9 osôb | desať prítomných, nový IN-2 |
| meetingDone po uzavretí deja | pripravenosť na 12.1a podľa registra, Firewall Guardian | štart B08, tvrdenie o dostupnosti filmu |

Z01 Elixir, Z02 Oracle, Z03 Hex, Z04 Aurora, Z05 Volt, Z06 Nexus, Z07 Nox. Scenár určuje prvý prejav, cestu určuje hra. Chronos, Aegis a Ember vystupujú do 11b bez ohľadu na zvolenú zostavu.

Potvrdenie jadra cez confirmed a kontrolu hlavnej kópie je nezávislé od žurnálu KS. Zaradenie available, otvorenie offered, posun next a ukončenie read alebo skipped sú rôzne kroky. Až ukončenie pridá ID do archívu, len read do prečítaných. Zrušenie, náhľad, nesprávny priechod, stará revízia, nepodporovaná fáza a neúspešný zápis nemajú výstup. Archív nevydáva príkazy hre.
