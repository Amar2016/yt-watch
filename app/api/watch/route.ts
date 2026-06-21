import { NextResponse } from "next/server";
import { watchVideo } from "@/lib/watch";

// A ~33-min video takes Gemini ~30s to watch. Give the route room.
export const maxDuration = 120;
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let url = "";
  try {
    const body = await req.json();
    url = typeof body?.url === "string" ? body.url : "";
  } catch {
    return NextResponse.json({ error: "Send a JSON body with a `url`." }, { status: 400 });
  }
  if (!url.trim()) {
    return NextResponse.json({ error: "Paste a YouTube URL first." }, { status: 400 });
  }
  try {
    const notes = await watchVideo(url);
    return NextResponse.json(notes);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Something went wrong.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
