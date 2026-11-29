/**
 * The standing cat's skeleton. Given a few high-level numbers (where he is in
 * his walk, how crouched he is, whether he is in the air) this works out every
 * joint angle and returns them as CSS custom properties for cat-model.css.
 *
 * Coordinates are in the model's em units inside the cat's 40 x 31 box:
 * x runs left to right (he faces right), y runs DOWN from the ground, so a
 * point 13em above the ground has y = -13. Angles are CSS rotations in
 * degrees (clockwise positive). A limb segment at angle 0 hangs straight
 * down; a spine segment at angle 0 points straight ahead.
 *
 * The spine is three masses in a chain: hips -> belly -> chest, then neck and
 * head. Legs are solved backwards from where each paw should be (inverse
 * kinematics), so paws stay planted while the body moves above them.
 */

export type StandInput = {
  /** Walk cycle position; one whole number per full cycle of all four legs. */
  phase: number;
  /** 0 = standing still, 1 = walking. */
  walk: number;
  /** 0..1: hips and chest lowered, back rounded, legs folded. */
  crouch: number;
  /** 0..1: paws leave the ground and the legs reach out. */
  air: number;
  /** 0..1, in the air: hind legs pulled forward under the body, back rounded. */
  gather: number;
};

type Point = [x: number, y: number];
type Bones = { l1: number; l2: number; l3: number };

const RAD = Math.PI / 180;

// Bone lengths. These must match the joint offsets in cat-model.css.
const HIND: Bones = { l1: 5.6, l2: 6.2, l3: 3.8 }; // thigh, shin, foot (heel to toes)
const FORE: Bones = { l1: 5, l2: 6.2, l3: 2.4 }; // upper arm, forearm, paw
const LUMBAR = 8.5; // hips to mid-back
const HIP: Point = [10.5, -14.5]; // centre of the hips when standing
const REST_ARCH = 4; // the slight natural rise of a relaxed back, in degrees

const STRIDE = 6.5; // how far a planted paw travels under the body
const DUTY = 0.7; // share of the cycle each paw spends on the ground
const PAW_HEIGHT = 1; // a planted paw's pivot sits this far above the ground

type LegKey = "bn" | "fn" | "bf" | "ff";
/** Each leg's start in the cycle: back-near, front-near, back-far, front-far. */
const LEGS: { key: LegKey; hind: boolean; offset: number; joint: Point }[] = [
  { key: "bn", hind: true, offset: 0, joint: [0.5, 1.5] },
  { key: "fn", hind: false, offset: 0.25, joint: [8.5, 1.5] },
  { key: "bf", hind: true, offset: 0.5, joint: [2.2, 1.2] },
  { key: "ff", hind: false, offset: 0.75, joint: [9.8, 1.2] },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPoint = (a: Point, b: Point, t: number): Point => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const frac = (v: number) => v - Math.floor(v);
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Unit vector for a limb segment at this angle. */
const limbDir = (deg: number): Point => [-Math.sin(deg * RAD), Math.cos(deg * RAD)];
/** The limb angle that points along this vector. */
const limbAngle = (x: number, y: number) => Math.atan2(-x, y) / RAD;
/** Rotate a point by a spine angle. */
const turn = ([x, y]: Point, deg: number): Point => {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return [x * c - y * s, x * s + y * c];
};
const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];

/**
 * Solve one leg: given the top joint, where the toes should be and the angle
 * of the last segment, return the absolute angle of each of the three bones.
 * `bend` is -1 for a knee that points forward, +1 for an elbow that points back.
 */
function solveLeg(joint: Point, toes: Point, lastAngle: number, bones: Bones, bend: number) {
  const [fx, fy] = limbDir(lastAngle);
  const ankle: Point = [toes[0] - bones.l3 * fx, toes[1] - bones.l3 * fy];
  const dx = ankle[0] - joint[0];
  const dy = ankle[1] - joint[1];
  const reach = clamp(Math.hypot(dx, dy), Math.abs(bones.l1 - bones.l2) + 0.05, bones.l1 + bones.l2 - 0.05);
  const inner =
    Math.acos(clamp((bones.l1 ** 2 + reach ** 2 - bones.l2 ** 2) / (2 * bones.l1 * reach), -1, 1)) / RAD;
  const upper = limbAngle(dx, dy) + bend * inner;
  const [ux, uy] = limbDir(upper);
  const mid: Point = [joint[0] + bones.l1 * ux, joint[1] + bones.l1 * uy];
  const lower = limbAngle(ankle[0] - mid[0], ankle[1] - mid[1]);
  return [upper, lower, lastAngle] as const;
}

