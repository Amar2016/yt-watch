/** One takeaway, optionally pinned to the second of the video where it appears. */
export interface KeyPoint {
  text: string;
  t?: number;
}

export interface Notes {
  title: string;
  tldr: string;
  keyPoints: KeyPoint[];
  tags: string[];
  source: string;
  model: string;
}

/** Seconds → `m:ss` / `h:mm:ss` for display. */
export function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** Deep-link to a moment in the video: appends `&t=<sec>s` to the canonical watch URL. */
export function videoAt(source: string, t: number): string {
  return `${source}${source.includes("?") ? "&" : "?"}t=${Math.max(0, Math.floor(t))}s`;
}

export const YT_HOSTS = [
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "music.youtube.com",
];

export function isYouTubeUrl(url: string): boolean {
  try {
    const host = new URL(url.trim()).hostname.toLowerCase();
    return YT_HOSTS.includes(host);
  } catch {
    return false;
  }
}

/** Best-effort 11-char video id, for thumbnails (i.ytimg.com/vi/<id>/...). */
export function youTubeId(url: string): string | null {
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1, 12) || null;
    const v = u.searchParams.get("v");
    return v ? v.slice(0, 11) : null;
  } catch {
    return null;
  }
}

/**
 * Canonical `https://www.youtube.com/watch?v=<id>` form. Extra params like
 * `&list=WL&index=2` (Watch Later playlist context) make Gemini fetch the page
 * as HTML instead of watching the video — strip everything but the video id.
 * Falls back to the trimmed input if no id can be extracted.
 */
export function canonicalYouTubeUrl(url: string): string {
  const id = youTubeId(url);
  return id ? `https://www.youtube.com/watch?v=${id}` : url.trim();
}
