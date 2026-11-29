"use client";

import { useEffect } from "react";
import { standPose } from "./catPose";

/**
 * Directs the cat. Scrolling only decides where he should be (floor, seat,
 * couch back or hammock); he then plays his own timed moves to get there:
 * stand up, turn around, walk to the edge, crouch, jump, land, sit, curl up.
 *
 * Each frame this writes a handful of CSS custom properties onto the cat's
 * wrapper; cat-model.css turns those numbers into the drawing.
 */

type Pose = "stand" | "sit" | "front" | "back" | "curl";
type Point = [x: number, y: number];

/** Where he rests on each level: height, x position and which way he faces. */
const LEVELS = [
  { y: 0, rest: -6, face: 1 }, // floor, facing his bowl
  { y: 45, rest: 24, face: 1 }, // couch seat
  { y: 88, rest: 50, face: -1 }, // top of the couch back
  { y: 133, rest: 20, face: -1 }, // hammock
];

/** JUMPS[i] joins level i (point `low`) and level i + 1 (point `high`). */
const JUMPS: { low: Point; high: Point }[] = [
  { low: [4, 0], high: [24, 45] },
  { low: [30, 45], high: [48, 88] },
  { low: [55, 88], high: [20, 133] },
];

const WALK_SPEED = 34; // room units (about cm) per second
const STRIDE = 13; // distance covered by one full walk cycle

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const linear = (t: number) => t;
const easeIn = (t: number) => t * t;
const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
/** Overshoots a little before settling, for springy landings. */
const easeOutBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

