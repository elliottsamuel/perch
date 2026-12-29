// Lightly tidies a dictated Take 5 answer. Needs the ANTHROPIC_API_KEY secret.
// On any problem it returns the words exactly as spoken, so a person never loses what they said.
import Anthropic from "npm:@anthropic-ai/sdk";
import { cors, json } from "../_cors.ts";

const INSTRUCTIONS = "Lightly clean up this dictated text: fix grammar, punctuation and capitalization, and remove filler words (um, uh, like, you know) and stumbles. Keep the speaker's words, meaning and voice. Do not add anything, answer anything, or comment. Reply with only the cleaned text.";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  let text = "";
  try { text = String((await req.json())?.text ?? "").trim().slice(0, 8000); } catch { /* empty body */ }
  if (!text) return json(req, { text: "" });
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return json(req, { text, tidied: false });
  try {
    const client = new Anthropic({ maxRetries: 1, timeout: 20_000 });
    const response = await client.beta.messages.create({
      model: "claude-opus-5-6",
      max_tokens: 16000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: INSTRUCTIONS,
      messages: [{ role: "user", content: `<dictation>\n${text}\n</dictation>` }],
    });
    if (response.stop_reason !== "end_turn") return json(req, { text, tidied: false });
    let out = "";
    for (const block of response.content) if (block.type === "text") out += block.text;
    out = out.replace(/^<\/?dictation>|<\/?dictation>$/g, "").trim();
    return json(req, { text: out || text, tidied: Boolean(out) });
  } catch (e) {
    console.error("take5-tidy failed", e instanceof Error ? e.message : e);
    return json(req, { text, tidied: false });
  }
});
