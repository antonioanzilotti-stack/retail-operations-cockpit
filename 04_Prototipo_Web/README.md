# Prototipo Web

Prototipo front-end di **Retail Operations Cockpit**, realizzato senza framework, backend o database.

## File

- `index.html`: struttura della dashboard, modali e caricamento CDN.
- `styles.css`: design system, layout desktop/iPad e componenti responsive.
- `data-demo.js`: 28 impianti, volumi, chiamate, locazioni e storico visite simulati.
- `app.js`: filtri, KPI, grafici, tabella, dettaglio e salvataggio demo.
- `manifest.webmanifest` e `service-worker.js`: configurazione PWA installabile su smartphone.

## Avvio con Live Server

1. Aprire la cartella principale in Visual Studio Code.
2. Nell'Explorer aprire `04_Prototipo_Web/index.html`.
3. Fare clic destro e scegliere **Open with Live Server**.
4. Live Server aprirà la dashboard nel browser e aggiornerà la pagina quando i file cambiano.

In alternativa, aprire `index.html` direttamente in Chrome. Chart.js, Lucide Icons, Leaflet e le mappe OpenStreetMap richiedono connettività Internet.

## Uso su telefono

La dashboard include un layout specifico per smartphone: la navigazione diventa una barra app in basso e le sezioni principali vengono impilate in schede verticali.

Per mostrarla sul cellulare mentre gira sul PC, avviare Live Server o un server locale esposto sulla rete Wi-Fi e aprire dal telefono l'indirizzo IP del PC. L'indirizzo `127.0.0.1` funziona solo sul computer, non dal telefono.

Per installarla come app sulla schermata Home:

- Android/Chrome: aprire la dashboard da un indirizzo HTTPS e usare **Installa app** o il pulsante telefono quando disponibile.
- iPhone/Safari: aprire la dashboard da Safari, usare **Condividi** e poi **Aggiungi alla schermata Home**.

Per una demo stabile fuori dal PC conviene pubblicare la cartella `04_Prototipo_Web` su hosting statico HTTPS, per esempio GitHub Pages, Netlify o Vercel.

## Funzioni

- filtri coordinati per area, manutenzione, impianto e referente ACR;
- filtro per referente ACR e PV con nominativo completo;
- verifica prezzo OK/KO sul PV selezionato, con motivo obbligatorio per gli esiti da correggere;
- prezzi demo del PV e collegamento alla ricerca ufficiale Osservaprezzi Carburanti;
- riepilogo prezzi verificati con conteggi OK e KO;
- KPI calcolati sul perimetro selezionato e accessi diretti alle operazioni;
- trend volumi in m³ per giorno, mese o anno, filtrabile per benzina, gasolio e GPL;
- pagina Vendite con selezione multipla di aree e PV, intervallo Da/A, prodotto, servizio e pagamento;
- intervallo libero da calendario e scorciatoie Giorno/Mese/YTD, con confronto automatico sullo stesso periodo -1/-2;
- allerta cliccabile dei PV in calo volumi e dei PV con forte scostamento Sell-in/Sell-out;
- KPI di venduto, Sell-in, Self/Servito, transazioni e delta Sell-in/Sell-out;
- trend -1 integrato nei primi quattro KPI;
- trend annuale del delta, evidenza dei PV oltre soglia e prezzi competitor demo sul singolo PV;
- grafici dedicati a trend Self/Servito, transazioni per pagamento e confronto venduto/Sell-in per prodotto;
- tabella di confronto tra impianti con delta volumi -1/-2 e accesso rapido al singolo PV;
- delta volumi sul periodo precedente anche nella vista annuale;
- KPI e trend Vendita extra per Olio, AdBlue e Promo: litri ed euro per Olio/AdBlue, numero ed euro per Promo;
- obiettivo dedicato e confronto con l'anno precedente per ogni categoria extra;
- impressioni della visita precedente e azioni programmate, con accesso allo storico;
- loyalty per giorno/mese/anno con confronto storico e obiettivo;
- KPI impianti con conteggio separato di attivi e chiusi;
- mappa Leaflet con marker degli impianti e filtro per area;
- pagine operative autonome per visite, manutenzioni, locazioni e prezzi con il solo filtro PV;
- priorità operative su manutenzioni, impianti in perdita e locazioni;
- dettaglio PV e chiamate manutentive;
- dettaglio PV, scadenze, locazioni e comodati d'uso;
- apertura chiamata manutenzione con registrazione in memoria;
- tabella completa con quattro azioni per impianto;
- dettaglio anagrafico e commerciale;
- storico visite simulato;
- nuova scheda visita salvata in memoria;
- caricamento fino a quattro foto con anteprima e visualizzazione nello storico.
- logo Tamoil locale in alto a sinistra e selettore persistente tra modalità bianca e sfondo nero.

## Dati e persistenza

Tutti i dati sono inventati. Le modifiche effettuate nella scheda visita non vengono scritte su file: un aggiornamento della pagina ripristina il dataset iniziale.

Le foto vengono conservate come anteprime nel browser e vengono perse insieme alla visita quando la pagina viene ricaricata.

Il file `../06_Immagini/tamoil-logo.png` è il logo utilizzato dallo [store locator ufficiale Tamoil](https://storelocator.tamoil.it/it) ed è mantenuto localmente per evitare dipendenze di caricamento esterne. Al primo accesso il tema segue l'impostazione del dispositivo; le scelte successive vengono conservate nel browser.

Anche le chiamate manutentive e l'invio a `manutenzione@demo.local` sono simulati in memoria. L'invio email reale richiede un backend o un servizio di posta configurato.

## Compatibilità

Il prototipo è ottimizzato per versioni recenti di Chrome, Edge e Safari. Il layout è verificato per desktop e iPad; su schermi piccoli la sidebar diventa una barra superiore.