export function CatDirector({
  scrollerId,
  catId,
  shadowId,
}: {
  scrollerId: string;
  catId: string;
  /** The shadow he casts on whatever he is standing on or jumping over. */
  shadowId: string;
}) {
  useEffect(() => {
    const scroller = document.getElementById(scrollerId);
    const el = document.getElementById(catId);
    const shadow = document.getElementById(shadowId);
    if (!scroller || !el) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alive = true;
    let wake: (() => void) | null = null;

    const s = {
      level: 0,
      x: LEVELS[0].rest,
      y: 0,
      ground: 0, // height of the surface under him
      face: 1,
      pose: "sit" as Pose,
      sx: 1, // squash and stretch
      sy: 1,
      phase: 0, // where he is in the walk cycle
      walk: 0, // 0 = standing still, 1 = walking
      air: 0,
      gather: 0, // hind legs pulled under him mid-jump
      crouch: 0,
      tilt: 0,
    };

    const render = () => {
      const set = (name: string, value: number) =>
        el.style.setProperty(name, String(Math.round(value * 1000) / 1000));
      set("--cx", s.x);
      set("--cy", s.y);
      set("--face", s.face);
      set("--sx", s.sx);
      set("--sy", s.sy);
      set("--sit", s.pose === "sit" ? 1 : 0);
      set("--front", s.pose === "front" ? 1 : 0);
      set("--back", s.pose === "back" ? 1 : 0);
      set("--curl", s.pose === "curl" ? 1 : 0);
      set("--tilt", s.tilt);
      if (shadow) {
        shadow.style.setProperty("--cx", String(s.x));
        shadow.style.setProperty("--gy", String(s.ground));
        shadow.style.setProperty("--alt", String(Math.max(0, s.y - s.ground)));
      }
      // The standing drawing is a skeleton: work out every joint for this frame.
      if (s.pose === "stand") {
        const joints = standPose(s);
        for (const name in joints) el.style.setProperty(name, String(joints[name]));
      }
    };

    /** What the scroll position is asking for. */
    const goal = () => {
      const max = scroller.scrollHeight - scroller.clientHeight;
      const p = max > 0 ? clamp(-scroller.scrollTop / max, 0, 1) : 0;
      return {
        level: p < 0.16 ? 0 : p < 0.44 ? 1 : p < 0.68 ? 2 : 3,
        curl: p > 0.9,
      };
    };

    /** Runs `step` from 0 to 1 over `ms`. Moves play faster when he is far behind. */
    const tween = (ms: number, step: (t: number) => void, ease = easeInOut) =>
      new Promise<void>((resolve) => {
        if (reduceMotion || !alive) {
          step(1);
          render();
          resolve();
          return;
        }
        const duration = ms * (Math.abs(goal().level - s.level) > 1 ? 0.6 : 1);
        const start = performance.now();
        const tick = (now: number) => {
          if (!alive) return resolve();
          const t = clamp((now - start) / duration, 0, 1);
          step(ease(t));
          render();
          if (t < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });

    /** Waits, but returns early (false) as soon as the reader scrolls. */
    const rest = (ms: number) =>
      new Promise<boolean>((resolve) => {
        const timer = setTimeout(() => finish(true), ms);
        const finish = (timedOut: boolean) => {
          clearTimeout(timer);
          wake = null;
          resolve(timedOut);
        };
        wake = () => finish(false);
      });

    /** Squeeze thin, swap to another drawing, widen again: one beat of a turn. */
    const flipTo = async (pose: Pose, face: number, ms = 100) => {
      await tween(ms, (t) => (s.sx = lerp(1, 0.58, t)), easeIn);
      s.pose = pose;
      s.face = face;
      await tween(ms * 1.1, (t) => (s.sx = lerp(0.58, 1, t)), easeOut);
    };

    /** Turn around through a front-facing drawing. */
    const turnTo = async (face: number) => {
      if (face === 0 || face === s.face) return;
      const base = s.pose;
      await flipTo("front", s.face, 95);
      await flipTo(base, face, 95);
    };

    const uncurl = async () => {
      // A long stretch before getting up.
      await tween(280, (t) => {
        s.sx = lerp(1, 1.14, t);
        s.sy = lerp(1, 0.88, t);
      });
      await tween(170, (t) => {
        s.sx = lerp(1.14, 1, t);
        s.sy = lerp(0.88, 1, t);
      });
      s.pose = "sit";
      await tween(170, (t) => (s.sy = lerp(0.9, 1, t)), easeOutBack);
    };

    const standUp = async () => {
      if (s.pose === "curl") await uncurl();
      if (s.pose !== "sit") return;
      await tween(90, (t) => (s.sy = lerp(1, 0.93, t)));
      s.pose = "stand";
      // Rise out of a crouch: his legs unfold and his back straightens.
      await tween(220, (t) => {
        s.crouch = lerp(0.7, 0, t);
        s.sy = lerp(0.93, 1, t);
      });
    };

    const sitDown = async () => {
      if (s.pose !== "stand") return;
      await tween(160, (t) => (s.crouch = t * 0.7));
      s.pose = "sit";
      s.crouch = 0;
      await tween(180, (t) => (s.sy = lerp(0.9, 1, t)), easeOutBack);
    };

    const walkTo = async (x: number) => {
      const dx = x - s.x;
      const dist = Math.abs(dx);
      if (dist < 1.5) {
        s.x = x;
        return;
      }
      await turnTo(Math.sign(dx));
      const x0 = s.x;
      const phase0 = s.phase;
      await tween(
        (dist / WALK_SPEED) * 1000,
        (t) => {
          s.x = x0 + dx * t;
          s.phase = phase0 + (dist * t) / STRIDE;
          // Ease the stride in and out so he doesn't start or stop mid-kick.
          s.walk = Math.min(1, t * 6, (1 - t) * 6);
        },
        linear,
      );
      s.walk = 0;
    };

    const jumpTo = async ([x1, y1]: Point) => {
      const x0 = s.x;
      const y0 = s.y;
      const goingUp = y1 > y0;
      await turnTo(Math.sign(x1 - x0));

      // Wind up.
      await tween(
        160,
        (t) => {
          s.crouch = t;
          s.sy = lerp(1, 0.9, t);
          s.sx = lerp(1, 1.06, t);
        },
        easeOut,
      );

      // Flight: a straight line between the two perches plus an arc on top.
      const arc = goingUp ? 16 : 7;
      await tween(
        goingUp ? 580 : 500,
        (t) => {
          s.x = lerp(x0, x1, t);
          s.y = lerp(y0, y1, t) + arc * 4 * t * (1 - t);
          s.ground = t < 0.5 ? y0 : y1; // his shadow hops to the new surface halfway
          // Point his nose along the path: up on the way up, down on the way down.
          const rise = y1 - y0 + arc * 4 * (1 - 2 * t);
          const run = Math.abs(x1 - x0) + 20;
          const pitch = clamp((Math.atan2(rise, run) * 180) / Math.PI, -55, 55) * 0.8;
          s.tilt = -pitch * Math.min(1, t * 5);
          const stretch = Math.min(1, t * 6, (1 - t) * 6);
          s.air = stretch;
          // Late in the jump his hind legs swing forward under him to land.
          const late = clamp((t - (goingUp ? 0.45 : 0.6)) / 0.4, 0, 1);
          s.gather = late * late * (3 - 2 * late) * (goingUp ? 1 : 0.6);
          s.crouch = 1 - Math.min(1, t * 6);
          s.sx = lerp(1, 1.1, stretch);
          s.sy = lerp(1, 0.93, stretch);
        },
        linear,
      );
      s.x = x1;
      s.y = y1;
      s.ground = y1;
      s.air = 0;
      s.gather = 0;

      // Land: level out, sink into the legs, spring back.
      const tilt0 = s.tilt;
      await tween(
        90,
        (t) => {
          s.tilt = lerp(tilt0, 0, t);
          s.crouch = lerp(0.3, 1, t);
          s.sy = lerp(1, 0.86, t);
          s.sx = lerp(1, 1.08, t);
        },
        easeOut,
      );
      await tween(
        220,
        (t) => {
          s.crouch = 1 - t;
          s.sy = lerp(0.86, 1, t);
          s.sx = lerp(1.08, 1, t);
        },
        easeOutBack,
      );
      s.crouch = 0;
    };

    /** Walk to this level's resting spot, face the right way, sit. */
    const settle = async () => {
      const spot = LEVELS[s.level];
      await walkTo(spot.rest);
      await turnTo(spot.face);
      await sitDown();
    };

    /** Circle once, the way cats do, then flop into a curl. */
    const curlUp = async () => {
      const face = s.face;
      await flipTo("back", face, 110);
      await flipTo("sit", -face, 110);
      await flipTo("front", -face, 110);
      await flipTo("sit", face, 110);
      await tween(110, (t) => (s.sy = lerp(1, 0.8, t)), easeIn);
      s.pose = "curl";
      await tween(260, (t) => (s.sy = lerp(0.8, 1, t)), easeOutBack);
    };

    /** While resting: turn to look out at the reader for a moment. */
    const glance = async () => {
      const face = s.face;
      await flipTo("front", face, 120);
      await rest(1100);
      await flipTo("sit", face, 120);
    };

    const run = async () => {
      render();
      while (alive) {
        const want = goal();
        if (want.level !== s.level) {
          await standUp();
          const goingUp = want.level > s.level;
          const jump = JUMPS[goingUp ? s.level : s.level - 1];
          await walkTo((goingUp ? jump.low : jump.high)[0]);
          await jumpTo(goingUp ? jump.high : jump.low);
          s.level += goingUp ? 1 : -1;
        } else if (s.pose === "stand") {
          await settle();
        } else if (want.curl && s.level === 3 && s.pose === "sit") {
          await curlUp();
        } else if (!want.curl && s.pose === "curl") {
          await uncurl();
        } else {
          const undisturbed = await rest(3500 + Math.random() * 3500);
          if (alive && undisturbed && !reduceMotion && s.pose === "sit") await glance();
        }
      }
    };

    const onScroll = () => wake?.();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    run();

    return () => {
      alive = false;
      scroller.removeEventListener("scroll", onScroll);
      wake?.();
    };
  }, [scrollerId, catId, shadowId]);

  return null;
}
