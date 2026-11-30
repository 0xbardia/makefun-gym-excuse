// Entry for make.fun's "The Funniest Gym Excuse" bounty
// (u-ronigrv-the-funniest-gym-excuse-59c7324c).
// Writes exactly one line — the funniest excuse for skipping the gym
// today — to /output/entry.txt, with no trailing newline, so the file's
// length is exactly the line's length (118 characters, within the 1-120
// limit). Fully deterministic: a fixed string, no randomness, no time,
// no network.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

const EXCUSE =
  "My dog lay across my gym shoes and fell asleep on them. He's the only personal trainer I've ever actually listened to.";

// Fail loudly instead of producing a bad entry: the gate requires
// UTF-8 text of 1 to 120 characters, not only whitespace.
if (EXCUSE.length < 1 || EXCUSE.length > 120 || EXCUSE.trim() === "") {
  throw new Error(
    `Excuse must be 1-120 non-whitespace characters, got ${EXCUSE.length}`,
  );
}
if (EXCUSE.includes("\n") || EXCUSE.includes("\r")) {
  throw new Error("Excuse must be a single line");
}
// The gate counts characters, but the file is bytes: reject anything
// that could smuggle in invisible or control characters, and reject
// leading/trailing whitespace, so the file holds exactly the excuse.
for (const ch of EXCUSE) {
  const code = ch.codePointAt(0)!;
  if (code < 0x20 || code === 0x7f) {
    throw new Error(
      `Excuse must not contain control characters, got U+${code.toString(16).padStart(4, "0")}`,
    );
  }
}
if (EXCUSE !== EXCUSE.trim()) {
  throw new Error("Excuse must not start or end with whitespace");
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, EXCUSE, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);

const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== EXCUSE) {
  throw new Error("Verification failed: /output/entry.txt does not match");
}
// Byte-length check as well as string equality: the gate counts
// characters, the file is bytes, and the two must agree exactly.
const writtenBytes = Buffer.byteLength(written, "utf8");
const expectedBytes = Buffer.byteLength(EXCUSE, "utf8");
if (writtenBytes !== expectedBytes) {
  throw new Error(
    `Verification failed: wrote ${writtenBytes} bytes, expected ${expectedBytes}`,
  );
}

console.log(`Wrote ${written.length}-character entry to ${OUTPUT_PATH}`);
