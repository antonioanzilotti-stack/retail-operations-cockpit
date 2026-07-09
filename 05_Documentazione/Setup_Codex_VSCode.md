# Setup consigliato per massimizzare Codex

## Quando passare a Codex
Passa a Codex dopo aver completato questi elementi qui in ChatGPT:

1. struttura progetto
2. elenco funzionalità
3. KPI principali
4. logica dati demo
5. prompt tecnico
6. vincoli privacy

Questa fase è ora pronta. Da Codex in poi il lavoro diventa sviluppo operativo: file HTML, CSS, JavaScript, test e rifinitura UI.

## Strumenti da installare su PC

### Obbligatori
1. Visual Studio Code
2. Google Chrome
3. Git
4. Node.js LTS

### Estensioni VS Code consigliate
- Live Server
- Prettier - Code formatter
- ESLint
- GitLens
- Excel Viewer
- Markdown Preview Enhanced

### Utili ma non obbligatorie
- Power BI Desktop
- Figma
- GitHub Desktop

## Skill operative da usare con Codex
Codex deve lavorare come:
- front-end developer
- dashboard designer
- data visualization developer
- UX designer per tablet/iPad
- code reviewer
- privacy-by-design reviewer

## Stack consigliato versione 1
Per partire:
- HTML
- CSS
- JavaScript vanilla
- Chart.js
- file dati demo separato

Non partire subito con React, database o backend. Aumentano complessità senza valore nella demo iniziale.

## Stack consigliato versione 2
Solo dopo prototipo funzionante:
- React
- Vite
- Tailwind
- TanStack Table
- Recharts
- file JSON demo

## Comandi base dopo installazione Node.js
Dentro la cartella progetto puoi usare:

```bash
node -v
npm -v
```

Per la versione statica non serve installare pacchetti. Basta aprire:

04_Prototipo_Web/index.html

oppure usare Live Server da VS Code.

## Regola privacy
Mai caricare su Codex:
- dati SAP reali
- export BI reali
- nomi gestori reali
- contratti reali
- prezzi reali
- volumi reali
- codici impianto reali
- documenti aziendali riservati

Usare solo file demo.
