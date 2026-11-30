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

console.log(`Wrote ${written.length}-character entry to ${OUTPUT_PATH}`);
