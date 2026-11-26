import { chmodSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

// The entry: one line, the funniest epitaph — a promise, a wait, and a year.
const ENTRY = "She said she'd be back in five minutes. That was in 1987.";
const MAX_CHARS = 150;
const OUTPUT_PATH = "/output/entry.txt";
const EXPECTED_MODE = 0o644;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// The line must be a single non-blank line.
if (ENTRY.trim().length === 0) fail("entry is blank");
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  fail("entry must be exactly one line");
}

// Character count is Unicode code points, not UTF-16 code units.
const charCount = [...ENTRY].length;
if (charCount > MAX_CHARS) {
  fail(`entry is ${charCount} characters, over the ${MAX_CHARS} limit`);
}

// Valid UTF-8 round-trip: encode and decode must reproduce the line exactly.
const encoded = new TextEncoder().encode(ENTRY);
const decoded = new TextDecoder("utf-8", { fatal: true }).decode(encoded);
if (decoded !== ENTRY) fail("entry is not valid UTF-8");

// Write the line exactly as-is, then force the file mode to 0644.
// Create the output directory first so the program works on a fresh machine.
mkdirSync("/output", { recursive: true });
writeFileSync(OUTPUT_PATH, ENTRY, "utf8");
chmodSync(OUTPUT_PATH, EXPECTED_MODE);

// Read it back and assert everything matches.
const back = readFileSync(OUTPUT_PATH, "utf8");
if (back !== ENTRY) fail("read-back content does not match the entry");
const mode = statSync(OUTPUT_PATH).mode & 0o777;
if (mode !== EXPECTED_MODE) {
  fail(`output mode is ${mode.toString(8)}, expected 644`);
}
const byteLength = Buffer.byteLength(back, "utf8");
if (byteLength !== encoded.length) {
  fail(`output byte length ${byteLength}, expected ${encoded.length}`);
}

console.log(`ok: wrote ${charCount} characters (${byteLength} bytes) to ${OUTPUT_PATH} with mode 644`);
