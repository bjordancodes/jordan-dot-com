# jordan-dot-com

My portfolio site, built in the open. It will live at
[jordanfjordbak.com](https://jordanfjordbak.com) once it's ready; right now
it's a work in progress and isn't deployed.

I'm Jordan Fjordbak, a senior full-stack engineer in Dallas. I build this site
with [Claude Code](https://claude.com/claude-code), and the point of it is to
show how: every project here comes with a **build log** that lays out the
decisions that were made, who made them and why, excerpts of the conversation,
and what each file does.

## What's here today

The home page shows three candidate designs side by side in phone frames.
Each one is a real, scrollable page with the same content:

| Design | What happens when you scroll |
| --- | --- |
| **Gem** | Faceted shards drift past and a diagonal block of color wipes in for each section |
| **Bubble** | Glossy bubbles float up and each section's color grows in as a circle |
| **Side-scroller** | A game-style landscape slides sideways while the sky runs from sunrise to night |

The "See how this site is being built" button opens the build log for this
repo. It includes the part where I spent a long time on an animated cat and
then cut it. That work is still in the git history if you're curious.

## Run it

You need Node 20.9 or newer.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site locally with live reload |
| `npm run build` | Build the production version |
| `npm run lint` | Check the code with ESLint |

## How it's organised

```
src/
  app/
    page.tsx            Home: the three designs side by side
    layout.tsx          Fonts and page title
    globals.css         Colors and the shared card, button and label styles
    designs/
      DesignNav.tsx     The list of designs and the switcher bar on each one
      gem/              Gem design: page + stylesheet
      bubble/           Bubble design: page + stylesheet
      world/            Side-scroller design: page, scenery and stylesheet
  components/
    BuildLogDrawer.tsx  The side drawer that shows a build log
  content/
    profile.ts          My details, work history and project copy
    build-logs.ts       The build log for each project
scripts/
  buildlog/
    capture.mjs         Saves each session's typed text to a private archive
    capture.sh          Finds Node and runs capture.mjs from a Claude Code hook
.buildlog/
  config.json           Opts this repo in to capture
```

Two rules keep it simple:

- **Words live in `src/content`.** Pages only lay them out, so all three
  designs always say the same thing.
- **Each design owns its look.** A design is one folder with one stylesheet,
  so removing the two that don't win is a matter of deleting two folders.

## How the scroll effects work

There is no scroll JavaScript. The effects use CSS scroll-driven animations
(`animation-timeline`), which tie an animation to how far you've scrolled
instead of to a clock.

Motion like this makes some people feel ill, so it is optional: if your device
is set to reduce motion, or your browser doesn't support these animations, you
get the same page held still.

## Adding a build log

Add an entry to `buildLogs` in `src/content/build-logs.ts` and pass it to the
drawer:

```tsx
<BuildLogDrawer log={buildLogs["my-project"]} />
```

Entries marked `verbatim` are quoted from the working session as typed.
Entries marked `summary` are condensed. Nothing goes in unreviewed.

## How sessions are captured

Claude Code deletes its own transcripts after 30 days, so a small script saves
the part worth keeping as I work.

- **What it keeps:** what I typed, what Claude replied, which tools ran (names
  and counts) and which project files were edited.
- **What it never keeps:** tool output, file contents, or anything from a
  session outside a project that has opted in with a `.buildlog/config.json`
  file.
- **Where it goes:** a private archive that is never published. Build logs on
  this site are written from that archive, then read, redacted and approved by
  me before they are committed here.

The script is [`scripts/buildlog/capture.mjs`](scripts/buildlog/capture.mjs).
Claude Code runs it after every turn through a hook, and it can be run by hand
to back-fill a session:

```bash
npm run buildlog:capture -- --transcript <session.jsonl> --project <name>
```

## What's next

1. A few small projects, each in its own repository with its own build log.
2. Pick one of the three designs and make it the real site.
3. Connect the domain.

## Built with

Next.js 16, React 19, TypeScript and Tailwind CSS 4.
