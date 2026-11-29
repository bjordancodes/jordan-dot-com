"use client";

import { useEffect, useRef, useState } from "react";
import type { BuildLog } from "@/content/build-logs";

const TABS = ["Decisions", "Conversation", "Files"] as const;
type Tab = (typeof TABS)[number];

export function BuildLogDrawer({
  log,
  label = "See how it was built",
}: {
  log: BuildLog;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("Decisions");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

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
        className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
      >
        {label}
        <span aria-hidden>→</span>
      </button>

      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
        aria-hidden
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Build log: ${log.project}`}
        inert={!open}
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-line bg-background transition-transform duration-300 ease-out ${
          open ? "translate-x-0 shadow-2xl" : "translate-x-full"
        }`}
      >
        <header className="border-b border-line px-6 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-muted">
                Build log · {log.tool} · {log.date}
              </p>
              <h2 className="mt-1 text-xl font-semibold">{log.project}</h2>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close build log"
              className="rounded-full border border-line px-3 py-1 text-sm text-muted hover:text-foreground"
            >
              Close
            </button>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{log.overview}</p>
          <div role="tablist" className="mt-4 flex gap-6">
            {TABS.map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`-mb-px border-b-2 pb-3 text-sm font-medium ${
                  tab === t
                    ? "border-accent text-foreground"
                    : "border-transparent text-muted hover:text-foreground"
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
              {log.decisions.map((d, i) => (
                <li key={d.title} className="grid grid-cols-[2rem_1fr] gap-x-2">
                  <span className="font-mono text-sm text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{d.title}</h3>
                      <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[11px] text-muted">
                        {d.by === "Both" ? "Jordan + Claude" : d.by}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-6">{d.what}</p>
                    <p className="mt-1 text-sm leading-6 text-muted">
                      <span className="font-medium text-foreground">Why: </span>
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
                Excerpts from the working session. Entries marked “summary” are
                condensed; the rest are quoted as typed.
              </p>
              {log.transcript.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-xl border border-line p-4 ${
                    m.speaker === "Jordan" ? "bg-surface" : ""
                  }`}
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    {m.speaker}
                    {m.kind === "summary" && " · summary"}
                  </p>
                  <p className="mt-1 text-sm leading-6">{m.text}</p>
                </div>
              ))}
            </div>
          )}

          {tab === "Files" && (
            <ul className="space-y-4">
              {log.files.map((f) => (
                <li key={f.path}>
                  <code className="font-mono text-sm text-accent">{f.path}</code>
                  <p className="mt-1 text-sm leading-6 text-muted">{f.purpose}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}
