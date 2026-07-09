# Requisiti Dashboard Demo - Retail Operations Cockpit

## Obiettivo

Creare una dashboard dimostrativa per PC e iPad basata su dati simulati, utile per mostrare un cockpit operativo e commerciale per una rete impianti.

## Vincolo fondamentale

Non usare dati reali aziendali, clienti, contratti, anagrafiche, volumi, prezzi o informazioni riservate.

## Moduli principali

### 1. Overview rete

- numero impianti totali e attivi;
- impianti con alert;
- volumi carburante mese in m³;
- andamento volumi carburante;
- andamento non-oil.

### 2. Vendite

- volumi carburante;
- dettaglio rete e singolo impianto;
- confronto Self service e Servito;
- modalità di pagamento: contanti, carte bancarie, carte carburante e pagamenti digitali;
- venduto, Sell-in introdotto, transazioni e delta Sell-in/Sell-out;
- segnalazione dei PV con scostamento Sell-in/Sell-out oltre soglia;
- prezzo applicato e prezzi dei due competitor principali visibili solo sul singolo PV;
- vendita extra con selezione Olio, AdBlue e Promo;
- quantità e fatturato: litri per Olio/AdBlue, numero pezzi per Promo;
- attivazioni loyalty;
- trend giorno, mese e anno;
- filtro prodotto per benzina, gasolio e GPL;
- confronto con uno o due anni precedenti.
- delta rispetto agli anni precedenti anche nella vista annuale;
- pagina Vendite con filtri multipli coordinati per aree e PV, intervallo Da/A, prodotto, servizio e pagamento;
- confronto automatico omogeneo dell'intervallo selezionato con anno -1 e -2;
- scorciatoie Giorno, Mese e YTD e trend nei primi quattro KPI;
- allerta cliccabile per filtrare i PV con litri venduti in calo e gli scostamenti Sell-in/Sell-out;
- andamento extra selezionabile per categoria, fatturato o quantità, con anno precedente e obiettivo dedicato;
- loyalty confrontata con periodo precedente e obiettivo fissato.

### 3. Prezzo

- stato prezzo OK/KO;
- totale prezzi verificati con conteggio separato OK e KO;
- lista impianti KO;
- verifica OK/KO contestuale sul PV selezionato;
- motivazione obbligatoria quando il prezzo è da correggere;
- prezzi caricati nel sistema e collegamento al dettaglio Osservaprezzi tramite ID MIMIT;
- priorità intervento;
- evidenza impianti fuori soglia.

### 4. Locazioni

- locazioni attive e passive;
- contratti di comodato d'uso;
- scadenze prossime;
- importo canone simulato;
- stato contratto;
- accesso dal KPI all'elenco PV e scadenze.

### 5. Manutenzione

- chiamate aperte e critiche;
- data apertura;
- categoria e priorità;
- stato intervento;
- accesso dal KPI all'elenco PV e chiamate.
- apertura chiamata dal singolo PV;
- simulazione email verso la casella manutenzione.

### 6. Schede visita

- collegamento dal KPI per aprire una nuova scheda;
- storico visite per impianto;
- ultima visita effettuata;
- esito, note e azioni concordate.
- caricamento e visualizzazione di foto allegate;
- impressioni dell'ultima visita e azioni programmate nel perimetro selezionato.

### 7. Anagrafica impianto

- codice impianto demo;
- area e provincia;
- referente ACR;
- gestore demo;
- stato operativo;
- servizi presenti.

## Filtri obbligatori

- area;
- impianto;
- referente ACR per nome e cognome;
- stato manutenzione.

## Layout

- prima schermata: cockpit operativo;
- mappa interattiva degli impianti con filtro area;
- pagine operative autonome con il solo filtro PV;
- dettaglio impianto in modale;
- manutenzioni e locazioni accessibili dai KPI;
- storico e nuova scheda visita accessibili dalla tabella e dai KPI.

## Priorità versione 1

1. Prototipo web responsive.
2. Dataset demo coerente.
3. KPI sintetici e azionabili.
4. Tabella impianti con alert.
5. Dettaglio singolo impianto.
6. Flussi prezzo, manutenzione, locazione e visita comprensibili.
