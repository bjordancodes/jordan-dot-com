import Link from "next/link";

export const designs = [
  { slug: "gem", name: "Gem" },
  { slug: "bubble", name: "Bubble" },
  { slug: "world", name: "Side-scroller" },
];

export function DesignNav({ current }: { current: string }) {
  return (
    <nav
      aria-label="Design options"
      className="fixed top-3 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full bg-black/85 p-1 font-sans text-xs font-medium text-white"
    >
      {designs.map((d) => (
        <Link
          key={d.slug}
          href={`/designs/${d.slug}`}
          aria-current={d.slug === current ? "page" : undefined}
          className={`whitespace-nowrap rounded-full px-3 py-1.5 ${
            d.slug === current ? "bg-white text-black" : "hover:bg-white/15"
          }`}
        >
          {d.name}
        </Link>
      ))}
    </nav>
  );
}
