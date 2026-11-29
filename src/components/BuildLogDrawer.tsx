"use client";

import { useEffect, useRef, useState } from "react";
import type { BuildLog } from "@/buildlog/schema";

const TABS = ["Decisions", "Conversation", "Files"] as const;
type Tab = (typeof TABS)[number];

const NAMES = { jordan: "Jordan", claude: "Claude", both: "Jordan + Claude" } as const;

/**
 * A button that opens a side drawer showing how a project was built:
 * the decisions made, excerpts of the conversation, and what each file does.
 */
export function BuildLogDrawer({
  log,
  label = "See how it was built",
}: {
  log: BuildLog;
  label?: string;
}) {
  const { project, process, architecture } = log;
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("Decisions");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // While open: Escape closes it, the page behind doesn't scroll, and focus
  // moves into the drawer. On close, focus returns to the button that opened it.
  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="btn"
      >
        {label} →
      </button>

      <div
        className={`fixed inset-0 z-40 bg-ink/50 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
        aria-hidden
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Build log: ${project.name}`}
        inert={!open}
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l-[3px] border-ink bg-paper text-left text-ink transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="border-b-[3px] border-ink px-6 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-muted">
                Build log · {project.tool} · started {project.started}
              </p>
              <h2 className="mt-1 font-display text-2xl">{project.name}</h2>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border-2 border-ink px-3 py-1 text-sm font-medium"
            >
              Close
            </button>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{process.overview}</p>
          <div role="tablist" className="mt-4 flex gap-6">
            {TABS.map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`-mb-[3px] border-b-[5px] pb-2 text-sm font-bold ${
                  tab === t ? "border-pink" : "border-transparent text-muted"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </header>

        <div role="tabpanel" className="flex-1 overflow-y-auto px-6 py-6">
          {tab === "Decisions" && (
            <ol className="space-y-6">
              {process.decisions.map((d, i) => (
                <li key={d.id} className="grid grid-cols-[2rem_1fr] gap-x-2">
                  <span className="font-mono text-sm text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold">{d.title}</h3>
                      <span className="rounded-full border-2 border-ink px-2 font-mono text-[11px]">
                        {NAMES[d.by]}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-6">{d.what}</p>
                    <p className="mt-1 text-sm leading-6 text-muted">
                      <span className="font-bold text-ink">Why: </span>
                      {d.why}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {tab === "Conversation" && (
            <div className="space-y-4">
              <p className="text-xs leading-5 text-muted">
                Excerpts from the working sessions. Entries marked “summary”
                are condensed; the rest are quoted as typed.
              </p>
              {process.excerpts.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-xl border-2 border-ink p-4 ${
                    m.speaker === "jordan" ? "bg-white" : ""
                  }`}
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    {NAMES[m.speaker]}
                    {m.kind === "summary" && " · summary"}
                  </p>
                  <p className="mt-1 text-sm leading-6">{m.text}</p>
                </div>
              ))}
            </div>
          )}

          {tab === "Files" && (
            <ul className="space-y-5">
              {architecture.components.map((part) => (
                <li key={part.id}>
                  <h3 className="font-bold">{part.name}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{part.purpose}</p>
                  {part.paths.map((path) => (
                    <code key={path} className="mt-1 block font-mono text-xs">
                      {path}
                    </code>
                  ))}
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}
