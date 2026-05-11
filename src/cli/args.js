function parseArgs(argv) {
  const args = [...argv];
  const parsed = { dbPath: "registry.db", command: null, options: {} };

  while (args.length) {
    const token = args.shift();
    if (token === "--help" || token === "-h") {
      parsed.command = "help";
      return parsed;
    }
    if (token === "--db") {
      const value = args.shift();
      if (!value) throw new Error("--db requires a value");
      parsed.dbPath = value;
      continue;
    }
    if (!token.startsWith("--")) {
      parsed.command = token;
      break;
    }
    throw new Error(`Unknown option: ${token}`);
  }

  if (!parsed.command) return parsed;

  while (args.length) {
    const token = args.shift();
    if (token === "--name" || token === "--status" || token === "--code" || token === "--limit") {
      const value = args.shift();
      if (!value) throw new Error(`${token} requires a value`);
      parsed.options[token.slice(2)] = value;
      continue;
    }
    throw new Error(`Unknown option: ${token}`);
  }

  return parsed;
}

module.exports = {
  parseArgs
};

