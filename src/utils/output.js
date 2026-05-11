function printUsage() {
  console.log(`Usage: importer [--db PATH] <command> [options]

Commands:
  import                       Download and import registry data
  stats                        Show number of records in database
  search [--name TEXT] [--status TEXT] [--limit N]
  get --code CODE

Options:
  --db PATH                    SQLite DB path (default: ./registry.db)
`);
}

function printRecord(row) {
  console.log(`[${row.ariregistri_kood}] ${row.nimi ?? "(no name)"}`);
  console.log(`  Status: ${row.ettevotja_staatus_tekstina ?? "-"}`);
  console.log(`  Registered: ${row.ettevotja_esmakande_kpv ?? "-"}`);
  console.log(`  Address: ${row.ettevotja_aadress ?? "-"}`);
  console.log(`  Link: ${row.teabesysteemi_link ?? "-"}`);
  console.log("");
}

module.exports = {
  printUsage,
  printRecord
};

