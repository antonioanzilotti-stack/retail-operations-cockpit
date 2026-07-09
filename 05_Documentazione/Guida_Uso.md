# Guida uso - Retail Operations Cockpit

## Apertura

Aprire `04_Prototipo_Web/index.html` con Live Server da Visual Studio Code. La dashboard parte sulla panoramica generale della rete.

Al primo avvio la dashboard segue il tema chiaro o scuro del dispositivo. Il pulsante con icona luna/sole in alto consente di passare manualmente tra modalità bianca e modalità su sfondo nero; la preferenza resta memorizzata nel browser.

## Filtri

La sezione **Filtri rete** permette di selezionare:

- area;
- stato manutenzione;
- singolo impianto;
- referente ACR per nome e cognome.

Area e referente ACR aggiornano anche gli impianti disponibili. Il menu impianto mostra codice PV, nome e referente ACR. Ogni modifica ricalcola KPI, grafici e tabella. Il pulsante **Azzera** ripristina il perimetro completo.

Quando viene selezionato un singolo PV compare il controllo **Verifica prezzo all'arrivo**. **Prezzo corretto** registra direttamente l'esito OK. **Da correggere** apre una finestra in cui il motivo è obbligatorio; la conferma registra stato KO e motivazione in memoria.

Nello stesso riquadro sono mostrati i prezzi demo caricati nel cockpit per benzina, gasolio e GPL. Il pulsante **Osservaprezzi** apre il portale ufficiale del Ministero. Poiché i PV della demo sono inventati, il link apre la ricerca per zona; associando un vero `observatoryId` al PV, il collegamento porta direttamente alla pagina ministeriale dell'impianto e ai prezzi comunicati dal gestore.

## Priorità operative

La fascia di allerta riepiloga manutenzioni aperte, impianti con risultato operativo negativo e locazioni in scadenza. **Mostra criticità** limita la tabella agli impianti con almeno una di queste condizioni.

## KPI e grafici

Il KPI impianti separa il totale degli impianti attivi da quelli chiusi. Gli altri KPI mostrano i valori del perimetro filtrato. I grafici rappresentano:

1. andamento dei volumi carburante in m³ per giorno, mese o anno, anche per benzina, gasolio o GPL;
2. andamento extra per Olio, AdBlue o Promo, con quantità, fatturato, anno precedente e obiettivo;
3. impressioni della visita precedente e azioni programmate;
4. loyalty per giorno, mese o anno con periodo precedente e obiettivo.

Sul trend carburante è possibile confrontare il periodo corrente con l'anno precedente o con gli ultimi due anni. I delta rispetto al 2025 e 2024 restano visibili anche nella vista annuale.

I grafici loyalty e andamento extra mostrano sia il raffronto con l'anno precedente sia il delta rispetto all'obiettivo fissato. Il pannello visite riporta le impressioni raccolte nell'ultima scheda e le azioni programmate, con un collegamento diretto allo storico.

I KPI operativi hanno collegamenti diretti:

- **Prezzi verificati** mostra il totale e separa gli esiti OK e KO;
- **Manutenzioni aperte** mostra PV, chiamate, data, categoria, priorità e stato;
- **Locazioni in scadenza** mostra PV, tipologia, comodati d'uso, scadenza e nota;
- **Schede visita mese** apre la compilazione dopo la selezione di un PV.

Il KPI **Vendita extra** consente di scegliere Olio, AdBlue o Promo. Olio e AdBlue riportano litri e fatturato; Promo riporta numero di pezzi e fatturato. La scelta viene sincronizzata con il grafico Andamento extra.

## Pagina Vendite

La voce **Vendite** apre un'analisi commerciale autonoma. I menu a checkbox consentono di selezionare contemporaneamente più aree e più PV; il menu impianti mostra solo i PV appartenenti alle aree scelte. Gli altri filtri sono date **Da** e **A**, confronto, prodotto, modalità Self/Servito e modalità di pagamento. Le scorciatoie Giorno, Mese e YTD impostano automaticamente la data iniziale rispetto alla data finale; modificando i due calendari si può analizzare qualsiasi intervallo.

Il confronto viene proposto automaticamente sull'anno precedente e può essere esteso all'anno -2. Usa sempre periodi omogenei:

