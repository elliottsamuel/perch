// Emails the Perch team when someone finishes Take 5, and sends the person a copy if they asked.
// Needs the RESEND_API_KEY secret. Optional: TAKE5_FROM (default "Perch <hello@my-perch.com>"), TAKE5_NOTIFY (comma-separated).
// Called by the survey page with the response's id and private edit token; each response is emailed at most once.
import { createClient } from "npm:@supabase/supabase-js@2";
import { cors, json } from "../_cors.ts";

const QUESTIONS: [string, string][] = [
  ["who_you_care_for", "Who do you care for?"],
  ["experience", "How has the experience been?"],
  ["overlooked", "What’s often overlooked about caregiving?"],
  ["hard_way", "What’s hardest about being a caregiver?"],
  ["easier", "What would make caregiving easier?"],
];
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const S = {
  main: "background:#ffffff;font-family:Georgia,serif;color:#1a1a18",
  box: "padding:32px 24px;max-width:560px",
  eyebrow: "font-size:12px;letter-spacing:2px;color:#7B9E8A;font-family:Arial,sans-serif;font-weight:600;margin:0",
  h1: "font-size:28px;font-weight:400;margin:8px 0 24px",
  card: "background:#F6F1E8;padding:20px 24px;border-radius:4px;margin-bottom:16px",
  label: "font-size:12px;color:#7B9E8A;font-family:Arial,sans-serif;margin:14px 0 4px;text-transform:uppercase",
  value: "font-size:16px;margin:0;line-height:1.5;white-space:pre-wrap",
  body: "font-size:16px;line-height:1.6;margin:0 0 20px",
  footer: "font-size:12px;color:#888;font-family:Arial,sans-serif",
};
const field = (l: string, v: unknown) => `<p style="${S.label}">${esc(l)}</p><p style="${S.value}">${esc(v)}</p>`;
const page = (eyebrow: string, title: string, inner: string, footer: string) =>
  `<!doctype html><html lang="en"><body style="${S.main}"><div style="${S.box}"><p style="${S.eyebrow}">${eyebrow}</p><h1 style="${S.h1}">${esc(title)}</h1>${inner}<hr style="border:0;border-top:1px solid #e5e2da"><p style="${S.footer}">${footer}</p></div></body></html>`;

async function send(key: string, from: string, to: string, subject: string, html: string, replyTo?: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  let id = "", token = "";
  try { const b = await req.json(); id = String(b?.id ?? ""); token = String(b?.token ?? ""); } catch { /* empty */ }
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f-]{36}$/i.test(token)) return json(req, { ok: false }, 400);

  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return json(req, { ok: false, reason: "email not set up" });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // Claim the row: only a finished response that hasn't been emailed yet.
  const { data: row, error } = await db.from("take5_responses").update({ notified_at: new Date().toISOString() })
    .eq("id", id).eq("edit_token", token).not("completed_at", "is", null).is("notified_at", null).select("*").maybeSingle();
  if (error || !row) return json(req, { ok: false });

  const from = Deno.env.get("TAKE5_FROM") || "Perch <hello@my-perch.com>";
  const team = (Deno.env.get("TAKE5_NOTIFY") || "elliottlemberger@gmail.com,cc@sadariwellness.com").split(",").map((s) => s.trim()).filter(Boolean);
  const answers = `<div style="${S.card}">${QUESTIONS.map(([k, q]) => field(q, row[k] || "(No answer)")).join("")}</div>`;
  const contact = `<div style="${S.card}">${field("Stay connected", row.stay_connected ? "Yes" : "No")}${row.stay_connected ?
    field("Name", row.name || "—") + field("Email", row.email || "—") + field("Phone", row.phone || "(Not provided)") + field("Preferred contact", [row.preferred_method, row.preferred_time].filter(Boolean).join(" · ") || "—") : ""}</div>`;
  const subject = `Take 5 reflections${row.name ? ` from ${row.name}` : ""}`;
  const teamHtml = page("PERCH · TAKE 5", "New caregiver reflections", answers + contact, "Sent from app.my-perch.com/take5");

  const jobs = team.map((to) => send(key, from, to, subject, teamHtml, row.email || undefined));
  if (row.wants_copy && row.email) {
    const intro = `<p style="${S.body}">${row.name ? `Dear ${esc(row.name)}, thank` : "Thank"} you so much for taking the time to share your thoughts and reflections with us. Here is a copy of what you wrote.</p>`;
    jobs.push(send(key, from, row.email, "A copy of your reflections for Perch", page("PERCH", "Your reflections", intro + answers, "Perch · Giving caregivers a place to land · www.my-perch.com"), "hello@my-perch.com"));
  }
  const results = await Promise.allSettled(jobs);
  const failed = results.filter((r) => r.status === "rejected");
  failed.forEach((r) => console.error("take5 email failed", (r as PromiseRejectedResult).reason));
  if (failed.length === results.length) await db.from("take5_responses").update({ notified_at: null }).eq("id", id); // let a retry try again
  return json(req, { ok: failed.length === 0, sent: results.length - failed.length });
});
