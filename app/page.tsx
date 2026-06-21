"use client";

import { useEffect, useRef, useState } from "react";
import { youTubeId, type Notes } from "@/lib/types";

const EXAMPLE = "https://www.youtube.com/watch?v=DTCyvo6cC54";
const STAGES = [
  "booting gemini 2.5",
  "sampling frames · 1 fps",
  "reading the slides",
  "listening to the audio",
  "watching the demos",
  "connecting the dots",
  "writing your notes",
];

type Phase = "idle" | "watching" | "done";

function thumb(id: string | null, n: string) {
  return `https://i.ytimg.com/vi/${id || "DTCyvo6cC54"}/${n}`;
}

export default function Home() {
  const [url, setUrl] = useState(EXAMPLE);
  const [phase, setPhase] = useState<Phase>("idle");
  const [notes, setNotes] = useState<Notes | null>(null);
  const [error, setError] = useState("");
  const [frame, setFrame] = useState(0);
  const [statusIdx, setStatusIdx] = useState(0);

  const rafRef = useRef<number | null>(null);
  const statusTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const id = youTubeId(url);

  function stopAnim() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (statusTimer.current) clearInterval(statusTimer.current);
    rafRef.current = null;
    statusTimer.current = null;
  }
  useEffect(() => stopAnim, []);

  async function watch() {
    if (phase === "watching") return;
    setError("");
    setNotes(null);
    setPhase("watching");
    setFrame(0);
    setStatusIdx(0);

    // Ease the frame counter toward ~95% while the real (≈30s) call is in flight,
    // then snap to done when it resolves. tau controls how fast it approaches.
    const t0 = performance.now();
    const TAU = 11000;
    const tick = () => {
      const elapsed = performance.now() - t0;
      const p = 0.97 * (1 - Math.exp(-elapsed / TAU));
      setFrame(Math.floor(p * 1980));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    statusTimer.current = setInterval(
      () => setStatusIdx((i) => Math.min(i + 1, STAGES.length - 1)),
      2100,
    );

    try {
      const res = await fetch("/api/watch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Something went wrong.");
      stopAnim();
      setFrame(1980);
      setNotes(data as Notes);
      setPhase("done");
      requestAnimationFrame(() =>
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    } catch (e) {
      stopAnim();
      setPhase("idle");
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  return (
    <main>
      {/* top bar */}
      <div className="flex items-center justify-between border-b border-hair px-5 py-[18px] font-mono text-xs tracking-wide text-mut sm:px-8 lg:px-16">
        <span className="font-medium text-ink">
          yt<span className="text-hot">·</span>watch
        </span>
        <span className="flex items-center gap-2 text-hot">
          <span className="h-[7px] w-[7px] animate-blink rounded-full bg-hot dot-glow" />
          NOW SHOWING
        </span>
        <span className="hidden sm:block">GEMINI 2.5 · AUDIO + VISUAL</span>
      </div>

      {/* film strip */}
      <div className="flex gap-[3px] overflow-hidden border-b border-hair bg-black">
        {["1.jpg", "2.jpg", "hqdefault.jpg", "3.jpg", "1.jpg", "2.jpg"].map((n, i) => (
          <div
            key={i}
            className={`relative aspect-[16/10] min-w-0 flex-1 contrast-[1.05] ${
              i === 2 ? "z-[2] outline outline-2 -outline-offset-2 outline-hot" : "grayscale-[.2]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumb(id, n)}
              alt=""
              className={`h-full w-full object-cover ${i === 2 ? "opacity-90" : "opacity-60"}`}
            />
          </div>
        ))}
      </div>

      <div className="px-5 sm:px-8 lg:px-16">
        {/* hero */}
        <section
          className={`grid items-center gap-12 py-12 transition-all duration-500 md:grid-cols-[1.35fr_1fr] md:py-20 ${
            phase === "watching" ? "pointer-events-none -translate-y-2 scale-[.97] opacity-0" : ""
          }`}
        >
          <div>
            <h1 className="font-display text-[clamp(54px,8.5vw,128px)] uppercase leading-[.92] tracking-[.01em]">
              Watched
              <br />
              so you <span className="text-hot">don&apos;t</span>
              <br />
              have to.
            </h1>
            <p className="mt-6 max-w-[42ch] text-lg text-mut">
              Paste a link. Gemini watches the whole thing — sound and screen — and hands you the
              notes. Slides, demos, code. The parts you&apos;d have scrubbed for.
            </p>
          </div>

          <div className="rounded-2xl border border-hair bg-bg2 p-6">
            <div className="mb-3 font-mono text-[11px] uppercase tracking-[.12em] text-amber">
              ▶ drop a youtube url
            </div>
            <div className="flex gap-2 rounded-[10px] border border-hair bg-[#0c0c0e] p-1.5">
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && watch()}
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 font-mono text-[13px] text-ink outline-none"
              />
              <button
                onClick={watch}
                aria-label="Watch"
                className="grid w-12 place-items-center rounded-md bg-hot text-white transition hover:brightness-110"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
            </div>
            {error ? (
              <div className="mt-3 font-mono text-[11px] leading-relaxed text-hot">↳ {error}</div>
            ) : (
              <div className="mt-3 font-mono text-[11px] leading-relaxed text-mut">
                ↳ runs on <b className="text-ink">your own</b> free Gemini key from a local{" "}
                <b className="text-ink">.env</b> — never leaves your machine.
                <br />≈ 6¢ a video · free tier covers 8 hrs/day.
              </div>
            )}
          </div>
        </section>

        {/* results */}
        {phase === "done" && notes && (
          <div ref={resultsRef}>
            <article className="mx-auto max-w-[760px] animate-[fadeup_.7s_ease] pb-24 pt-2">
              <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-3 border-t border-hair pt-9">
                <h2 className="font-display text-[clamp(30px,4vw,52px)] uppercase leading-[.95] tracking-[.01em]">
                  {notes.title}
                </h2>
                <span className="whitespace-nowrap font-mono text-xs text-mut">
                  watched · audio + visual · <b className="text-amber">{notes.model}</b>
                </span>
              </div>

              <Label>TL;DR</Label>
              <p className="text-[22px] leading-[1.6] text-[#ECE8DF]">{notes.tldr}</p>

              {notes.keyPoints.length > 0 && (
                <>
                  <Label>Key points</Label>
                  <ul>
                    {notes.keyPoints.map((k, i) => (
                      <Bullet key={i}>{k}</Bullet>
                    ))}
                  </ul>
                </>
              )}

              {notes.visuals.length > 0 && (
                <>
                  <Label>Shown on screen</Label>
                  <ul>
                    {notes.visuals.map((v, i) => (
                      <Bullet key={i} eye>
                        {v}
                      </Bullet>
                    ))}
                  </ul>
                </>
              )}

              {notes.tags.length > 0 && (
                <div className="mt-8 flex flex-wrap gap-2">
                  {notes.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-hair px-3 py-[5px] font-mono text-xs text-amber"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-8 flex gap-2.5">
                <button
                  onClick={() => navigator.clipboard?.writeText(toMarkdown(notes))}
                  className="rounded-md border border-hair px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-hot hover:text-hot"
                >
                  ⧉ Copy as Markdown
                </button>
                <a
                  href={notes.source}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border border-hair px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-hot hover:text-hot"
                >
                  ↗ Open video
                </a>
              </div>
            </article>
          </div>
        )}
      </div>

      {/* watching stage */}
      {phase === "watching" && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[radial-gradient(1200px_700px_at_50%_-10%,rgba(255,74,46,.12),#060607_60%)]">
          <div className="projector-beam pointer-events-none absolute -top-[10%] left-1/2 h-[120vh] w-[80vw] -translate-x-1/2" />
          <div className="film-grain pointer-events-none absolute inset-0 animate-flick" />

          <div className="viewer-shadow relative aspect-video w-[min(560px,82vw)] overflow-hidden rounded-[10px] border border-[#2a2a2e] bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumb(id, "hqdefault.jpg")}
              alt=""
              className="h-full w-full animate-frameflick object-cover opacity-50 contrast-[1.1]"
            />
            <div className="scanline absolute left-0 right-0 h-0.5 animate-scan" />
            <Corner cls="left-2.5 top-2.5 border-b-0 border-r-0" />
            <Corner cls="right-2.5 top-2.5 border-b-0 border-l-0" />
            <Corner cls="bottom-2.5 left-2.5 border-r-0 border-t-0" />
            <Corner cls="bottom-2.5 right-2.5 border-l-0 border-t-0" />
            <div className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-[7px] font-mono text-[11px] tracking-[.2em] text-hot">
              <span className="h-2 w-2 animate-blink rounded-full bg-hot dot-glow" />
              WATCHING
            </div>
          </div>

          <div className="mt-7 font-display text-[clamp(40px,7vw,86px)] leading-none tracking-[.04em] text-ink">
            {String(frame).padStart(4, "0")}{" "}
            <small className="font-mono text-[.32em] tracking-widest text-mut">
              / 1980 frames · 1fps
            </small>
          </div>
          <div className="relative mt-[18px] h-[3px] w-[min(560px,82vw)] overflow-hidden rounded-full bg-[#222]">
            <i
              className="dot-glow absolute left-0 top-0 h-full rounded-full bg-hot transition-[width] duration-200"
              style={{ width: `${Math.min((frame / 1980) * 100, 100)}%` }}
            />
          </div>
          <div className="mt-5 h-[18px] font-mono text-[13px] tracking-wide text-amber">
            › {STAGES[statusIdx]}
          </div>
        </div>
      )}
    </main>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 mt-10 font-mono text-[11px] uppercase tracking-[.14em] text-hot">
      {children}
    </div>
  );
}

function Bullet({ children, eye }: { children: React.ReactNode; eye?: boolean }) {
  return (
    <li className="relative pb-[18px] pl-[26px] text-lg leading-[1.62] text-ink">
      <span
        className={
          eye
            ? "absolute left-0.5 top-2.5 h-[9px] w-[9px] rounded-full border-[1.5px] border-amber"
            : "absolute left-0.5 top-[11px] h-[7px] w-[7px] rounded-[2px] bg-hot"
        }
      />
      {children}
    </li>
  );
}

function Corner({ cls }: { cls: string }) {
  return <div className={`absolute h-[18px] w-[18px] border-2 border-amber opacity-85 ${cls}`} />;
}

function toMarkdown(n: Notes): string {
  const lines = [`# ${n.title}`, "", `> Watched by ${n.model} — ${n.source}`, "", "## TL;DR", n.tldr];
  if (n.keyPoints.length) lines.push("", "## Key points", ...n.keyPoints.map((k) => `- ${k}`));
  if (n.visuals.length) lines.push("", "## Shown on screen", ...n.visuals.map((v) => `- ${v}`));
  if (n.tags.length) lines.push("", `Tags: ${n.tags.join(", ")}`);
  return lines.join("\n");
}