- un giorno viene confrontato con lo stesso giorno dell'anno precedente;
- un mese viene confrontato con lo stesso mese dei due anni precedenti;
- il YTD arriva alla data selezionata e viene confrontato con lo stesso intervallo degli anni precedenti;
- i delta di venduto e Sell-in sono mostrati nei KPI e nei trend;
- la tabella riporta i delta dei volumi -1 e -2 per ciascun PV.

La vista mostra:

- volumi venduti e Sell-in introdotto;
- quote Self e Servito;
- trend rispetto all'anno precedente nei primi quattro KPI;
- numero di transazioni;
- delta Sell-in/Sell-out con andamento rispetto all'anno precedente;
- incidenza dei pagamenti cashless;
- andamento giornaliero o mensile di Self e Servito, con serie storiche -1 e -2;
- composizione delle transazioni tra contanti, carte bancarie, carte carburante e pagamenti digitali;
- confronto tra venduto e Sell-in per Benzina, Gasolio e GPL;
- tabella comparativa degli impianti.

Il comando **Analizza PV** nella tabella restringe l'intera pagina all'impianto scelto. **Azzera** ripristina la vista completa della rete. Venduto, Sell-in, pagamenti e transazioni sono interamente simulati.

I PV con uno scostamento assoluto Sell-in/Sell-out superiore al 2,5% sono evidenziati nella tabella. Se viene selezionato un singolo PV compaiono anche il prezzo applicato e i prezzi di vendita simulati dei due competitor principali; il prodotto segue il filtro Benzina, Gasolio o GPL e usa Gasolio come riferimento quando sono selezionati tutti i prodotti.

La fascia rossa in alto riepiloga i PV con litri venduti in calo rispetto allo stesso periodo dell'anno precedente e i PV con scostamento Sell-in/Sell-out oltre il 2,5%. I comandi **Filtra calo volumi** e **Filtra scostamenti** applicano separatamente i due perimetri a KPI, grafici e tabella.

## Mappa e pagine operative

La voce **Mappa impianti** apre la cartografia interattiva della rete. Ogni marker rappresenta un PV; il colore distingue impianti attivi, chiusi o con criticità operative. Il filtro area modifica i marker visualizzati.

Le voci **Visite**, **Manutenzioni**, **Locazioni** e **Prezzi** aprono pagine autonome. In queste pagine è presente un solo filtro, **PV**, per lavorare direttamente sul singolo impianto senza dipendere dai filtri della panoramica.

## Tabella impianti

La colonna **Azioni** contiene quattro comandi:

- icona scheda: apre una nuova visita;
- icona chiave: apre una chiamata manutenzione;
- icona storico: mostra tutte le visite simulate;
- icona pannello: apre il dettaglio completo dell'impianto.

La chiamata manutenzione richiede categoria, priorità, oggetto e descrizione. Il salvataggio aggiorna KPI e dettaglio chiamate e simula l'invio a `manutenzione@demo.local`.

Il dettaglio comprende anagrafica demo, KPI del singolo impianto, stato prezzo, manutenzioni, locazione, Olio, AdBlue, Promo, loyalty e ultime visite.

## Nuova scheda visita

La scheda contiene data, esito, checklist commerciale, checklist sicurezza, note, azioni concordate e foto. È possibile caricare fino a quattro immagini da 3 MB, rimuoverle dall'anteprima e visualizzarle a dimensione maggiore nello storico.

**Salva demo** aggiunge la visita e le foto allo storico in memoria e aggiorna KPI, impressioni, azioni programmate e ultima visita.

Il dato viene perso ricaricando o chiudendo la pagina.

## Uso su iPad

In orientamento orizzontale la navigazione laterale viene compressa a icone. In verticale i pannelli e i KPI si dispongono su meno colonne. La tabella può essere scorsa orizzontalmente.

## Limiti

- nessun login o profilo utente;
- nessun database o salvataggio permanente;
- foto conservate solo in memoria fino al ricaricamento;
- nessun collegamento a ERP, CRM, prezzi o manutenzioni reali;
- nessun invio email reale: la casella manutenzione è simulata;
- nessun export PDF/Excel operativo;
- nessuna notifica o pianificazione automatica;
- connessione Internet necessaria per grafici, icone e cartografia.
