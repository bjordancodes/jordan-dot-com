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
repo. Four designs were built and one was cut; the fourth is still in the git
history.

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
| `npm run buildlog:check` | Validate the build-log data against the format and against git |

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
  buildlog/
    schema.ts           What a build log may contain; types and validation
    load.ts             Reads and validates the .buildlog folder
  content/
    profile.ts          My details, work history and project copy
scripts/
  buildlog/
    preserve.mjs        Keeps each session's typed text in a private archive
    preserve.sh         Finds Node and runs preserve.mjs from a Claude Code hook
    check.ts            Validates the build log against the format and git
.buildlog/
  config.json           Opts this repo in to having its sessions preserved
  *.json                This project's own build log
```

Two rules keep it simple:

- **Words live in data files** (`src/content` and `.buildlog`). Pages only lay
  them out, so all three designs always say the same thing.
- **Each design owns its look.** A design is one folder with one stylesheet,
  so removing the two that don't win is a matter of deleting two folders.

## How the scroll effects work

There is no scroll JavaScript. The effects use CSS scroll-driven animations
(`animation-timeline`), which tie an animation to how far you've scrolled
instead of to a clock.

Motion like this makes some people feel ill, so it is optional: if your device
is set to reduce motion, or your browser doesn't support these animations, you
get the same page held still.

## The build-log format

Every project keeps its own build log in a `.buildlog/` folder, as five JSON
files. Keeping it in the project's repo means it travels with the code and is
reviewed in the same pull requests.

| File | What it holds |
| --- | --- |
| `project.json` | What the project is: name, summary, stack, status |
| `process.json` | How it was built: working practices, phases, decisions, and excerpts of the conversation |
| `architecture.json` | The parts of the code, what each is for, and how they connect |
| `tours.json` | Guided walks through specific lines of code, each pinned to a commit |
| `migrations.json` | Each database change, in order, and why it was made |

Three rules:

- **Every piece of prose says who wrote it:** me, Claude, or Claude checked by
  me.
- **Excerpts are labelled.** `verbatim` is quoted from the session as typed;
  `summary` is condensed.
- **Tour stops are pinned to a commit**, so later edits can't shift a
  highlight onto the wrong lines.

The format is defined in [`src/buildlog/schema.ts`](src/buildlog/schema.ts).
The site validates the files when it builds, so a mistake fails the build
instead of reaching a page. To check them by hand, including that every
commit, file and line range they mention exists:

```bash
npm run buildlog:check
```

## How the working record is preserved

Claude Code deletes its transcripts after 30 days, and with them the reasoning
behind the code. A small script keeps the part worth keeping as I work, so
every decision in a build log can be traced to what was said at the time.

- **What it keeps:** what I typed, what Claude replied, which tools ran (names
  and counts) and which project files were edited.
- **What it never keeps:** tool output, file contents, or anything from a
  session outside a project that has opted in with a `.buildlog/config.json`
  file.
- **Where it goes:** a private archive that is never published. Build logs on
  this site are written from that archive, then read, redacted and approved by
  me before they are committed here.

The script is [`scripts/buildlog/preserve.mjs`](scripts/buildlog/preserve.mjs).
Claude Code runs it after every turn through a hook, and it can be run by hand
to back-fill a session:

```bash
npm run buildlog:preserve -- --transcript <session.jsonl> --project <name>
```

## What's next

1. A few small projects, each in its own repository with its own build log.
2. Pick one of the three designs and make it the real site.
3. Connect the domain.

## Built with

Next.js 16, React 19, TypeScript and Tailwind CSS 4.
