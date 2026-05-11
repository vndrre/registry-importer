const { printRecord } = require("./utils/output");

function runStats(db) {
  const row = db.prepare("SELECT COUNT(*) AS count FROM businesses").get();
  console.log(`Total records: ${row.count}`);
}

function runSearch(db, options) {
  const name = options.name ?? null;
  const status = options.status ?? null;
  const limit = Number(options.limit ?? 20);
  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error("--limit must be a positive integer");
  }

  let query = "SELECT * FROM businesses WHERE 1=1";
  const values = [];
  if (name) {
    query += " AND nimi LIKE ?";
    values.push(`%${name}%`);
  }
  if (status) {
    query += " AND ettevotja_staatus_tekstina = ?";
    values.push(status);
  }
  query += " ORDER BY nimi ASC LIMIT ?";
  values.push(limit);

  const rows = db.prepare(query).all(...values);
  if (rows.length === 0) {
    console.log("No records found.");
  } else {
    for (const row of rows) printRecord(row);
  }
  console.log(`Returned ${rows.length} row(s).`);
}

function runGet(db, options) {
  const code = options.code;
  if (!code) throw new Error("get requires --code");

  const row = db.prepare("SELECT * FROM businesses WHERE ariregistri_kood = ?").get(code);
  if (!row) {
    console.log(`No company found with code ${code}.`);
    process.exitCode = 1;
    return;
  }
  printRecord(row);
}

module.exports = {
  runStats,
  runSearch,
  runGet
};

