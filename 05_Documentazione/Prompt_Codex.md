# Prompt per Codex - Progetto Dashboard Lavoro

Agisci come senior front-end developer e data dashboard designer.

Devi costruire un prototipo web statico, professionale e responsive, utilizzabile su PC e iPad, per una dashboard demo chiamata:

Retail Operations Cockpit

## Contesto
La dashboard serve come demo interna. Non deve usare dati reali aziendali. Tutti i dati devono essere simulati, realistici ma fittizi.

## Obiettivo
Realizzare una dashboard interattiva con:
- overview KPI
- lista impianti
- alert prezzo OK/KO
- locazioni attive/passive
- manutenzioni aperte
- vendita carburante
- vendita olio/prodotti
- attivazioni loyalty
- link demo per scheda visita
- storico schede visita
- dettaglio singolo impianto

## Struttura progetto esistente
Usa questa struttura:

Progetto_Dashboard_Lavoro/
├── 01_Requisiti/
├── 02_Dataset_Demo/
├── 03_PowerBI/
├── 04_Prototipo_Web/
├── 05_Documentazione/
├── 06_Immagini/
├── 07_Export/
└── README.md

Lavora principalmente dentro:
04_Prototipo_Web/

## Stack tecnico richiesto
Usa:
- HTML5
- CSS3
- JavaScript vanilla
- Chart.js via CDN
- nessun backend
- nessun database
- nessuna libreria complessa
- nessun dato reale

## File da creare o migliorare
Dentro 04_Prototipo_Web crea:

- index.html
- styles.css
- app.js
- data-demo.js
- README.md

## Requisiti UI
Stile:
- professionale
- moderno
- simile a cockpit direzionale
- leggibile su iPad
- colori sobri
- card KPI
- tabelle ordinate
- alert visivi chiari
- sidebar o top navigation
- layout responsive

## Funzionalità richieste

### 1. KPI iniziali
Mostra card per:
- Vendite mese
- Impianti attivi
- Prezzi KO
- Manutenzioni aperte
- Locazioni in scadenza
- Attivazioni loyalty
- Vendita olio
- Schede visita mese

### 2. Filtri
Crea filtri interattivi:
- area
- provincia
- stato prezzo
- stato manutenzione
- impianto

I filtri devono aggiornare KPI, tabella e grafici.

### 3. Grafici
Usa Chart.js per:
- andamento vendite carburante
- confronto vendite oil / non-oil
- manutenzioni per stato
- loyalty attivazioni per area

### 4. Tabella impianti
Colonne:
- Codice
- Nome impianto
- Area
- Provincia
- Vendite mese
- Prezzo
- Manutenzione
- Locazione
- Loyalty
- Ultima visita
- Azione

La colonna azione deve avere:
- bottone "Apri scheda"
- bottone "Storico"

### 5. Dettaglio impianto
Quando clicco su un impianto, mostra un pannello laterale o una sezione dettaglio con:
- dati anagrafici
- KPI singolo impianto
- prezzo OK/KO
- manutenzioni aperte
- locazioni
- vendita olio
- loyalty
- ultima scheda visita
- storico visite

### 6. Scheda visita demo
Il bottone "Apri scheda" deve aprire una modale demo con:
- impianto selezionato
- data visita
- checklist commerciale
- checklist sicurezza
- note
- esito
- bottone salva demo

Il salvataggio può essere solo simulato in memoria, senza backend.

### 7. Storico visite
Il bottone "Storico" deve mostrare visite simulate:
- data
- utente demo
- esito
- note sintetiche
- azioni concordate

## Dataset demo
Crea dati fittizi in data-demo.js:
- almeno 20 impianti
- almeno 4 aree
- almeno 8 province
- mix prezzo OK/KO
- mix manutenzioni
- mix locazioni attive/passive
- trend mensile vendite
- storico visite

## Qualità richiesta
- codice chiaro
- commenti essenziali
- funzioni leggibili
- nessun dato hardcoded dentro HTML quando può stare in data-demo.js
- dashboard funzionante aprendo index.html
- nessun errore console
- mobile/tablet friendly
- README con istruzioni apertura

## Output atteso
Alla fine:
1. crea o aggiorna tutti i file
2. verifica che index.html funzioni
3. spiega cosa è stato creato
4. indica eventuali prossimi miglioramenti
