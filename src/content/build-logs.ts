export type Decision = {
  title: string;
  /** Who drove it: Jordan, Claude, or both after discussion. */
  by: "Jordan" | "Claude" | "Both";
  what: string;
  why: string;
};

export type TranscriptEntry = {
  speaker: "Jordan" | "Claude";
  /** "verbatim" entries are copied from the session; "summary" entries are condensed. */
  kind: "verbatim" | "summary";
  text: string;
};

export type FileNote = {
  path: string;
  purpose: string;
};

export type BuildLog = {
  slug: string;
  project: string;
  tool: string;
  date: string;
  overview: string;
  decisions: Decision[];
  transcript: TranscriptEntry[];
  files: FileNote[];
};

export const buildLogs: Record<string, BuildLog> = {
  "jordan-dot-com": {
    slug: "jordan-dot-com",
    project: "This site",
    tool: "Claude Code",
    date: "November 2026",
    overview:
      "Session one: research what recruiters look for, pressure-test the build-log idea, then stand up the first version of the site with this drawer in it.",
    decisions: [
      {
        title: "Research before building",
        by: "Jordan",
        what: "Asked for sourced research on what recruiters expect from a portfolio before any code was written.",
        why: "The site has one job. It was worth ten minutes to check assumptions about the audience first.",
      },
      {
        title: "Curated log over raw transcript",
        by: "Both",
        what: "The drawer leads with annotated decisions. The transcript sits behind a second tab.",
        why: "Claude pointed out a raw log won't get read. Jordan chose curated-plus-full so a reviewer can skim the judgment calls and still check them against the session.",
      },
      {
        title: "Upgrade Next.js before anything else",
        by: "Claude",
        what: "The scaffold was on Next 15.2.4. Moved to 16.4.6 and cleared the dependency audit before writing features.",
        why: "npm audit flagged the old version as critical. Shipping a portfolio on a vulnerable framework would undercut the point of it.",
      },
      {
        title: "Content lives in typed data files",
        by: "Claude",
        what: "Profile, experience and build logs are plain TypeScript objects, separate from the components that render them.",
        why: "Each game repo will ship its own build log in the same shape, so the drawer can render any of them without changes.",
      },
      {
        title: "Separate repo per game",
        by: "Jordan",
        what: "Each toy project gets its own public repository; this site embeds them.",
        why: "Each one stands alone with its own README, history and build log, and the work is visible on GitHub.",
      },
    ],
    transcript: [
      {
        speaker: "Jordan",
        kind: "verbatim",
        text: "What is a recruiter expecting to see? Do research and report back with sources.",
      },
      {
        speaker: "Claude",
        kind: "summary",
        text: "Reported that the site is the container and the projects are the content; that reviewers give a short first look; that generic demo projects don't stand out; and that hiring leaders want AI use shown with the developer's role made clear. Noted that most sources were blogs and vendor posts rather than survey data.",
      },
      {
        speaker: "Jordan",
        kind: "verbatim",
        text: "I'd do a few toy projects [...] and then have a drawer that opens to the side that shows the conversation we had building that widget along with a coding file breakdown. Proving I can both code with AI and communicate what is happening to human leadership.",
      },
      {
        speaker: "Claude",
        kind: "summary",
        text: "Agreed with the drawer and suggested three changes: treat the game as the hook and the drawer as the product, curate the transcript instead of dumping it, and make the portfolio site itself the first logged project.",
      },
      {
        speaker: "Jordan",
        kind: "summary",
        text: "Chose a full-stack focus, the curated-plus-full drawer, and a separate repo per game. Asked Claude to pull background from LinkedIn and GitHub.",
      },
      {
        speaker: "Claude",
        kind: "summary",
        text: "Read both profiles, upgraded the framework, and built this first version: profile content, experience, project slots and the build-log drawer.",
      },
    ],
    files: [
      {
        path: "src/app/page.tsx",
        purpose: "The single page: intro, projects, experience, contact.",
      },
      {
        path: "src/components/BuildLogDrawer.tsx",
        purpose:
          "The side drawer you're reading. Three tabs, closes on Escape or backdrop click, returns focus to the button that opened it.",
      },
      {
        path: "src/content/build-logs.ts",
        purpose:
          "Types and data for build logs. Every project supplies one in this shape.",
      },
      {
        path: "src/content/profile.ts",
        purpose: "Name, summary, links, stack and work history.",
      },
      {
        path: "src/app/globals.css",
        purpose: "Color tokens for light and dark, wired into Tailwind.",
      },
    ],
  },
};
