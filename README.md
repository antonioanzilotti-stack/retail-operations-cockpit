# Retail Operations Cockpit

Dashboard demo statica per il monitoraggio operativo e commerciale di una rete di impianti carburanti.

Il progetto utilizza esclusivamente dati inventati e non contiene informazioni aziendali o personali reali.

## Stato

Il prototipo web è completo e include:

- 28 impianti fittizi distribuiti in 5 aree e 28 province;
- 8 KPI operativi e commerciali;
- filtri coordinati per area, manutenzione, impianto e referente ACR;
- 3 grafici interattivi Chart.js e un pannello operativo dedicato alle visite;
- volumi carburante espressi in m³, filtrabili per benzina, gasolio e GPL;
- pagina Vendite dedicata con analisi rete e singolo PV;
- selezione multipla coordinata di aree e impianti nella pagina Vendite;
- confronto tra venduto e Sell-in, Self/Servito, transazioni e modalità di pagamento;
- intervallo vendite Da/A con scorciatoie Giorno/Mese/YTD e confronto automatico omogeneo -1/-2;
- trend sintetico sui KPI venduto, Sell-in, quota Self e quota Servito;
- delta Sell-in/Sell-out con trend annuale e segnalazione dei PV oltre soglia;
- prezzi applicati e confronto con due competitor demo visibili solo sul singolo PV;
- allerta cliccabile dei PV con litri venduti in calo e dei PV con scostamento Sell-in/Sell-out;
- trend volumi giorno/mese/anno con confronti storici anche nella vista annuale;
- delta volumi rispetto al 2025 e 2024 anche nella vista annuale;
- KPI e trend Vendita extra per Olio, AdBlue e Promo, con quantità, fatturato, anno precedente e obiettivo;
- loyalty confrontata con periodo precedente e obiettivo;
- impressioni dell'ultima visita e azioni programmate per i PV filtrati;
- mappa interattiva degli impianti con filtro area;
- pagine operative autonome per visite, manutenzioni, locazioni e prezzi, filtrate solo per PV;
- verifica prezzo contestuale sul singolo PV, con motivazione obbligatoria per gli esiti KO;
- prezzi carburante del PV e collegamento al portale ufficiale Osservaprezzi;
- riepilogo prezzi verificati con separazione OK/KO;
- dettaglio cliccabile di chiamate manutentive e scadenze locazione;
- contratti di locazione e comodato d'uso;
- apertura chiamata manutentiva dalla tabella con email demo alla casella manutenzione;
- schede visita con impressioni, azioni e allegati fotografici visualizzabili;
- tabella impianti con accesso a dettaglio, visite e storico;
- scheda visita demo con salvataggio temporaneo in memoria;
- layout responsive per PC, iPad e smartphone, con navigazione inferiore su telefono;
- PWA installabile su smartphone con manifest, service worker e icone dedicate.
- identità visiva ispirata al sito Tamoil, logo ufficiale nella sidebar e temi bianco/nero persistenti.

## Struttura

```text
Progetto_Dashboard_Lavoro/
├── 01_Requisiti/       Requisiti e definizione KPI
├── 02_Dataset_Demo/    Dataset dimostrativi
├── 03_PowerBI/         Area predisposta per il futuro report Power BI
├── 04_Prototipo_Web/   Dashboard HTML, CSS e JavaScript
├── 05_Documentazione/  Guide, setup, prompt e roadmap
├── 06_Immagini/        Screenshot e asset di progetto
├── 07_Export/          Esportazioni e materiali di consegna
└── README.md
```

## Avvio rapido

1. Aprire `Progetto_Dashboard_Lavoro` in Visual Studio Code.
2. Aprire `04_Prototipo_Web/index.html`.
3. Fare clic destro nel file e scegliere **Open with Live Server**.

È possibile anche aprire direttamente `index.html` in Chrome. Per caricare Chart.js e le icone è necessaria una connessione Internet.

## Stack

- HTML5
- CSS3
- JavaScript vanilla
- Chart.js via CDN
- Lucide Icons via CDN
- Leaflet e OpenStreetMap per la mappa

Non sono presenti backend, database, autenticazione o servizi esterni.

## Documentazione

- `04_Prototipo_Web/README.md`: dettagli tecnici e avvio del prototipo.
- `05_Documentazione/Guida_Uso.md`: guida alle funzioni della dashboard.
- `05_Documentazione/Roadmap.md`: stato e sviluppi futuri.

## Limiti demo

I dati vengono caricati dal file JavaScript locale. Le visite, le chiamate e le verifiche aggiunte restano in memoria fino al ricaricamento della pagina. Il prototipo non gestisce persistenza, utenti, autorizzazioni, notifiche, integrazioni gestionali o aggiornamenti in tempo reale. La cartografia e le librerie CDN richiedono una connessione Internet.