export function standPose(p: StandInput): Record<string, number> {
  const cycle = p.phase * Math.PI * 2;
  const out: Record<string, number> = {};

  // ---- Spine ----
  // Hips and chest each dip twice per cycle, half a step apart.
  const hipBob = 0.35 * Math.cos(cycle * 2) * p.walk;
  const arch =
    REST_ARCH +
    14 * p.crouch + // rounded when crouched
    p.air * lerp(-12, 16, p.gather) + // stretched long in flight, rounded when gathering
    2 * Math.sin(cycle * 2 + 1) * p.walk;
  const pitch = 3 * p.crouch + 1.5 * Math.sin(cycle * 2 + 2.2) * p.walk; // + lowers the chest

  const hip: Point = [HIP[0] - 0.8 * p.crouch, HIP[1] + 3.2 * p.crouch + hipBob];
  const lumbar = -arch + pitch; // rises toward the middle of the back
  const thorax = arch + pitch; // falls toward the shoulders
  const midBack = add(hip, turn([LUMBAR, 0], lumbar));
  const neck = thorax * 0.4;

  out["--hdx"] = hip[0] - HIP[0];
  out["--hdy"] = hip[1] - HIP[1];
  out["--s1"] = lumbar;
  out["--s2"] = thorax - lumbar;
  out["--s3"] = neck - thorax;
  out["--hd"] = -neck; // keep the head level whatever the back is doing
  out["--tl"] = 8 * Math.sin(cycle) * p.walk + 18 * p.air - 10 * p.crouch;

  // Where the shoulders sit when he stands relaxed: front paws plant under here.
  const restMid = add(HIP, turn([LUMBAR, 0], -REST_ARCH));

  // ---- Legs ----
  for (const leg of LEGS) {
    const bones = leg.hind ? HIND : FORE;
    const joint = leg.hind ? add(hip, leg.joint) : add(midBack, turn(leg.joint, thorax));
    const home = leg.hind
      ? HIP[0] + leg.joint[0] - 0.6
      : add(restMid, turn(leg.joint, REST_ARCH))[0] + 0.3;

    // On the ground: planted and sliding back for most of the cycle, then
    // lifted, tucked and swung forward.
    const u = frac(p.phase + leg.offset);
    let slide: number;
    let lift = 0;
    if (u < DUTY) {
      slide = lerp(STRIDE / 2, -STRIDE / 2, u / DUTY);
      // The shoulder blade rides up as the near front leg takes weight.
      if (leg.key === "fn") out["--shn"] = Math.sin((Math.PI * u) / DUTY) * p.walk;
    } else {
      const v = (u - DUTY) / (1 - DUTY);
      slide = lerp(-STRIDE / 2, STRIDE / 2, smooth(v));
      lift = Math.sin(Math.PI * v);
      if (leg.key === "fn") out["--shn"] = 0;
    }
    const planted: Point = [home + slide * p.walk, -PAW_HEIGHT - lift * (leg.hind ? 1.6 : 2) * p.walk];
    const plantedAngle = (leg.hind ? -18 : -6) + lift * p.walk * (leg.hind ? 38 : 55);

    // In the air: front legs reach ahead; hind legs trail, then gather under him.
    const flying: Point = leg.hind
      ? add(joint, lerpPoint([-7, 8.6], [2.5, 7], p.gather))
      : add(joint, [7.2, 6.2]);
    const flyingAngle = leg.hind ? lerp(25, -10, p.gather) : -35;

    const toes = lerpPoint(planted, flying, p.air);
    const lastAngle = lerp(plantedAngle, flyingAngle, p.air);
    const [upper, lower, last] = solveLeg(joint, toes, lastAngle, bones, leg.hind ? -1 : 1);

    // CSS nests each bone inside the one above, so it needs relative angles.
    out[`--${leg.key}1`] = upper - (leg.hind ? 0 : thorax);
    out[`--${leg.key}2`] = lower - upper;
    out[`--${leg.key}3`] = last - lower;
  }

  for (const key in out) out[key] = Math.round(out[key] * 100) / 100;
  return out;
}
