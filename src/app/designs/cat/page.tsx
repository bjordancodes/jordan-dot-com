import { Lilita_One } from "next/font/google";
import { experience, profile } from "@/content/profile";
import { DesignNav } from "../DesignNav";
import { Cat } from "./Cat";
import { CatDirector } from "./CatDirector";
import "./cat.css";

const display = Lilita_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
});

export default function CatDesign() {
  return (
    <div id="climb" className={`ctw ${display.variable}`}>
      <CatDirector scrollerId="climb-scroll" catId="climb-cat" shadowId="climb-shadow" />

      {/* The room: a tall scene behind the page. The camera follows the cat up. */}
      <div aria-hidden className="ctw-scene">
        <div className="ctw-world">
          <div className="ctw-floor" />
          <div className="ctw-baseboard" />
          <div className="ctw-rug" />
          <div className="ctw-lightpool" />
          <div className="ctw-floorshade" />
          <div className="ctw-frame" />

          <div className="ctw-window">
            <i className="ctw-stars" />
            <i className="ctw-sun" />
          </div>
          <div className="ctw-sill" />

          <div className="ctw-couch">
            <div className="ctw-couch-back" />
            <div className="ctw-couch-arm ctw-couch-arm-l" />
            <div className="ctw-couch-arm ctw-couch-arm-r" />
            <div className="ctw-couch-seat" />
            <div className="ctw-pillow ctw-pillow-l" />
            <div className="ctw-pillow ctw-pillow-r" />
          </div>

          <div className="ctw-plant">
            <i />
            <i />
            <i />
          </div>
          <div className="ctw-bowl" />

          <div className="ctw-strap ctw-strap-l" />
          <div className="ctw-strap ctw-strap-r" />
          <div className="ctw-hammock-back" />
          <div id="climb-shadow" className="ctw-catshadow" />
        </div>

        <div id="climb-cat" className="ctw-catpos">
          <Cat />
        </div>

        {/* In front of the cat: the near side of the hammock. */}
        <div className="ctw-world">
          <div className="ctw-hammock-front" />
        </div>

        {/* Over everything in the room: the color of the light, then paper grain. */}
        <div className="ctw-ambient" />
        <div className="ctw-grain" />
      </div>

      {/* The page. It starts at the bottom and reads upward. */}
      <div id="climb-scroll" className="ctw-scroll">
        <div className="ctw-spacer" />

        <section className="ctw-sec">
          <div className="ctw-inner">
            <p className="ctw-level">01 · Hello</p>
            <h1>
              <span>Jordan</span>
              <span>Fjordbak</span>
            </h1>
            <div className="ctw-card">
              <p className="ctw-meta">
                {profile.role} · {profile.location}
              </p>
              <p className="ctw-lede">{profile.headline}</p>
              <div className="ctw-actions">
                <a className="ctw-btn" href={profile.links.github}>
                  GitHub
                </a>
                <a className="ctw-btn ctw-btn-alt" href={profile.links.linkedin}>
                  LinkedIn
                </a>
              </div>
            </div>
            <p className="ctw-hint">↑ Scroll up to follow the cat</p>
          </div>
        </section>

        <section className="ctw-sec">
          <div className="ctw-inner">
            <p className="ctw-level">02 · Projects</p>
            <h2>Built in the open</h2>
            <div className="ctw-card">
              <p className="ctw-lede">
                Small projects built with an AI coding agent. Each ships with
                its build log: the decisions, the conversation, and what every
                file does.
              </p>
            </div>
            <div className="ctw-cards">
              <article className="ctw-card">
                <h3>This site</h3>
                <p>Next.js, TypeScript and Tailwind. The first logged project.</p>
                <span className="ctw-btn">Open build log →</span>
              </article>
              <article className="ctw-card">
                <h3>First game</h3>
                <p>In progress. Playable here, with its own repo and build log.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="ctw-sec">
          <div className="ctw-inner">
            <p className="ctw-level">03 · Experience</p>
            <h2>Eight years shipping</h2>
            {experience.map((role) => (
              <article key={role.company} className="ctw-card">
                <h3>{role.company}</h3>
                <p className="ctw-meta">
                  {role.title} · {role.dates}
                </p>
                <ul>
                  {role.points.slice(0, 3).map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="ctw-sec">
          <div className="ctw-inner">
            <p className="ctw-level">04 · Contact</p>
            <h2>Come say hi</h2>
            <div className="ctw-card">
              <p className="ctw-lede">
                Looking for a senior individual contributor role, remote or in
                Dallas–Fort Worth.
              </p>
              <div className="ctw-actions">
                <a className="ctw-btn" href={profile.links.linkedin}>
                  Message me on LinkedIn
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>

      <DesignNav current="cat" />
    </div>
  );
}
