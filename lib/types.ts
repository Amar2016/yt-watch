export interface Notes {
  title: string;
  tldr: string;
  keyPoints: string[];
  visuals: string[];
  tags: string[];
  source: string;
  model: string;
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
