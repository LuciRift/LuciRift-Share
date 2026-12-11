#!/usr/bin/env node
/**
 * Renames a pre-fork SQLite database to the current filename.
 *
 * The project was renamed to LuciRift Fileshare and the default database
 * filename changed from `pingvin-share.db` to `lucirift-share.db`. Prisma
 * creates an empty database when the configured file is missing, so without
 * this step an upgrading instance would silently come up with no users and no
 * shares while the old file sat untouched next to it.
 *
 * Runs before `prisma migrate deploy`. Plain CommonJS on purpose: it has to
 * work in the production image, where devDependencies (and ts-node) are pruned.
 */
const fs = require("fs");
const path = require("path");

const LEGACY_BASENAMES = ["pingvin-share.db"];
// SQLite side-car files that must travel with the database.
const SIDECAR_SUFFIXES = ["", "-journal", "-wal", "-shm"];

const DEFAULT_URL = "file:../data/lucirift-share.db?connection_limit=1";

function resolveSqlitePath(url) {
  if (!url.startsWith("file:")) return null;

  // Strip the scheme and any connection parameters.
  const withoutScheme = url.slice("file:".length);
  const filePath = withoutScheme.split("?")[0];
  if (!filePath) return null;

  // Prisma resolves relative SQLite paths against the schema directory.
  const schemaDir = path.resolve(__dirname, "..", "prisma");
  return path.isAbsolute(filePath)
    ? filePath
    : path.resolve(schemaDir, filePath);
}

function main() {
  const url = process.env.DATABASE_URL || DEFAULT_URL;
  const target = resolveSqlitePath(url);

  // Not a file-backed SQLite database (e.g. a different provider): nothing to do.
  if (!target) return;

  if (fs.existsSync(target)) return;

  const directory = path.dirname(target);
  if (!fs.existsSync(directory)) return;

  for (const legacyBasename of LEGACY_BASENAMES) {
    const legacy = path.join(directory, legacyBasename);
    if (!fs.existsSync(legacy)) continue;

    console.log(
      `[db] Found a pre-fork database at ${legacy}. Renaming it to ${path.basename(
        target,
      )} so your existing shares and users are preserved.`,
    );

    for (const suffix of SIDECAR_SUFFIXES) {
      const from = legacy + suffix;
      const to = target + suffix;
      if (!fs.existsSync(from)) continue;
      if (fs.existsSync(to)) {
        console.warn(`[db] Skipping ${from}: ${to} already exists.`);
        continue;
      }
      fs.renameSync(from, to);
      console.log(`[db] ${path.basename(from)} -> ${path.basename(to)}`);
    }

    return;
  }
}

try {
  main();
} catch (error) {
  // Never block startup on this: a failure here is recoverable by hand, but a
  // crash loop is not.
  console.error(
    "[db] Could not rename the legacy database. Continuing startup.",
    error,
  );
}
