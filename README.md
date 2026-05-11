# 🏆 CLI Challenge: Estonian Business Registry Importer

Command-line tool that downloads Estonian business registry open data and imports it into a local SQLite database.

## Requirements

- Node.js 20+
- npm

## Setup

```bash
npm install
```

## Commands

Import all data:

```bash
node importer.js import
```

Show total records in DB:

```bash
node importer.js stats
```

Search by partial name:

```bash
node importer.js search --name "Tallinn"
```

Show only active companies:

```bash
node importer.js search --status "Registrisse kantud"
```

Get one company by registry code:

```bash
node importer.js get --code 12345678
```

Use a custom database path:

```bash
node importer.js --db ./data/registry.db import
```

## Important Files

- `importer.js` - executable entrypoint that starts the app.
- `src/main.js` - main flow and command routing.
- `src/cli/args.js` - parses CLI flags/options.
- `src/db/index.js` - opens SQLite and creates schema.
- `src/importer/download.js` - downloads ZIP with retry + progress.
- `src/importer/import-csv.js` - reads CSV from ZIP and bulk upserts rows.
- `src/commands.js` - handlers for `stats`, `search`, and `get`.
- `src/utils/transform.js` - normalizes values and converts dates.
- `src/utils/output.js` - CLI printing helpers.
- `src/constants.js` - shared constants (source dataset URL).

## Measure Import Time

```bash
time node importer.js import
```

