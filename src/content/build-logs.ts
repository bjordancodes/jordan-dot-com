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

/** Everything the build-log drawer shows for one project. */
export type BuildLog = {
  project: string;
  tool: string;
  date: string;
  overview: string;
  decisions: Decision[];
  transcript: TranscriptEntry[];
  files: FileNote[];
};

/** Build logs by project. Each game repository will add its own entry here. */
export const buildLogs: Record<string, BuildLog> = {
  "jordan-dot-com": {
    project: "This site",
    tool: "Claude Code",
    date: "November 2026",
    overview:
      "Session one: research what recruiters look for, stand up the site and this drawer, mock up three designs, spend too long on an animated cat, and cut it.",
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
        what: "The drawer leads with annotated decisions. The conversation sits behind a second tab.",
        why: "Claude pointed out a raw log won't get read. Jordan chose curated-plus-full so a reviewer can skim the judgment calls and still check them against the session.",
      },
      {
        title: "Upgrade Next.js before anything else",
        by: "Claude",
        what: "The scaffold was on Next 15.2.4. Moved to 16.4.6 and cleared the dependency audit before writing features.",
        why: "npm audit flagged the old version as critical. Shipping a portfolio on a vulnerable framework would undercut the point of it.",
      },
      {
        title: "Three designs as working pages, not pictures",
        by: "Jordan",
        what: "Asked for three directions built as real, scrollable pages: gem shards, bubbles, and a side-scrolling landscape.",
        why: "Scroll effects can't be judged from a screenshot. Seeing them side by side at phone size made the choice concrete.",
      },
      {
        title: "Scroll effects in CSS, not JavaScript",
        by: "Claude",
        what: "The color wipes and parallax use CSS scroll-driven animations, with a still version for browsers that lack them and for readers who ask for reduced motion.",
        why: "Less code to ship and maintain, and motion that makes some people ill has to be optional.",
      },
      {
        title: "Cut the animated cat",
        by: "Jordan",
        what: "The third design became a cat climbing from the floor to a window hammock. It grew a jointed skeleton, a JavaScript director, lighting, textures and a fur filter. Jordan then cut it and went back to the landscape.",
        why: "It was never going to look as good as it needed to, and more hours would not have changed that. The work is in the git history.",
      },
      {
        title: "Content lives in typed data files",
        by: "Claude",
        what: "Profile, experience, project copy and build logs are plain TypeScript objects, separate from the pages that render them.",
        why: "Three mockups show the same content, so it is written once. Each game repo will add a build log in the same shape.",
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
        kind: "verbatim",
        text: "Are any of these designs plagiarised from another developer? Can you explain where they came from to me?",
      },
      {
        speaker: "Claude",
        kind: "summary",
        text: "Said the code was written in the session and not copied, listed the common conventions each design borrows, named the best-known earlier example of a game-style portfolio, and said it could not rule out that something similar exists.",
      },
      {
        speaker: "Claude",
        kind: "summary",
        text: "After adding lighting and textures to the cat scene, reported that its own first version had dropped animation to about 10 frames a second, found the cause (the cat's shadow was forcing the room to repaint) and fixed it before handing over.",
      },
      {
        speaker: "Jordan",
        kind: "verbatim",
        text: "ehh, it's not worth it. The cat idea will not ever be as pretty as I need it to be. Go back to our \"world\" version.",
      },
    ],
    files: [
      {
        path: "src/app/page.tsx",
        purpose: "Home, for now: the three candidate designs side by side in phone frames.",
      },
      {
        path: "src/app/designs/",
        purpose:
          "One folder per design (gem, bubble, world). Each is a full page with its own stylesheet, plus a small switcher bar shared by all three.",
      },
      {
        path: "src/app/designs/world/scenery.css",
        purpose:
          "The side-scroller's sky, sun, clouds and hills, all animated by scroll position in CSS.",
      },
      {
        path: "src/components/BuildLogDrawer.tsx",
        purpose:
          "The side drawer you're reading. Three tabs, closes on Escape or a click outside, returns focus to the button that opened it.",
      },
      {
        path: "src/content/build-logs.ts",
        purpose: "Types and data for build logs. Every project supplies one in this shape.",
      },
      {
        path: "src/content/profile.ts",
        purpose: "Name, summary, links, stack, project copy and work history.",
      },
      {
        path: "src/app/globals.css",
        purpose: "Colors, fonts and the shared card, button and label styles.",
      },
    ],
  },
};
