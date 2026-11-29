/**
 * Build-log check: `npm run buildlog:check`.
 *
 * The loader already proves the data files match the format. This goes one
 * step further and asks git whether the things they point at are real:
 * every commit exists, every file existed at that commit, and every line
 * range fits inside the file. It also warns when a tour stop's lines have
 * since changed, so a tour can be re-pinned before it goes stale.
 *
 * Needs Node 22.18 or newer, which can run TypeScript files directly.
 */

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { loadBuildLog } from "../../src/buildlog/load.ts";

const root = process.cwd();
const errors: string[] = [];
const warnings: string[] = [];

/** Run git and return its output, or null if the command fails. */
function git(...args: string[]): string | null {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
}

const commitExists = (commit: string) => git("cat-file", "-e", `${commit}^{commit}`) !== null;
const fileAt = (commit: string, file: string) => git("show", `${commit}:${file}`);
const slice = (text: string, [first, last]: [number, number]) => text.split("\n").slice(first - 1, last).join("\n");

let log;
try {
  log = loadBuildLog(join(root, ".buildlog"));
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}

for (const phase of log.process.phases) {
  for (const commit of phase.commits) {
    if (!commitExists(commit)) errors.push(`phase "${phase.id}" names a commit that doesn't exist: ${commit}`);
  }
}

for (const component of log.architecture.components) {
  for (const path of component.paths) {
    if (!existsSync(join(root, path))) errors.push(`component "${component.id}" lists a file that doesn't exist: ${path}`);
  }
}

for (const tour of log.tours) {
  for (const stop of tour.stops) {
    const where = `tour "${tour.id}", stop "${stop.title}"`;
    if (!commitExists(stop.commit)) {
      errors.push(`${where}: commit ${stop.commit} doesn't exist`);
      continue;
    }
    const pinned = fileAt(stop.commit, stop.file);
    if (pinned === null) {
      errors.push(`${where}: ${stop.file} didn't exist at ${stop.commit}`);
      continue;
    }
    const length = pinned.split("\n").length;
    if (stop.lines[1] > length) {
      errors.push(`${where}: lines ${stop.lines.join("-")} run past the end of ${stop.file} (${length} lines at ${stop.commit})`);
      continue;
    }
    const current = fileAt("HEAD", stop.file);
    if (current === null) warnings.push(`${where}: ${stop.file} has since been removed`);
    else if (slice(current, stop.lines) !== slice(pinned, stop.lines)) {
      warnings.push(`${where}: these lines have changed since ${stop.commit}; re-pin when the tour is next edited`);
    }
  }
}

for (const migration of log.migrations) {
  if (!commitExists(migration.commit)) errors.push(`migration "${migration.id}": commit ${migration.commit} doesn't exist`);
  else if (fileAt(migration.commit, migration.file) === null) {
    errors.push(`migration "${migration.id}": ${migration.file} didn't exist at ${migration.commit}`);
  }
}

const stops = log.tours.reduce((count, tour) => count + tour.stops.length, 0);
console.log(
  `${log.project.name}: ${log.process.decisions.length} decisions, ${log.process.excerpts.length} excerpts, ` +
    `${log.architecture.components.length} components, ${log.tours.length} tour(s) with ${stops} stops, ` +
    `${log.migrations.length} migrations`,
);
for (const warning of warnings) console.warn(`warning: ${warning}`);
for (const error of errors) console.error(`error: ${error}`);
if (errors.length) process.exit(1);
console.log(warnings.length ? `OK, with ${warnings.length} warning(s)` : "OK");
