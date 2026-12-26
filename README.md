# Grandi Firme di Fucà

Sito ufficiale (www.grandifirmedifuca.it). Costruito con **Hugo**; i contenuti si modificano dal pannello
**/admin/** (Sveltia CMS). Ospitato su GitHub Pages.
Realizzato da **EMC Digital Solutions** · https://www.emcdigitalsolutions.it/

## Dove sta cosa

| Cartella | Contenuto | Dal pannello |
|---|---|---|
| `content/promozioni` | la promozione che apre il sito, con inizio e fine | sì |
| `content/vetrine` | gruppi di prodotti con foto e prezzi | sì |
| `content/notizie` | notizie della home (le 6 più recenti) | sì |
| `data/` | orari, riquadro stagionale, recensioni, domande, marchi, testi e foto della home | sì |
| `images/caricate` | foto caricate dal pannello | sì |
| `layouts/`, `css/`, `js/` | grafica e pagine fisse (gift card, carta fedeltà, pagine legali) | no |
| `static/admin/config.yml` | sezioni e campi del pannello | no |
| `strumenti/` | controlli prima della pubblicazione e prova del pannello | no |

**Regola**: ogni campo dei file di `content/` e `data/` va dichiarato in `config.yml` (anche nascosto),
altrimenti il pannello lo cancella al primo salvataggio.

Percentuali di sconto, dati per Google, sitemap, `llms.txt` e orari in tutte le pagine si compongono da soli.
Online vanno solo le foto usate, già ridotte. Indirizzi, telefoni e pagine legali si cambiano in `layouts/`.

## Pubblicazione

`.github/workflows/pubblica.yml`: a ogni modifica su `main` e ogni notte costruisce, controlla e pubblica.
Se un controllo fallisce resta online la versione precedente. In GitHub → Settings → Pages la sorgente
dev'essere **GitHub Actions**. GitHub sospende la pubblicazione notturna dopo 60 giorni senza modifiche: si
riattiva dalla scheda Actions (i contenuti scaduti si nascondono comunque nel browser; quelli programmati
per una data futura, invece, aspettano la pubblicazione successiva).

Sul PC: `npm install`, poi `npm run sito` (anteprima) o `npm run prova` (costruzione e controlli).
Prima di modificare: `git pull`, perché dal negozio si salva direttamente su `main`.

## Accesso al pannello

Con un codice (token) creato dall'account GitHub `emcdigitalsolutions`, proprietario del repository:
Settings → Developer settings → Fine-grained tokens → Generate. Solo il repository
`grandi-firme-di-fuca`, permesso **Contents: Read and write**, scadenza un anno.
Nel pannello: «Accedi con Token di Accesso». Il codice resta nel browser di quel dispositivo: non va mai
scritto nei file del sito, in email o in chat.

## Aggiornare Sveltia CMS

In `static/admin/index.html` cambiare versione e impronta:
`curl -sL https://unpkg.com/@sveltia/cms@X.Y.Z/dist/sveltia-cms.js | openssl dgst -sha384 -binary | openssl base64 -A`,
poi provare il pannello prima di pubblicare.

## Attenzione

Il repository è **pubblico**: niente documenti riservati, e una foto resta nella cronologia anche dopo essere
stata tolta. Per le foto di minori riconoscibili serve prima il consenso scritto dei genitori.
