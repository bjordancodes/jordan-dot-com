import { BuildLogDrawer } from "@/components/BuildLogDrawer";
import { Scenery } from "./Scenery";
import { buildLogs } from "@/content/build-logs";
import { before, experience, profile, projects } from "@/content/profile";
import { DesignNav } from "../DesignNav";

const siteLog = buildLogs["jordan-dot-com"];

/** One screen-tall section of the page, labelled like a game level. */
function Level({
  number,
  name,
  children,
}: {
  number: string;
  name: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-h-svh px-6 pb-[14svh] pt-[18svh]">
      <div className="mx-auto max-w-2xl space-y-6">
        <p className="tag">
          Level {number} · {name}
        </p>
        {children}
      </div>
    </section>
  );
}

export default function WorldDesign() {
  return (
    <>
      <Scenery />

      <main>
        <Level number="01" name="Hello">
          <h1 className="display display-xl">
            Jordan
            <br />
            Fjordbak
          </h1>
          <div className="card space-y-3">
            <p className="font-mono text-sm">
              {profile.role} · {profile.location}
            </p>
            <p className="text-lg leading-7">{profile.headline}</p>
            <p className="leading-7 text-muted">{profile.summary}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <BuildLogDrawer log={siteLog} label="See how this site was built" />
              <a className="btn btn-alt" href={profile.links.github}>
                GitHub
              </a>
              <a className="btn btn-alt" href={profile.links.linkedin}>
                LinkedIn
              </a>
            </div>
          </div>
        </Level>

        <Level number="02" name="Projects">
          <h2 className="display">Built in the open</h2>
          <p className="card text-lg leading-7">{projects.intro}</p>
          <div className="grid gap-6 sm:grid-cols-2">
            {projects.list.map((project) => (
              <article key={project.name} className="card space-y-3">
                <h3 className="font-display text-2xl">{project.name}</h3>
                <p className="leading-6">{project.blurb}</p>
                {project.hasBuildLog && (
                  <BuildLogDrawer log={siteLog} label="Open build log" />
                )}
              </article>
            ))}
          </div>
        </Level>

        <Level number="03" name="Experience">
          <h2 className="display">Eight years shipping</h2>
          {experience.map((role) => (
            <article key={role.company} className="card">
              <h3 className="font-display text-2xl">{role.company}</h3>
              <p className="mt-1 font-mono text-sm">
                {role.title} · {role.dates}
              </p>
              <p className="mt-3 leading-7 text-muted">{role.blurb}</p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-6">
                {role.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
          <div className="card space-y-4">
            <p className="leading-7">{before}</p>
            <ul className="flex flex-wrap gap-2">
              {profile.stack.map((tool) => (
                <li
                  key={tool}
                  className="rounded-full border-2 border-ink px-3 py-1 font-mono text-xs"
                >
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        </Level>

        <Level number="04" name="Contact">
          <h2 className="display">Player two?</h2>
          <div className="card space-y-4">
            <p className="text-lg leading-7">{profile.seeking}</p>
            <a className="btn" href={profile.links.linkedin}>
              Message me on LinkedIn
            </a>
          </div>
        </Level>
      </main>

      <DesignNav current="world" />
    </>
  );
}
