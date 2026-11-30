#!/usr/bin/env node
/**
 * Preserve the working record.
 *
 * Claude Code deletes its transcripts after 30 days, and with them the
 * reasoning behind the code. This keeps a permanent copy of what was said in
 * a session (my messages and Claude's replies) in a private archive, so each
 * decision in a published build log can be traced to what was said at the time.
 *
 * What it keeps: the text each of us wrote, which tools ran (names and
 * counts only) and which project files were edited.
 * What it never keeps: tool output, file contents, Claude's private
 * reasoning, or anything from sessions outside an opted-in project.
 *
 * It runs two ways:
 *   1. As a Claude Code hook. After every turn (Stop) and when a session
 *      ends (SessionEnd), Claude Code passes it the transcript location.
 *      It only acts inside a project that has a .buildlog/config.json file.
 *   2. By hand, to back-fill a session:
 *        node scripts/buildlog/preserve.mjs --transcript <file> --project <name>
 *
 * The archive is unreviewed and private. Nothing here publishes anything;
 * build logs are written from it and approved before they are committed.
 * It must never break a session, so every failure is logged and swallowed.
 */

import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  readSync,
  rmdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";

const ARCHIVE =
  process.env.BUILDLOG_ARCHIVE ?? join(homedir(), "Documents/GitHub.nosync/build-log-archive");
const MARKER = ".buildlog/config.json";

/** Wrappers the app adds around a typed message; none of it was typed by a person. */
const INJECTED_BLOCKS =
  /<(system-reminder|browser_instruction|ide_selection|ide_opened_file|local-command-stdout|command-name|command-message|command-args)\b[^>]*>[\s\S]*?<\/\1>/g;

/** Messages that arrive in the user's slot but were written by the app. */
const NOT_TYPED = [/^<task-notification>/, /^\[SYSTEM NOTIFICATION/, /^Another Claude session sent a message/];

/** Obvious credentials, replaced before anything is written. A safety net, not a review. */
const SECRETS = [
  ["github-token", /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g],
  ["api-key", /\bsk-[A-Za-z0-9_-]{20,}\b/g],
  ["aws-key", /\bAKIA[0-9A-Z]{16}\b/g],
  ["slack-token", /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g],
  ["connection-string", /\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s"'@]+:[^\s"'@]+@[^\s"']+/g],
];

function scrub(text) {
  return SECRETS.reduce((out, [name, pattern]) => out.replace(pattern, `[redacted:${name}]`), text);
}

function log(message) {
  try {
    mkdirSync(ARCHIVE, { recursive: true });
    appendFileSync(join(ARCHIVE, "preserve.log"), `${new Date().toISOString()} ${message}\n`);
  } catch {
    // Nowhere left to report to.
  }
}

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
}

/** Walk up from a folder to find a project that has opted in. */
function findProject(start) {
  for (let dir = resolve(start); ; dir = dirname(dir)) {
    const marker = join(dir, MARKER);
    if (existsSync(marker)) {
      const config = JSON.parse(readFileSync(marker, "utf8"));
      return config.preserve === false ? null : { root: dir, name: config.project ?? basename(dir) };
    }
    if (dir === dirname(dir)) return null;
  }
}

/** Read only what has been added to the transcript since the last run. */
function readNewLines(transcriptPath, statePath) {
  const offset = existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")).offset : 0;
  const size = statSync(transcriptPath).size;
  if (size <= offset) return { lines: [], nextOffset: offset };

  const buffer = Buffer.alloc(size - offset);
  const file = openSync(transcriptPath, "r");
  readSync(file, buffer, 0, buffer.length, offset);
  closeSync(file);

  // A line may still be half-written; stop at the last complete one.
  const end = buffer.lastIndexOf(0x0a);
  if (end === -1) return { lines: [], nextOffset: offset };
  return {
    lines: buffer.subarray(0, end).toString("utf8").split("\n"),
    nextOffset: offset + end + 1,
  };
}

/** The text a person typed in this record, or null if a person didn't type it. */
function typedText(record) {
  if (record.isMeta || record.isSidechain) return null;
  if (record.origin && record.origin.kind !== "human") return null;
  const content = record.message?.content;
  const raw =
    typeof content === "string"
      ? content
      : Array.isArray(content)
        ? content
            .filter((block) => block.type === "text")
            .map((block) => block.text)
            .join("\n")
        : "";
  const text = raw.replace(INJECTED_BLOCKS, "").trim();
  if (!text || NOT_TYPED.some((pattern) => pattern.test(text))) return null;
  return text;
}

