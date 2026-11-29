import Link from "next/link";
import { BuildLogDrawer } from "@/components/BuildLogDrawer";
import { buildLogs } from "@/content/build-logs";
import { profile } from "@/content/profile";
import { designs } from "./designs/DesignNav";

/**
 * Home, for now: the three candidate designs side by side at phone size.
 * Each phone is the real page in a frame, so it scrolls and animates.
 */
export default function Home() {
  return (
    <main className="min-h-svh bg-neutral-900 px-6 py-12 text-white">
      <header className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-sm text-neutral-400">
          {profile.name} · {profile.role}
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Three design directions</h1>
        <p className="mt-3 leading-7 text-neutral-300">
          This site is being built in the open. These are the candidate designs,
          each one a working page. Scroll inside a phone to try it, or open it
          full size.
        </p>
        <div className="mt-6">
          <BuildLogDrawer
            log={buildLogs["jordan-dot-com"]}
            label="See how this site is being built"
          />
        </div>
      </header>

      <div className="mt-12 flex flex-wrap justify-center gap-8">
        {designs.map((design) => (
          <figure key={design.slug}>
            <iframe
              src={`/designs/${design.slug}`}
              title={`${design.name} design`}
              className="h-[780px] w-[390px] rounded-[2.5rem] border-8 border-black bg-white"
            />
            <figcaption className="mt-3 text-center text-sm">
              <Link
                href={`/designs/${design.slug}`}
                className="font-medium underline underline-offset-4"
              >
                {design.name}: open full size
              </Link>
            </figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
