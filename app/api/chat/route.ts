import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
    const messages = body.messages as ChatMessage[];

    if (!apiKey) return NextResponse.json({ error: "Enter your DeepSeek API key." }, { status: 400 });
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 100) {
      return NextResponse.json({ error: "Invalid conversation." }, { status: 400 });
    }
    if (messages.some((m) => !m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 20_000)) {
      return NextResponse.json({ error: "A message is invalid or too long." }, { status: 400 });
    }

    const upstream = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: JSON.stringify({ model: "deepseek-chat", messages }),
      signal: AbortSignal.timeout(60_000),
    });
    const result = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      const message = upstream.status === 401 ? "DeepSeek rejected this API key. Check the key and try again." :
        upstream.status === 429 ? "DeepSeek rate limit reached. Please wait and try again." :
        "DeepSeek could not complete the request. Please try again.";
      return NextResponse.json({ error: message }, { status: upstream.status === 401 ? 401 : 502 });
    }
    const reply = result?.choices?.[0]?.message?.content;
    if (typeof reply !== "string") return NextResponse.json({ error: "DeepSeek returned an empty response." }, { status: 502 });
    return NextResponse.json({ reply }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not reach DeepSeek. Please try again." }, { status: 502 });
  }
}
