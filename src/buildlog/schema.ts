/**
 * The build-log format.
 *
 * Every project keeps a `.buildlog/` folder with five JSON files. This file
 * says exactly what may be in them. The same definitions give TypeScript its
 * types and check the files when they are loaded, so a typo or a missing
 * field stops the build instead of reaching the site.
 *
 *   project.json       what the project is
 *   process.json       how it was built: practices, phases, decisions, excerpts
 *   architecture.json  the parts of the code and how they connect
 *   tours.json         guided walks through specific lines of code
 *   migrations.json    each database change, in order, and why it was made
 */

import { z } from "zod";

/** Who wrote a piece of text. Shown beside it, so nobody has to guess. */
const author = z.enum(["jordan", "claude", "claude, checked by jordan"]);

const id = z.string().regex(/^[a-z0-9-]+$/, "use lowercase letters, digits and dashes");
const commit = z.string().regex(/^[0-9a-f]{7,40}$/, "use a git commit id");
const repoPath = z
  .string()
  .min(1)
  .refine((path) => !path.startsWith("/") && !path.split("/").includes(".."), "use a path inside the repo");

export const projectSchema = z.strictObject({
  slug: id,
  name: z.string(),
  summary: z.string(),
  repo: z.url(),
  status: z.enum(["in progress", "shipped", "archived"]),
  tool: z.string(),
  stack: z.array(z.string()),
  started: z.iso.date(),
});

export const processSchema = z.strictObject({
  writtenBy: author,
  overview: z.string(),
  /** How the AI agent was used: the habits that held across the whole build. */
  practices: z.array(z.strictObject({ title: z.string(), how: z.string() })),
  /** The build in order, each stage tied to the commits it produced. */
  phases: z.array(
    z.strictObject({ id, title: z.string(), summary: z.string(), commits: z.array(commit) }),
  ),
  decisions: z.array(
    z.strictObject({
      id,
      title: z.string(),
      /** Who drove it. */
      by: z.enum(["jordan", "claude", "both"]),
      what: z.string(),
      why: z.string(),
      phase: id.optional(),
    }),
  ),
  /** Pieces of the conversation. "verbatim" is quoted as typed; "summary" is condensed. */
  excerpts: z.array(
    z.strictObject({
      speaker: z.enum(["jordan", "claude"]),
      kind: z.enum(["verbatim", "summary"]),
      text: z.string(),
      decision: id.optional(),
    }),
  ),
});

export const architectureSchema = z.strictObject({
  writtenBy: author,
  overview: z.string(),
  components: z.array(
    z.strictObject({
      id,
      name: z.string(),
      kind: z.enum(["page", "component", "content", "style", "script", "config", "api", "database"]),
      paths: z.array(repoPath).min(1),
      purpose: z.string(),
      /** Ids of the components this one depends on. */
      uses: z.array(id),
    }),
  ),
  /** Paths that data or control takes through the components. */
  flows: z.array(
    z.strictObject({
      id,
      title: z.string(),
      steps: z.array(z.strictObject({ from: id, to: id, what: z.string() })).min(1),
    }),
  ),
});

export const toursSchema = z.strictObject({
  tours: z.array(
    z.strictObject({
      id,
      title: z.string(),
      summary: z.string(),
      /** proposed: suggested stops, not yet written. draft: being written. published: shown on the site. */
      status: z.enum(["proposed", "draft", "published"]),
      writtenBy: author,
      stops: z.array(
        z.strictObject({
          title: z.string(),
          file: repoPath,
          /** First and last line, counted from 1, in the file as it was at `commit`. */
          lines: z.tuple([z.int().min(1), z.int().min(1)]),
          /** Pinning to a commit means later edits can't shift the highlight. */
          commit,
          /** Why this spot is worth a stop. */
          why: z.string(),
          /** The teaching text. Required once the tour is published. */
          explanation: z.string().optional(),
          /** Name of a live demo to show beside the code. */
          demo: z.string().optional(),
        }),
      ),
    }),
  ),
});

export const migrationsSchema = z.strictObject({
  migrations: z.array(
    z.strictObject({
      /** The migration's file name without the extension, e.g. "0001_create_projects". */
      id: z.string().regex(/^\d{4}_[a-z0-9_]+$/, 'use a name like "0001_create_projects"'),
      file: repoPath,
      title: z.string(),
      summary: z.string(),
      why: z.string(),
      commit,
    }),
  ),
});

export type Project = z.infer<typeof projectSchema>;
export type Process = z.infer<typeof processSchema>;
export type Architecture = z.infer<typeof architectureSchema>;
export type Tours = z.infer<typeof toursSchema>;
export type Migrations = z.infer<typeof migrationsSchema>;

/** Everything in one project's `.buildlog/` folder. */
export type BuildLog = {
  project: Project;
  process: Process;
  architecture: Architecture;
  tours: Tours["tours"];
  migrations: Migrations["migrations"];
};

/** The five files and the schema each one must match. */
export const FILES = {
  project: { file: "project.json", schema: projectSchema },
  process: { file: "process.json", schema: processSchema },
  architecture: { file: "architecture.json", schema: architectureSchema },
  tours: { file: "tours.json", schema: toursSchema },
  migrations: { file: "migrations.json", schema: migrationsSchema },
} as const;

/**
 * Checks that the schema can't express: ids that must be unique, and
 * references that must point at something that exists. Returns one message
 * per problem; an empty list means the build log is consistent.
 */
export function findProblems(log: BuildLog): string[] {
  const problems: string[] = [];

  const unique = (label: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const value of ids) {
      if (seen.has(value)) problems.push(`${label} "${value}" is used more than once`);
      seen.add(value);
    }
    return seen;
  };

  const phases = unique("phase id", log.process.phases.map((p) => p.id));
  const decisions = unique("decision id", log.process.decisions.map((d) => d.id));
  const components = unique("component id", log.architecture.components.map((c) => c.id));
  unique("flow id", log.architecture.flows.map((f) => f.id));
  unique("tour id", log.tours.map((t) => t.id));
  unique("migration id", log.migrations.map((m) => m.id));

  for (const d of log.process.decisions) {
    if (d.phase && !phases.has(d.phase)) problems.push(`decision "${d.id}" names a phase that doesn't exist: "${d.phase}"`);
  }
  for (const e of log.process.excerpts) {
    if (e.decision && !decisions.has(e.decision)) problems.push(`an excerpt names a decision that doesn't exist: "${e.decision}"`);
  }
  for (const c of log.architecture.components) {
    for (const used of c.uses) {
      if (!components.has(used)) problems.push(`component "${c.id}" uses one that doesn't exist: "${used}"`);
    }
  }
  for (const flow of log.architecture.flows) {
    for (const step of flow.steps) {
      for (const end of [step.from, step.to]) {
        if (!components.has(end)) problems.push(`flow "${flow.id}" passes through a component that doesn't exist: "${end}"`);
      }
    }
  }
  for (const tour of log.tours) {
    for (const stop of tour.stops) {
      if (stop.lines[0] > stop.lines[1]) problems.push(`tour "${tour.id}", stop "${stop.title}": the first line is after the last`);
      if (tour.status === "published" && !stop.explanation?.trim()) {
        problems.push(`tour "${tour.id}" is published but stop "${stop.title}" has no explanation`);
      }
    }
  }
  return problems;
}
