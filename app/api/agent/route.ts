import { NextRequest, NextResponse } from "next/server";
import { AgentMode } from "@/interfaces/agent.interface";

export const runtime = "nodejs";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
/** Output budgets per call type (real Anthropic API limits, not the sandbox placeholder). */
const MAX_TOKENS: Record<AgentMode, number> = { talk: 1024, build: 4096, app: 8192 };

interface IBody {
  mode: AgentMode;
  system: string;
  content: string;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY is not configured" }, { status: 500 });
  }

  let body: IBody;
  try {
    body = (await req.json()) as IBody;
  } catch {
    return NextResponse.json({ error: "invalid request body" }, { status: 400 });
  }

  const { mode, system, content } = body;
  if (!mode || !system || !content) {
    return NextResponse.json({ error: "mode, system and content are required" }, { status: 400 });
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS[mode] ?? 2048,
        system,
        messages: [{ role: "user", content }],
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      return NextResponse.json({ error: "upstream error", detail }, { status: 502 });
    }

    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = (data.content ?? [])
      .filter((b) => b.type === "text")
      .map((b) => b.text ?? "")
      .join("\n")
      .trim();

    return NextResponse.json({ text });
  } catch (err) {
    return NextResponse.json({ error: "request failed", detail: String(err) }, { status: 500 });
  }
}
