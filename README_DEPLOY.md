# Deploy GitHub + Cloudflare Pages

Questa dashboard e' statica: non usa React, backend, database o dipendenze npm.

## 1. Controllo locale

Prima di pubblicare, dalla cartella `Progetto_Dashboard_Lavoro` eseguire:

```powershell
.\prepara-deploy.ps1
```

Lo script controlla i file essenziali dentro `04_Prototipo_Web`.

## 2. Creare repository GitHub

1. Aprire GitHub.
2. Creare un nuovo repository, per esempio `retail-operations-cockpit`.
3. Caricare il contenuto di `Progetto_Dashboard_Lavoro` come root del repository, quindi `04_Prototipo_Web` deve vedersi direttamente nella home del repository.

In alternativa si puo' caricare solo il contenuto della cartella `04_Prototipo_Web`, ma la configurazione consigliata e' caricare il contenuto di `Progetto_Dashboard_Lavoro` e impostare Cloudflare con output directory `04_Prototipo_Web`.

## 3. Collegare Cloudflare Pages

1. Aprire Cloudflare Dashboard.
2. Andare in **Workers & Pages**.
3. Selezionare **Create**.
4. Scegliere **Pages**.
5. Selezionare **Connect to Git**.
6. Collegare il repository GitHub creato.

## 4. Impostazioni Cloudflare Pages

Usare queste impostazioni:

```text
Framework preset: None
Build command: lasciare vuoto
Build output directory: 04_Prototipo_Web
Root directory: lasciare vuoto
```

Se invece nel repository GitHub viene caricato solo il contenuto di `04_Prototipo_Web`, allora usare:

```text
Framework preset: None
Build command: lasciare vuoto
Build output directory: /
Root directory: lasciare vuoto
```

## 5. Deploy

1. Salvare la configurazione.
2. Avviare il deploy.
3. Attendere il completamento.
4. Cloudflare fornira' un link pubblico HTTPS, per esempio:

```text
https://retail-operations-cockpit.pages.dev
```

## 6. Installazione su smartphone

Dal link HTTPS Cloudflare:

- Android/Chrome: aprire il link e scegliere **Installa app** quando disponibile.
- iPhone/Safari: aprire il link, toccare **Condividi**, poi **Aggiungi alla schermata Home**.

## Note

- I dati sono demo e inventati.
- Le visite, le foto e le verifiche salvate restano in memoria del browser.
- L'invio email manutenzione e' simulato.
- Chart.js, Lucide, Leaflet e OpenStreetMap vengono caricati da CDN.
