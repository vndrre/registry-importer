function normalize(value) {
  if (value === undefined || value === null) return null;
  const cleaned = String(value).trim();
  return cleaned === "" ? null : cleaned;
}

function parseDate(value) {
  const raw = normalize(value);
  if (!raw) return null;
  const [dd, mm, yyyy] = raw.split(".");
  if (!dd || !mm || !yyyy) return null;
  return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
}

module.exports = {
  normalize,
  parseDate
};

