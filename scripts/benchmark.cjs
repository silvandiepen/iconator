const { mkdtemp, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const iconator = require("../dist").default;

async function benchmark() {
  const count = Number(process.argv[2] || 3);
  if (!Number.isSafeInteger(count) || count < 1) throw new Error("Expected a positive run count");
  const input = process.argv[3] || join(__dirname, "../src/test/test.png");
  const root = await mkdtemp(join(tmpdir(), "iconator-bench-"));
  const times = [];
  try {
    for (let i = 0; i < count; i++) {
      const start = performance.now();
      const { icons } = await iconator({
        input, output: join(root, String(i)), logging: ["silent"],
      });
      const ms = Math.round(performance.now() - start);
      times.push(ms);
      console.log(`${icons.length} icons in ${ms} ms`);
    }
    times.sort((a, b) => a - b);
    const middle = Math.floor(count / 2);
    const median = count % 2 ? times[middle] : (times[middle] + times[middle - 1]) / 2;
    console.log(`Median ${median} ms`);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

benchmark().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
