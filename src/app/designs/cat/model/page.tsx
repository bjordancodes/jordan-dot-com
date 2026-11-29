import type { CSSProperties } from "react";
import { Cat } from "../Cat";
import { standPose } from "../catPose";

const still = { phase: 0, walk: 0, crouch: 0, air: 0, gather: 0 };
const standing = (overrides: Partial<typeof still>, tilt = 0) => ({
  "--sit": 0,
  "--tilt": tilt,
  ...standPose({ ...still, ...overrides }),
});

const poses: { name: string; vars: Record<string, number> }[] = [
  { name: "Standing", vars: standing({}) },
  { name: "Walk, step 1", vars: standing({ walk: 1, phase: 0.05 }) },
  { name: "Walk, step 2", vars: standing({ walk: 1, phase: 0.3 }) },
  { name: "Walk, step 3", vars: standing({ walk: 1, phase: 0.55 }) },
  { name: "Walk, step 4", vars: standing({ walk: 1, phase: 0.8 }) },
  { name: "Crouch", vars: standing({ crouch: 1 }) },
  { name: "Jump: stretch", vars: standing({ air: 1 }, -35) },
  { name: "Jump: gather", vars: standing({ air: 1, gather: 1 }, 10) },
  { name: "Drop: front feet first", vars: standing({ air: 1, gather: 0.4 }, 38) },
  { name: "Sitting", vars: { "--sit": 1 } },
  { name: "Curled up", vars: { "--sit": 0, "--curl": 1 } },
  { name: "Front (mid-turn)", vars: { "--sit": 0, "--front": 1 } },
  { name: "Back (mid-turn)", vars: { "--sit": 0, "--back": 1 } },
];

/** Model sheet: each pose, large and still, for refining the cat's look. */
export default function CatModelSheet() {
  return (
    <main className="min-h-screen bg-[#6fe0d8] px-6 py-12 text-[#1d1436]">
      <h1 className="text-center text-2xl font-semibold">Cat model sheet</h1>
      <div className="mt-10 flex flex-wrap items-end justify-center gap-x-10 gap-y-12">
        {poses.map((p) => (
          <figure key={p.name} className="flex flex-col items-center">
            <div className="px-8 pt-16" style={{ fontSize: 7 }}>
              <Cat style={p.vars as CSSProperties} />
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#1d1436]" />
            <figcaption className="mt-3 font-mono text-sm">{p.name}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
