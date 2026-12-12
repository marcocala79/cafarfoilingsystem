# CAFAR Foiling System

Sito di CAFAR Foiling System, in italiano e in inglese: presentazione del
sistema, simulatore, richiesta di preventivo e una pagina di amministrazione.
Online su https://www.cafarfoilingsystem.com

## Com'è fatto

React con TypeScript, costruito con Vite. L'interfaccia usa Tailwind CSS e i
componenti shadcn/ui, basati su Radix. I contenuti gestibili e i dati dei
moduli stanno su Supabase.

## Lavorare in locale

```bash
npm install
npm run dev
```

Il server di sviluppo risponde all'indirizzo che Vite stampa all'avvio.

## Compilare

```bash
npm run build
```

Il comando esegue `vite-react-ssg build`, che non si limita a impacchettare
l'applicazione: **prerendera ogni pagina in HTML statico** dentro `dist`, una
per percorso (`/`, `/it`, `/simulator`, `/quote`, `/admin`). Serve perché i
motori di ricerca e le anteprime dei social ricevano la pagina già scritta,
invece di un contenitore vuoto da riempire con JavaScript.

Due varianti, per i casi particolari:

- `npm run build:spa` compila senza prerenderizzare, utile solo per prove
- `npm run build:dev` prerendera in modalità sviluppo

Il controllo del codice si lancia con `npm run lint`.

## Pubblicazione

Il sito sta su **Netlify**. La configurazione è in `netlify.toml`: comando
`npm run build`, cartella pubblicata `dist`, Node 20. Le riscritture degli
indirizzi stanno in `public/_redirects`, le intestazioni HTTP in
`public/_headers`.

Il collegamento fra il repository e Netlify si configura nel pannello Netlify
e non lascia traccia nei file del progetto: per sapere se una pubblicazione
parte da sola a ogni deposito su `main`, si guarda lì, in Site configuration,
Build & deploy, Continuous deployment.
