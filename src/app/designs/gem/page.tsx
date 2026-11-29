import type { CSSProperties } from "react";
import { Unbounded } from "next/font/google";
import { experience, profile } from "@/content/profile";
import { DesignNav } from "../DesignNav";
import "./gem.css";

const display = Unbounded({
  subsets: ["latin"],
  weight: ["500", "800"],
  variable: "--font-display",
});

const SHAPES = {
  kite: "polygon(50% 0, 100% 38%, 62% 100%, 0 55%)",
  blade: "polygon(20% 0, 100% 25%, 45% 100%, 0 70%)",
  tri: "polygon(0 15%, 100% 0, 60% 100%)",
  cut: "polygon(30% 0, 80% 8%, 100% 55%, 62% 100%, 12% 85%, 0 35%)",
};

function Shard(p: {
  shape: keyof typeof SHAPES;
  color: string;
  top: string;
  left: string;
  size: string;
  /** How far it travels while on screen, in % of viewport height. */
  speed: number;
  turn: number;
  from?: number;
}) {
  return (
    <span
      aria-hidden
      className="gem-shard"
      style={
        {
          top: p.top,
          left: p.left,
          width: p.size,
          clipPath: SHAPES[p.shape],
          "--c": p.color,
          "--speed": p.speed,
          "--turn": p.turn,
          "--from": `${p.from ?? 30}deg`,
        } as CSSProperties
      }
    />
  );
}

export default function GemDesign() {
  return (
    <div className={`gem ${display.variable}`}>
      <div aria-hidden className="gem-bg gem-c1" />
      <div aria-hidden className="gem-bg gem-c2" />
      <div aria-hidden className="gem-bg gem-c3" />
      <div aria-hidden className="gem-bg gem-c4" />

      <section className="gem-sec gem-c1">
        <Shard shape="cut" color="#ff2e93" top="6%" left="58%" size="62vmin" speed={34} turn={14} />
        <Shard shape="blade" color="#19e3b1" top="58%" left="-18%" size="48vmin" speed={18} turn={-10} from={120} />
        <Shard shape="tri" color="#ffc21a" top="74%" left="62%" size="30vmin" speed={52} turn={22} from={200} />
        <div className="gem-inner">
          <p className="gem-label">
            {profile.role} · {profile.location}
          </p>
          <h1>
            <span>Jordan</span>
            <span>Fjordbak</span>
          </h1>
          <p className="gem-lede">{profile.headline}</p>
          <div className="gem-actions">
            <a className="gem-btn" href={profile.links.github}>
              GitHub
            </a>
            <a className="gem-btn gem-btn-ghost" href={profile.links.linkedin}>
              LinkedIn
            </a>
          </div>
        </div>
      </section>

      <section className="gem-sec gem-c2">
        <Shard shape="kite" color="#6a2bff" top="-6%" left="-14%" size="50vmin" speed={40} turn={-16} />
        <Shard shape="cut" color="#ffc21a" top="62%" left="66%" size="44vmin" speed={22} turn={12} from={90} />
        <div className="gem-inner">
          <p className="gem-label">01 · Projects</p>
          <h2>Built in the open</h2>
          <p className="gem-lede">
            Small projects built with an AI coding agent. Each ships with its
            build log: the decisions, the conversation, and what every file
            does.
          </p>
          <div className="gem-cards">
            <article className="gem-card">
              <h3>This site</h3>
              <p>Next.js, TypeScript and Tailwind. The first logged project.</p>
              <span className="gem-btn">Open build log →</span>
            </article>
            <article className="gem-card">
              <h3>First game</h3>
              <p>In progress. Playable here, with its own repo and build log.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="gem-sec gem-c3">
        <Shard shape="blade" color="#ff2e93" top="2%" left="64%" size="46vmin" speed={30} turn={18} from={60} />
        <Shard shape="tri" color="#6a2bff" top="48%" left="-16%" size="40vmin" speed={48} turn={-20} />
        <Shard shape="kite" color="#ffffff" top="84%" left="70%" size="26vmin" speed={16} turn={10} from={150} />
        <div className="gem-inner">
          <p className="gem-label">02 · Experience</p>
          <h2>Eight years shipping</h2>
          {experience.map((role) => (
            <article key={role.company} className="gem-role">
              <h3>{role.company}</h3>
              <p className="gem-meta">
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

      <section className="gem-sec gem-c4">
        <Shard shape="cut" color="#6a2bff" top="-4%" left="-12%" size="54vmin" speed={36} turn={12} from={100} />
        <Shard shape="blade" color="#19e3b1" top="60%" left="60%" size="50vmin" speed={24} turn={-14} />
        <div className="gem-inner">
          <p className="gem-label">03 · Contact</p>
          <h2>Let&rsquo;s talk</h2>
          <p className="gem-lede">
            Looking for a senior individual contributor role, remote or in
            Dallas–Fort Worth.
          </p>
          <div className="gem-actions">
            <a className="gem-btn" href={profile.links.linkedin}>
              Message me on LinkedIn
            </a>
          </div>
        </div>
      </section>

      <DesignNav current="gem" />
    </div>
  );
}
