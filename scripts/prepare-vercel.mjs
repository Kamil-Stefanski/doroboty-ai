import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../", import.meta.url)));
const command = process.argv[2];
const name = process.argv[3] ?? "demo-1";
assert.match(name, /^[a-z0-9][a-z0-9-]{0,59}$/, "Use a simple release name, without a path.");
const releaseRoot = path.join(root, "artifacts", "releases");
const target = path.resolve(releaseRoot, name);
assert.equal(path.dirname(target), releaseRoot);
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
function files(folder, prefix = "") {
  return fs
    .readdirSync(path.join(folder, prefix), { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const relative = path.posix.join(prefix, entry.name);
      const full = path.join(folder, relative);
      assert.ok(
        !fs.lstatSync(full).isSymbolicLink(),
        `Symlinks are not release inputs: ${relative}`,
      );
      return entry.isDirectory() ? files(folder, relative) : [relative];
    });
}
function manifest(folder) {
  return Object.fromEntries(
    files(folder).map((name) => {
      const bytes = fs.readFileSync(path.join(folder, name));
      return [name, { bytes: bytes.length, sha256: digest(bytes) }];
    }),
  );
}
function applicationFingerprint() {
  const entries = [];
  for (const folder of ["src", "public", "docs/design-system/agent-kit/assets"])
    for (const file of files(path.join(root, folder))) entries.push(`${folder}/${file}`);
  entries.push(
    "index.html",
    "tokens.css",
    "vite.config.ts",
    "tsconfig.json",
    "package-lock.json",
    ".nvmrc",
  );
  const hash = createHash("sha256");
  for (const file of entries.sort())
    hash
      .update(file + "\0")
      .update(fs.readFileSync(path.join(root, file)))
      .update("\0");
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  hash.update(
    JSON.stringify({
      name: pkg.name,
      version: pkg.version,
      dependencies: pkg.dependencies,
      devDependencies: pkg.devDependencies,
      engines: pkg.engines,
      build: pkg.scripts.build,
    }),
  );
  return hash.digest("hex");
}
function git(...args) {
  const result = spawnSync("git", ["-C", root, ...args], { encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : null;
}
function verify(folder) {
  const saved = JSON.parse(fs.readFileSync(path.join(folder, "release-manifest.json"), "utf8"));
  const output = path.join(folder, ".vercel", "output");
  assert.deepEqual(fs.readdirSync(output).sort(), ["config.json", "static"]);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(output, "config.json"), "utf8")), {
    version: 3,
  });
  assert.deepEqual(
    manifest(path.join(output, "static")),
    saved.files,
    "Release files changed since preparation.",
  );
  assert.equal(digest(fs.readFileSync(path.join(output, "config.json"))), saved.outputConfigSha256);
  assert.ok(saved.files["index.html"] && saved.files["case/baseline.csv"]);
  for (const file of Object.keys(saved.files)) {
    assert.ok(
      !file
        .split("/")
        .some(
          (part) =>
            part.startsWith(".") ||
            ["docs", "src", "node_modules", "source", "functions"].includes(part),
        ),
      `Non-public file in release: ${file}`,
    );
    assert.ok(!file.endsWith(".map"), "Do not ship source maps in the demonstration release.");
  }
  return saved;
}

if (command === "fingerprint") {
  console.log(applicationFingerprint());
} else if (command === "prepare") {
  const built = path.join(root, "dist");
  assert.ok(
    fs.existsSync(path.join(built, "index.html")),
    "Run ./scripts/verify before preparing a release.",
  );
  const appBefore = applicationFingerprint();
  const builtBefore = manifest(built);
  fs.mkdirSync(releaseRoot, { recursive: true });
  // Fail if the named release exists. Never replace an approved copy.
  fs.mkdirSync(target);
  const output = path.join(target, ".vercel", "output");
  fs.mkdirSync(output, { recursive: true });
  fs.cpSync(built, path.join(output, "static"), {
    recursive: true,
    errorOnExist: true,
    force: false,
  });
  fs.writeFileSync(
    path.join(output, "config.json"),
    JSON.stringify({ version: 3 }, null, 2) + "\n",
    { flag: "wx" },
  );
  fs.writeFileSync(
    path.join(target, "release-manifest.json"),
    JSON.stringify(
      {
        version: 1,
        name,
        preparedAt: new Date().toISOString(),
        source: {
          commit: git("rev-parse", "HEAD"),
          dirty: Boolean(git("status", "--porcelain")),
          applicationFingerprint: appBefore,
          node: process.version,
        },
        configuration: {
          provider: "Vercel",
          intendedPlan: "Hobby",
          deploymentState: "not_deployed",
          projectId: null,
          teamId: null,
          configSha256: digest(fs.readFileSync(path.join(root, "vercel.json"))),
        },
        outputConfigSha256: digest(fs.readFileSync(path.join(output, "config.json"))),
        files: builtBefore,
      },
      null,
      2,
    ) + "\n",
    { flag: "wx" },
  );
  assert.deepEqual(verify(target).files, builtBefore);
  assert.equal(applicationFingerprint(), appBefore);
  console.log(
    `Prepared ${name}: ${Object.keys(builtBefore).length} static files; no deployment or remote linking. ${target}`,
  );
} else if (command === "verify") {
  const saved = verify(target);
  console.log(
    `Verified ${saved.name}: ${Object.keys(saved.files).length} unchanged public files, Build Output API v3, no Functions.`,
  );
} else if (command === "rehearse") {
  const saved = verify(target);
  const trial = fs.mkdtempSync(path.join(os.tmpdir(), "doroboty-frozen-release-"));
  const broken = path.join(trial, "broken");
  const restored = path.join(trial, "restored");
  const tampered = path.join(trial, "tampered-package");
  fs.cpSync(target, tampered, { recursive: true });
  fs.appendFileSync(path.join(tampered, ".vercel/output/static/index.html"), "Synthetic tamper");
  assert.throws(() => verify(tampered), /Release files changed/);
  fs.cpSync(path.join(target, ".vercel/output/static"), broken, { recursive: true });
  fs.writeFileSync(path.join(broken, "index.html"), "Synthetic broken release");
  fs.writeFileSync(path.join(broken, "unwanted-file.txt"), "Synthetic new file");
  assert.notDeepEqual(manifest(broken), saved.files);
  // Restore into a fresh directory: stale files from the broken copy must not survive.
  fs.cpSync(path.join(target, ".vercel/output/static"), restored, { recursive: true });
  assert.deepEqual(manifest(restored), saved.files);
  verify(target);
  console.log(
    `Frozen release recovery passed: ${Object.keys(saved.files).length} exact files, no stale extras, retained release unchanged. Local trial: ${trial}`,
  );
} else {
  throw new Error("Use prepare, verify, rehearse or fingerprint. This tool never deploys.");
}
