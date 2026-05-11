const unzipper = require("unzipper");
const csv = require("csv-parser");
const { normalize, parseDate } = require("../utils/transform");

function buildUpsert(db) {
  return db.prepare(`
    INSERT INTO businesses (
      nimi, ariregistri_kood, ettevotja_oiguslik_vorm, ettevotja_oigusliku_vormi_alaliik,
      kmkr_nr, ettevotja_staatus, ettevotja_staatus_tekstina, ettevotja_esmakande_kpv,
      ettevotja_aadress, asukoht_ettevotja_aadressis, asukoha_ehak_kood, asukoha_ehak_tekstina,
      indeks_ettevotja_aadressis, ads_adr_id, ads_ads_oid, ads_normaliseeritud_taisaadress,
      teabesysteemi_link
    ) VALUES (
      @nimi, @ariregistri_kood, @ettevotja_oiguslik_vorm, @ettevotja_oigusliku_vormi_alaliik,
      @kmkr_nr, @ettevotja_staatus, @ettevotja_staatus_tekstina, @ettevotja_esmakande_kpv,
      @ettevotja_aadress, @asukoht_ettevotja_aadressis, @asukoha_ehak_kood, @asukoha_ehak_tekstina,
      @indeks_ettevotja_aadressis, @ads_adr_id, @ads_ads_oid, @ads_normaliseeritud_taisaadress,
      @teabesysteemi_link
    )
    ON CONFLICT(ariregistri_kood) DO UPDATE SET
      nimi = excluded.nimi,
      ettevotja_oiguslik_vorm = excluded.ettevotja_oiguslik_vorm,
      ettevotja_oigusliku_vormi_alaliik = excluded.ettevotja_oigusliku_vormi_alaliik,
      kmkr_nr = excluded.kmkr_nr,
      ettevotja_staatus = excluded.ettevotja_staatus,
      ettevotja_staatus_tekstina = excluded.ettevotja_staatus_tekstina,
      ettevotja_esmakande_kpv = excluded.ettevotja_esmakande_kpv,
      ettevotja_aadress = excluded.ettevotja_aadress,
      asukoht_ettevotja_aadressis = excluded.asukoht_ettevotja_aadressis,
      asukoha_ehak_kood = excluded.asukoha_ehak_kood,
      asukoha_ehak_tekstina = excluded.asukoha_ehak_tekstina,
      indeks_ettevotja_aadressis = excluded.indeks_ettevotja_aadressis,
      ads_adr_id = excluded.ads_adr_id,
      ads_ads_oid = excluded.ads_ads_oid,
      ads_normaliseeritud_taisaadress = excluded.ads_normaliseeritud_taisaadress,
      teabesysteemi_link = excluded.teabesysteemi_link
  `);
}

function mapRow(row) {
  const code = normalize(row.ariregistri_kood);
  if (!code) return null;

  return {
    nimi: normalize(row.nimi),
    ariregistri_kood: code,
    ettevotja_oiguslik_vorm: normalize(row.ettevotja_oiguslik_vorm),
    ettevotja_oigusliku_vormi_alaliik: normalize(row.ettevotja_oigusliku_vormi_alaliik),
    kmkr_nr: normalize(row.kmkr_nr),
    ettevotja_staatus: normalize(row.ettevotja_staatus),
    ettevotja_staatus_tekstina: normalize(row.ettevotja_staatus_tekstina),
    ettevotja_esmakande_kpv: parseDate(row.ettevotja_esmakande_kpv),
    ettevotja_aadress: normalize(row.ettevotja_aadress),
    asukoht_ettevotja_aadressis: normalize(row.asukoht_ettevotja_aadressis),
    asukoha_ehak_kood: normalize(row.asukoha_ehak_kood),
    asukoha_ehak_tekstina: normalize(row.asukoha_ehak_tekstina),
    indeks_ettevotja_aadressis: normalize(row.indeks_ettevotja_aadressis),
    ads_adr_id: normalize(row.ads_adr_id),
    ads_ads_oid: normalize(row.ads_ads_oid),
    ads_normaliseeritud_taisaadress: normalize(row.ads_normaliseeritud_taisaadress),
    teabesysteemi_link: normalize(row.teabesysteemi_link)
  };
}

async function importFromZip(db, zipPath) {
  const directory = await unzipper.Open.file(zipPath);
  const csvEntry = directory.files.find((file) => file.path.toLowerCase().endsWith(".csv"));
  if (!csvEntry) {
    throw new Error("ZIP archive does not contain a CSV file.");
  }

  const upsert = buildUpsert(db);
  const insertMany = db.transaction((rows) => {
    for (const row of rows) upsert.run(row);
  });

  const batchSize = 10000;
  let batch = [];
  let imported = 0;
  let malformed = 0;
  let processed = 0;
  const startedAt = Date.now();

  console.log("Importing: started");

  const csvStream = csvEntry.stream().pipe(
    csv({
      separator: ";",
      mapHeaders: ({ header }) => header.replace(/^\uFEFF/, ""),
      strict: false
    })
  );

  for await (const row of csvStream) {
    const mapped = mapRow(row);
    if (!mapped) {
      malformed += 1;
      continue;
    }
    batch.push(mapped);

    if (batch.length >= batchSize) {
      insertMany(batch);
      imported += batch.length;
      processed += batch.length;
      batch = [];
      console.log(`Importing: ${processed} rows`);
    }
  }

  if (batch.length > 0) {
    insertMany(batch);
    imported += batch.length;
    processed += batch.length;
  }

  const elapsed = (Date.now() - startedAt) / 1000;
  const throughput = elapsed > 0 ? Math.round(imported / elapsed) : 0;
  console.log(`Importing: done (${processed} rows)`);
  return { imported, malformed, elapsed, throughput };
}

module.exports = {
  importFromZip
};

