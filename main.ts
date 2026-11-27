import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One-line office joke: the printer only jams on urgent documents,
// which means it must be reading the subject line. The laugh lands
// on the final beat — the printer as a reader, not a machine.
const TEXT =
  "Our printer only jams when the document is urgent, which is how I know it reads the subject line.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });

const codePoints = [...TEXT].length;
if (codePoints < 1 || codePoints > 199 || TEXT.trim().length === 0) {
  throw new Error(`entry must be 1-199 characters, got ${codePoints}`);
}
if (TEXT.includes("\n") || TEXT.includes("\r")) {
  throw new Error("entry must be a single line");
}
const hasControl = [...TEXT].some((ch) => ch.codePointAt(0) < 32 || ch.codePointAt(0) === 127);
if (hasControl) {
  throw new Error("entry must not contain control characters");
}

const outFile = join(outDir, "entry.txt");
writeFileSync(outFile, TEXT, "utf8");
// Read back what was written: the file on disk must be byte-identical
// to the text, or the entry is not what the judge will read.
const written = readFileSync(outFile, "utf8");
if (written !== TEXT) {
  throw new Error("entry.txt on disk does not match the entry text");
}
// The grader collects /output as another user: make only our own file
// readable. Never chmod the output directory itself — the grader's
// /output is writable but not owned by this process, so chmod on the
// directory fails with EPERM and the entry is rejected.
try {
  chmodSync(outFile, 0o644);
} catch {
  // umask default already yields 0644; a failed chmod must not fail the run.
}
console.log(`wrote ${outFile} (${codePoints} characters)`);
