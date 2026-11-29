import { BuildLogDrawer } from "@/components/BuildLogDrawer";
import { buildLogs } from "@/content/build-logs";
import { before, experience, profile } from "@/content/profile";

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-mono text-xs uppercase tracking-widest text-muted">
      {children}
    </h2>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
      <header>
        <p className="font-mono text-sm text-muted">
          {profile.role} · {profile.location}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          {profile.name}
        </h1>
        <p className="mt-6 text-xl leading-8">{profile.headline}</p>
        <p className="mt-4 leading-7 text-muted">{profile.summary}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <BuildLogDrawer
            log={buildLogs["jordan-dot-com"]}
            label="See how this site was built"
          />
          <a
            href={profile.links.github}
            className="text-sm font-medium underline underline-offset-4"
          >
            GitHub
          </a>
          <a
            href={profile.links.linkedin}
            className="text-sm font-medium underline underline-offset-4"
          >
            LinkedIn
          </a>
        </div>
      </header>

      <main>
        <section className="mt-20" aria-labelledby="projects">
          <SectionHeading>
            <span id="projects">Built in the open</span>
          </SectionHeading>
          <p className="mt-3 leading-7 text-muted">
            Small projects built with an AI coding agent. Each one ships with
            its build log: the decisions, the conversation, and what every file
            does.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-line bg-surface p-6">
              <h3 className="font-semibold">This site</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Next.js, TypeScript and Tailwind. The first logged project.
              </p>
              <div className="mt-4">
                <BuildLogDrawer
                  log={buildLogs["jordan-dot-com"]}
                  label="Open build log"
                />
              </div>
            </article>
            <article className="rounded-2xl border border-dashed border-line p-6">
              <h3 className="font-semibold">First game</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                In progress. Playable here, with its own repository and build
                log.
              </p>
            </article>
          </div>
        </section>

        <section className="mt-20" aria-labelledby="experience">
          <SectionHeading>
            <span id="experience">Experience</span>
          </SectionHeading>
          <div className="mt-6 space-y-10">
            {experience.map((role) => (
              <article key={role.company}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-lg font-semibold">{role.company}</h3>
                  <p className="font-mono text-sm text-muted">{role.dates}</p>
                </div>
                <p className="text-sm font-medium">{role.title}</p>
                <p className="mt-2 leading-7 text-muted">{role.blurb}</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 marker:text-muted">
                  {role.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-8 leading-7 text-muted">{before}</p>
        </section>

        <section className="mt-20" aria-labelledby="stack">
          <SectionHeading>
            <span id="stack">Stack</span>
          </SectionHeading>
          <ul className="mt-4 flex flex-wrap gap-2">
            {profile.stack.map((s) => (
              <li
                key={s}
                className="rounded-full border border-line px-3 py-1 font-mono text-xs"
              >
                {s}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="mt-20 border-t border-line pt-8">
        <p className="leading-7">
          Looking for a senior individual contributor role, remote or in
          Dallas–Fort Worth.{" "}
          <a
            href={profile.links.linkedin}
            className="font-medium text-accent underline underline-offset-4"
          >
            Message me on LinkedIn
          </a>
          .
        </p>
      </footer>
    </div>
  );
}
