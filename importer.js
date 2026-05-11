#!/usr/bin/env node
const { run } = require("./src/main");

run().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});

