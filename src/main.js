const path = require("node:path");
const fsp = require("node:fs/promises");
const { DATASET_URL } = require("./constants");
const { parseArgs } = require("./cli/args");
const { openDb } = require("./db");
const { downloadZipWithRetry } = require("./importer/download");
const { importFromZip } = require("./importer/import-csv");
const { runStats, runSearch, runGet } = require("./commands");
const { printUsage } = require("./utils/output");

async function run(argv = process.argv.slice(2)) {
  const parsed = parseArgs(argv);
  if (!parsed.command || parsed.command === "help" || parsed.command === "--help" || parsed.command === "-h") {
    printUsage();
    return;
  }

  const db = openDb(path.resolve(parsed.dbPath));
  const closeDb = () => db.close();

  process.on("SIGINT", () => {
    console.error("\nInterrupted by user (Ctrl+C).");
    closeDb();
    process.exit(130);
  });

  try {
    if (parsed.command === "import") {
      const zipPath = await downloadZipWithRetry(DATASET_URL);
      try {
        const stats = await importFromZip(db, zipPath);
        console.log("\nImport complete");
        console.log(`- Records imported: ${stats.imported}`);
        console.log(`- Malformed/skipped: ${stats.malformed}`);
        console.log(`- Time elapsed: ${stats.elapsed.toFixed(2)}s`);
        console.log(`- Throughput: ${stats.throughput.toLocaleString()} rows/s`);
      } finally {
        await fsp.unlink(zipPath).catch(() => {});
      }
      return;
    }

    if (parsed.command === "stats") {
      runStats(db);
      return;
    }

    if (parsed.command === "search") {
      runSearch(db, parsed.options);
      return;
    }

    if (parsed.command === "get") {
      runGet(db, parsed.options);
      return;
    }

    throw new Error(`Unknown command: ${parsed.command}`);
  } finally {
    closeDb();
  }
}

module.exports = {
  run
};

