import Link from "next/link";
import { designs } from "./DesignNav";

/** Side-by-side phone-sized previews of each design direction. */
export default function Designs() {
  return (
    <main className="min-h-screen bg-neutral-900 px-6 py-10 text-white">
      <h1 className="text-center text-2xl font-semibold">Design directions</h1>
      <p className="mt-2 text-center text-sm text-neutral-400">
        Scroll inside each phone. Open one full-size with its link.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-8">
        {designs.map((d) => (
          <figure key={d.slug}>
            <iframe
              src={`/designs/${d.slug}`}
              title={`${d.name} design`}
              className="h-[780px] w-[390px] rounded-[2.5rem] border-8 border-black bg-white"
            />
            <figcaption className="mt-3 text-center text-sm">
              <Link
                href={`/designs/${d.slug}`}
                className="font-medium underline underline-offset-4"
              >
                {d.name}: open full-size
              </Link>
            </figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
