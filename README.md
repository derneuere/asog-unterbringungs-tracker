# ASOG-Unterbringungs-Tracker Berlin

Web-App mit einem Überblick über Hotels, Hostels, Pensionen und Wohnheime, die von den
Berliner Bezirken für die ordnungsrechtliche Unterbringung wohnungsloser Menschen nach
ASOG genutzt werden — mit Kapazitäten, Kosten, dokumentierten Problemen und Quellen.
Zielgruppe: Ausschussarbeit in der Bezirkspolitik.

Thematische Schwester-App des „Wohnungsbau-Tracker Berlin", gleicher Tech-Stack:
TanStack Start + React 19, Drizzle ORM + libsql (SQLite), Tailwind 4.

## Entwicklung (Node 22)

```bash
npm install
npx drizzle-kit push        # Schema in sqlite.db anlegen
npx tsx src/db/seed.ts      # Recherchedaten aus data/recherche.json einspielen
npm run dev                 # Dev-Server auf Port 3000
```

## Production-Build

```bash
npm run build
node .output/server/index.mjs
```

Oder per Docker (Bun-Build, siehe `Dockerfile`):

```bash
docker build -t asog-tracker .
docker run -p 3000:3000 asog-tracker
```

## Daten

- `data/recherche.json` — recherchierte Einrichtungen (`einrichtungen`), aussortierte
  Kandidaten (`aussortiert`) und Statistik-Kennzahlen (`statistik`), jeweils mit Quellen.
- Der Seed befüllt die Tabellen `facilities` und `housing_stats`. Einrichtungen ohne
  genaue Adresse/Koordinaten werden auf das Bezirkszentrum gesetzt und als
  „Standort approximiert" gekennzeichnet.

## Admin

`/admin` — CRUD für Einrichtungen und Statistik-Kennzahlen sowie DB-Export/-Import.
Passwort über `ADMIN_PASSWORD` (Umgebungsvariable) setzen.
