import type { CSSProperties } from "react";
import { Fredoka } from "next/font/google";
import { experience, profile } from "@/content/profile";
import { DesignNav } from "../DesignNav";
import "./bubble.css";

const display = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-display",
});

function Bubble(p: {
  color: string;
  top: string;
  left: string;
  size: string;
  /** How far it floats up while on screen, in % of viewport height. */
  speed: number;
}) {
  return (
    <span
      aria-hidden
      className="bub-bubble"
      style={
        {
          top: p.top,
          left: p.left,
          width: p.size,
          "--c": p.color,
          "--speed": p.speed,
        } as CSSProperties
      }
    />
  );
}

export default function BubbleDesign() {
  return (
    <div className={`bub ${display.variable}`}>
      <div aria-hidden className="bub-bg bub-c1" />
      <div aria-hidden className="bub-bg bub-c2" />
      <div aria-hidden className="bub-bg bub-c3" />
      <div aria-hidden className="bub-bg bub-c4" />

      <section className="bub-sec bub-c1">
        <Bubble color="#ffd84d" top="4%" left="62%" size="46vmin" speed={30} />
        <Bubble color="#6fd3ff" top="60%" left="-14%" size="38vmin" speed={55} />
        <Bubble color="#ffffff" top="72%" left="70%" size="20vmin" speed={80} />
        <Bubble color="#8f6bff" top="40%" left="84%" size="12vmin" speed={110} />
        <div className="bub-inner">
          <p className="bub-pill">
            {profile.role} · {profile.location}
          </p>
          <h1>
            Hi, I&rsquo;m <span>Jordan</span>
          </h1>
          <p className="bub-lede">{profile.headline}</p>
          <div className="bub-actions">
            <a className="bub-btn" href={profile.links.github}>
              GitHub
            </a>
            <a className="bub-btn bub-btn-alt" href={profile.links.linkedin}>
              LinkedIn
            </a>
          </div>
        </div>
      </section>

      <section className="bub-sec bub-c2">
        <Bubble color="#ff7ab8" top="-4%" left="-12%" size="40vmin" speed={45} />
        <Bubble color="#6ee7b0" top="66%" left="68%" size="44vmin" speed={28} />
        <Bubble color="#ffffff" top="30%" left="80%" size="14vmin" speed={95} />
        <div className="bub-inner">
          <p className="bub-pill">Projects</p>
          <h2>Built in the open</h2>
          <p className="bub-lede">
            Small projects built with an AI coding agent. Each ships with its
            build log: the decisions, the conversation, and what every file
            does.
          </p>
          <div className="bub-cards">
            <article className="bub-card">
              <h3>This site</h3>
              <p>Next.js, TypeScript and Tailwind. The first logged project.</p>
              <span className="bub-btn">Open build log →</span>
            </article>
            <article className="bub-card">
              <h3>First game</h3>
              <p>In progress. Playable here, with its own repo and build log.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="bub-sec bub-c3">
        <Bubble color="#ffd84d" top="0%" left="70%" size="36vmin" speed={40} />
        <Bubble color="#ff7ab8" top="52%" left="-16%" size="42vmin" speed={26} />
        <Bubble color="#ffffff" top="86%" left="74%" size="18vmin" speed={85} />
        <div className="bub-inner">
          <p className="bub-pill">Experience</p>
          <h2>Eight years shipping</h2>
          {experience.map((role) => (
            <article key={role.company} className="bub-card bub-role">
              <h3>{role.company}</h3>
              <p className="bub-meta">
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

      <section className="bub-sec bub-c4">
        <Bubble color="#6fd3ff" top="-2%" left="-10%" size="44vmin" speed={34} />
        <Bubble color="#8f6bff" top="58%" left="64%" size="46vmin" speed={22} />
        <Bubble color="#ffffff" top="36%" left="82%" size="12vmin" speed={100} />
        <div className="bub-inner">
          <p className="bub-pill">Contact</p>
          <h2>Say hello</h2>
          <p className="bub-lede">
            Looking for a senior individual contributor role, remote or in
            Dallas–Fort Worth.
          </p>
          <div className="bub-actions">
            <a className="bub-btn" href={profile.links.linkedin}>
              Message me on LinkedIn
            </a>
          </div>
        </div>
      </section>

      <DesignNav current="bubble" />
    </div>
  );
}
