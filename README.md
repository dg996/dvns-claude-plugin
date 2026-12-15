# dvns-claude-plugin

Plugin Claude Code per interrogare i dati pubblici di
[DoveVannoINostriSoldi](https://www.dovevannoinostrisoldi.com) (SIOPE, OpenBDAP,
ISTAT, INPS, MEF, ANAC, PNRR e altre fonti ufficiali) mantenendo fonte, periodo,
unità e cautele.

## Installazione

Il repository è privato: serve accesso al repo e credenziali GitHub configurate
sul computer (per esempio `gh auth login`). Da Claude Code 2.1.275 in poi:

```text
/plugin install dvns --marketplace dg996/dvns-claude-plugin
```

Con versioni precedenti:

```text
/plugin marketplace add dg996/dvns-claude-plugin
/plugin install dvns@dvns
```

Verifica con `/mcp`: il server `plugin:dvns:dvns` deve risultare connesso.

## Contenuto

- `plugins/dvns/.mcp.json`: server MCP sull'endpoint canonico
  `https://www.dovevannoinostrisoldi.com/api/mcp`. Il plugin non contiene dati
  né una copia del server.
- `skills/spesa-pubblica`: si attiva sulle domande di spesa pubblica; prima
  `list_datasets`, poi `query_dataset`, con le regole interpretative del progetto
  (zero, mancante e oscurato distinti; niente somme tra perimetri diversi;
  importi `Cents` in centesimi; nessun giudizio di spreco dai soli importi).
- `skills/profilo-ente`: scheda di un ente, per esempio
  `/dvns:profilo-ente Comune di Bari`.
- Gli starter prompt arrivano dal server come prompt MCP e non sono duplicati qui.

## Aggiornare il plugin

1. Modifica i file in `plugins/dvns/`.
2. Incrementa `version` sia in `plugins/dvns/.claude-plugin/plugin.json` sia in
   `.claude-plugin/marketplace.json`: i client aggiornano solo quando cambia.
3. Esegui i controlli dalla radice del repository. Lo script sta nel ramo
   `strumenti` e non in `main`, perché la convalida dei plugin rifiuta gli
   script nei repository di organizzazioni non verificate:

   ```bash
   git fetch origin strumenti && git show origin/strumenti:scripts/check.mjs > /tmp/dvns-check.mjs && node /tmp/dvns-check.mjs --live
   ```

   ```bash
   claude plugin validate .
   ```

   `--live` interroga `tools/list` in produzione e segnala tool o dataset citati
   nelle skill che il server non espone più. Senza `--live` i controlli sono offline.
4. Chi ha già il plugin aggiorna con `/plugin marketplace update dvns`.

Se nel repository principale cambia il catalogo (dataset rinominati o rimossi),
riesegui il controllo con `--live`.
