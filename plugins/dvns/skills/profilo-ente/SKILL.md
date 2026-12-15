---
name: profilo-ente
description: Scheda sintetica di un ente pubblico italiano (Comune, Provincia, Regione o ASL) con pagamenti, incassi e contesto territoriale dai dati di DoveVannoINostriSoldi. Usala quando l'utente chiede un profilo, una scheda o un riepilogo dei conti di un ente specifico, per esempio "come spende il Comune di Bari?".
argument-hint: "[nome dell'ente, es. Comune di Bari]"
---

# Profilo di un ente pubblico

Ente richiesto: $ARGUMENTS

Segui anche le regole della skill `spesa-pubblica` di questo plugin.

1. Chiama `list_datasets` e verifica filtri e copertura dei dataset qui sotto.
2. **Identifica l'ente.** Cerca per nome con il filtro `query` nel dataset
   adatto al tipo di ente (`siope_comuni`, `siope_province`,
   `siope_regioni`, `siope_citta_metropolitane`, `siope_asl`). Se arrivano
   più enti e il nome non è esatto, chiedi quale intende l'utente, oppure
   usa il codice IPA o fiscale restituito.
3. **Pagamenti.** Riporta il totale annuo dei pagamenti di cassa e le voci
   principali, con anno e copertura (l'anno in corso può essere parziale).
   Per i Comuni il totale è nel record dell'ente; per gli altri enti è in
   `entityTotals`. Non sommare le righe mensili. Converti i campi `Cents` in
   euro.
4. **Incassi.** Solo per i Comuni: `siope_entrate_comuni` con lo stesso
   codice. Sono incassi di cassa, non accertamenti: non calcolare un saldo
   di bilancio sottraendo i pagamenti.
5. **Contesto facoltativo.** Se l'utente lo chiede: `mef_irpef_comunale`
   per l'imposta netta dichiarata, `pnrr_progetti` per i progetti sul
   territorio. Tienili in sezioni separate, senza sommarli ai pagamenti.

## Output

- Intestazione: nome ufficiale dell'ente, codice, tipo.
- Tabella: grandezza, valore, unità, anno, fonte.
- Cautele: copertura parziale, dati mancanti, limiti dichiarati dal dataset.
- Link alla pagina dell'ente su https://www.dovevannoinostrisoldi.com quando
  la risposta lo fornisce.

Non esprimere giudizi su efficienza o spreco a partire dai soli importi.
