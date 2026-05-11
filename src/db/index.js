const Database = require("better-sqlite3");

function openDb(dbPath) {
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("synchronous = NORMAL");
  db.pragma("temp_store = MEMORY");
  db.exec(`
    CREATE TABLE IF NOT EXISTS businesses (
      nimi TEXT,
      ariregistri_kood TEXT PRIMARY KEY,
      ettevotja_oiguslik_vorm TEXT,
      ettevotja_oigusliku_vormi_alaliik TEXT,
      kmkr_nr TEXT,
      ettevotja_staatus TEXT,
      ettevotja_staatus_tekstina TEXT,
      ettevotja_esmakande_kpv DATE,
      ettevotja_aadress TEXT,
      asukoht_ettevotja_aadressis TEXT,
      asukoha_ehak_kood TEXT,
      asukoha_ehak_tekstina TEXT,
      indeks_ettevotja_aadressis TEXT,
      ads_adr_id TEXT,
      ads_ads_oid TEXT,
      ads_normaliseeritud_taisaadress TEXT,
      teabesysteemi_link TEXT
    );
  `);
  return db;
}

module.exports = {
  openDb
};

