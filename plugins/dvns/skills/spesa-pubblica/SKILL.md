---
name: spesa-pubblica
description: Rispondere a domande su spesa, entrate, bilanci, tasse, pensioni, appalti, PNRR e indicatori sociali italiani con i dati del server MCP di DoveVannoINostriSoldi. Usala quando l'utente chiede quanto spende o incassa un ente pubblico (Comune, Regione, Provincia, ASL, Stato), confronti tra territori, dati SIOPE, OpenBDAP, ISTAT, INPS, MEF, ANAC, Consip, OpenCoesione o Eurostat sull'Italia.
---

# Dati pubblici con DoveVannoINostriSoldi

Il server MCP `dvns` (incluso in questo plugin) espone soltanto dati pubblici,
in sola lettura e senza autenticazione. Ogni risposta porta con sé fonte,
periodo, unità e cautele: il tuo compito è non perderle per strada.

## Procedura

1. **Scopri prima, interroga poi.** Chiama `list_datasets` una volta per
   sessione e scegli il dataset leggendo filtri ammessi, copertura e caveat.
   Il catalogo è la fonte di verità: non indovinare identificativi o filtri.
2. **Usa solo i filtri dichiarati.** `query_dataset` rifiuta filtri non
   dichiarati invece di ignorarli. `limit` e `offset` valgono solo per i
   dataset che li dichiarano (massimo 100 record per pagina). Se una
   risposta è troppo grande, restringi con anno, territorio o `limit`.
3. **Cita sempre** fonte, anno o periodo, unità (euro, euro pro capite,
   migliaia, percentuale) e data di aggiornamento presenti nella risposta.
4. **Riporta le cautele** che il dataset restituisce, in una frase chiara.
5. Se il dato non c'è, dillo. Non ricostruirlo da fonti diverse e non
   colmarlo con stime tue.

## Dove cercare

Punti di partenza tipici (verifica sempre filtri e copertura nel catalogo):

| Domanda | Dataset |
| --- | --- |
| Pagamenti di cassa di un Comune | `siope_comuni` (con `query` nome o `code` IPA/codice fiscale) |
| Incassi di cassa di un Comune | `siope_entrate_comuni` |
| Pagamenti di Regioni, Province, Città metropolitane, ASL | `siope_regioni`, `siope_province`, `siope_citta_metropolitane`, `siope_asl` |
| Bilancio dello Stato per missione | `openbdap_spesa_stato` |
| Imposta netta IRPEF per territorio | `mef_irpef_comunale` |
| Entrate e spese territorializzate della PA | `cpt_finanza_regionale` |
| Appalti e aggiudicatari | `anac_operatori`, `anac_cig_snapshot`, `consip_ordini` |
| Progetti PNRR e coesione | `pnrr_progetti`, `pnrr_asili`, `opencoesione_progetti` |
| Pensioni | `inps_pensioni_vigenti`, `istat_pensionati_persone` |
| Povertà e benessere | `istat_poverta_regioni`, `istat_bes_economico` |
| Sanità | `openbdap_ssn_conto_economico`, `salute_posti_letto` |
| Confronti europei | `eurostat_cofog`, `eurostat_conti_pa` |

Per i bus di Roma in tempo reale c'è `mobilita_roma_bus_live`: è un dato
live, non storico.

## Regole interpretative

- **Zero, mancante e oscurato sono diversi.** Un valore assente o nullo non è
  una spesa zero; una cella soppressa per segreto statistico resta tale.
- **Non mescolare nature contabili.** Stanziamento, impegno, pagamento di
  cassa, costo di competenza e finanziamento sono grandezze diverse: un
  finanziamento PNRR non è un pagamento, un'aggiudicazione ANAC non è un
  incasso.
- **Non sommare perimetri diversi** (per esempio SIOPE con CPT, oppure
  l'imposta netta IRPEF dichiarata con il gettito totale). Il saldo CPT è un
  saldo contabile territorializzato, non un "residuo fiscale".
- **Il totale non è la somma delle parti** quando la fonte lo dice (per
  esempio sesso `T` rispetto a `F` più `M`).
- **Niente giudizi non supportati.** Un importo alto o uno scostamento non
  dimostrano spreco, frode o scarsa qualità del servizio.
- **Le classifiche parziali restano parziali.** Se il dataset restituisce i
  primi 100 enti, non calcolare medie o quantili nazionali da quella lista.
- **Unità degli importi.** I campi con suffisso `Cents` sono in centesimi di
  euro: dividi per 100 prima di presentarli. Gli altri importi dichiarano
  l'unità nella risposta.
- **Totale dell'ente.** Per Regioni, Province, Città metropolitane e ASL usa
  `entityTotals` come cifra di "quanto spende", non la somma delle righe
  mensili restituite (che sono una pagina, con cursore). Un `amountCents`
  nullo significa nessun movimento, non zero.
- **Fonti live** possono essere temporaneamente indisponibili: segnala
  l'errore e non sostituirlo con un valore a memoria.

## Formato della risposta

Prima la risposta in una o due frasi con cifra, unità e periodo. Poi, se
utile, una tabella breve. Chiudi con una riga "Fonte" (ente, dataset,
periodo, aggiornamento) e con le cautele rilevanti. Per approfondire, rimanda
a https://www.dovevannoinostrisoldi.com.
