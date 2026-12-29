import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

// Only disposable local files are modified. Never connect to a hosting provider.
const root = process.cwd();
const built = path.join(root, "dist");
assert.ok(fs.existsSync(path.join(built, "index.html")), "Run npm run build first.");
const trial = fs.mkdtempSync(path.join(os.tmpdir(), "doroboty-release-rehearsal-"));
const previous = path.join(trial, "previous");
const active = path.join(trial, "active");
fs.cpSync(built, previous, { recursive: true, errorOnExist: true, force: false });
fs.cpSync(previous, active, { recursive: true, errorOnExist: true, force: false });
function manifest(folder, relative = "") {
  return fs
    .readdirSync(path.join(folder, relative), { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const name = path.join(relative, entry.name);
      return entry.isDirectory()
        ? manifest(folder, name)
        : [
            [
              name.replaceAll(path.sep, "/"),
              createHash("sha256")
                .update(fs.readFileSync(path.join(folder, name)))
                .digest("hex"),
            ],
          ];
    });
}
const expected = manifest(previous);
fs.writeFileSync(path.join(trial, "manifest.json"), JSON.stringify(expected, null, 2));
// Simulate a broken release only in this new isolated directory, then restore.
fs.writeFileSync(
  path.join(active, "index.html"),
  "<!doctype html><title>Synthetic broken release</title>",
);
assert.notDeepEqual(manifest(active), expected);
fs.cpSync(previous, active, { recursive: true });
assert.deepEqual(manifest(active), expected);
assert.deepEqual(manifest(built), expected);
console.log(
  `Local artifact rollback rehearsal passed: ${expected.length} files restored byte-for-byte. Original dist unchanged. No deployment performed.`,
);
console.log(`Disposable trial and manifest: ${trial}`);