/** Turn raw transcript lines into archive entries. */
function distill(lines, projectRoot) {
  const entries = [];
  const tools = {};
  const files = new Set();

  for (const line of lines) {
    let record;
    try {
      record = JSON.parse(line);
    } catch {
      continue;
    }

    if (record.type === "user") {
      const text = typedText(record);
      if (text) entries.push({ at: record.timestamp, who: "jordan", text: scrub(text) });

      // Answers picked in a question dialog are decisions too.
      const answers = record.toolUseResult?.answers;
      if (answers && typeof answers === "object") {
        for (const [question, answer] of Object.entries(answers)) {
          entries.push({
            at: record.timestamp,
            who: "jordan",
            kind: "answer",
            text: scrub(`Q: ${question}\nA: ${answer}`),
          });
        }
      }
    }

    // A message typed while Claude was still working is stored separately.
    const queued = record.type === "attachment" && record.attachment?.type === "queued_command" && record.attachment;
    if (queued && queued.origin?.kind === "human") {
      const text = typedText({ origin: queued.origin, message: { content: queued.prompt } });
      if (text) entries.push({ at: queued.timestamp ?? record.timestamp, who: "jordan", kind: "mid-turn", text: scrub(text) });
    }

    if (record.type === "assistant" && !record.isSidechain) {
      for (const block of record.message?.content ?? []) {
        if (block.type === "text" && block.text.trim()) {
          entries.push({ at: record.timestamp, who: "claude", text: scrub(block.text.trim()) });
        }
        if (block.type === "tool_use") {
          tools[block.name] = (tools[block.name] ?? 0) + 1;
          const edited = ["Edit", "Write"].includes(block.name) && block.input?.file_path;
          if (edited && projectRoot) {
            const path = relative(projectRoot, edited);
            if (!path.startsWith("..")) files.add(path);
          }
        }
      }
    }
  }

  if (Object.keys(tools).length) {
    entries.push({
      at: entries.at(-1)?.at ?? new Date().toISOString(),
      who: "activity",
      tools,
      files: [...files].sort(),
    });
  }
  return entries;
}

/** Take a lock so two runs can't interleave; steal it if it looks abandoned. */
function withLock(run) {
  const lock = join(ARCHIVE, ".state", "lock");
  mkdirSync(dirname(lock), { recursive: true });
  try {
    mkdirSync(lock);
  } catch {
    if (Date.now() - statSync(lock).mtimeMs < 60_000) return log("skipped: another run is in progress");
  }
  try {
    run();
  } finally {
    try {
      rmdirSync(lock);
    } catch {
      // Already gone.
    }
  }
}

function preserve({ transcriptPath, sessionId, project, push }) {
  withLock(() => {
    const statePath = join(ARCHIVE, ".state", `${sessionId}.json`);
    const { lines, nextOffset } = readNewLines(transcriptPath, statePath);
    const entries = distill(lines, project.root);

    if (entries.length) {
      let commit = null;
      let branch = null;
      if (project.root) {
        try {
          commit = git(project.root, "rev-parse", "--short", "HEAD");
          branch = git(project.root, "rev-parse", "--abbrev-ref", "HEAD");
        } catch {
          // Not a git repository yet.
        }
      }
      const day = (entries[0].at ?? new Date().toISOString()).slice(0, 10);
      const file = join(ARCHIVE, project.name, `${day}_${sessionId.slice(0, 8)}.jsonl`);
      mkdirSync(dirname(file), { recursive: true });
      appendFileSync(
        file,
        entries.map((e) => JSON.stringify({ session: sessionId, commit, branch, ...e })).join("\n") + "\n",
      );
      writeFileSync(
        join(ARCHIVE, "last-preserved.json"),
        JSON.stringify({ at: new Date().toISOString(), project: project.name, session: sessionId, entries: entries.length }, null, 2) + "\n",
      );
    }
    writeFileSync(statePath, JSON.stringify({ offset: nextOffset }));

    if (existsSync(join(ARCHIVE, ".git"))) {
      if (entries.length) {
        git(ARCHIVE, "add", "-A");
        git(ARCHIVE, "commit", "-q", "-m", `preserve ${project.name} ${sessionId.slice(0, 8)} +${entries.length}`);
      }
      if (push) git(ARCHIVE, "push", "-q");
    }
    if (entries.length) log(`preserved ${entries.length} entries for ${project.name}`);
  });
}

function readArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) args[argv[i].slice(2)] = argv[i + 1]?.startsWith("--") ? true : (argv[++i] ?? true);
  }
  return args;
}

function main() {
  const args = readArgs(process.argv.slice(2));

  // By hand: back-fill one transcript into a named project.
  if (args.transcript) {
    const repo = args.repo ? resolve(args.repo) : null;
    return preserve({
      transcriptPath: resolve(args.transcript),
      sessionId: basename(args.transcript, ".jsonl"),
      project: { name: args.project ?? (repo ? basename(repo) : "unsorted"), root: repo },
      push: Boolean(args.push),
    });
  }

  // As a hook: Claude Code sends the details as JSON on standard input.
  const input = JSON.parse(readFileSync(0, "utf8") || "{}");
  if (!input.transcript_path || !input.session_id) return;
  const project = findProject(input.cwd ?? process.cwd());
  if (!project) return; // Not an opted-in project: do nothing.
  preserve({
    transcriptPath: input.transcript_path,
    sessionId: input.session_id,
    project,
    push: input.hook_event_name === "SessionEnd",
  });
}

try {
  main();
} catch (error) {
  log(`error: ${error?.message ?? error}`);
}
