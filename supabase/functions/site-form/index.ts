// my-perch.com forms: the contact message and the Families "willing to talk" sign-up.
// Saves each to Perch's database and emails the team through Resend (RESEND_API_KEY secret).
import { createClient } from "npm:@supabase/supabase-js@2";
import { cors, json } from "../_cors.ts";

const TEAM = {
  contact: ["elliottlemberger@gmail.com", "christina.cha@gmail.com"],
  family: ["elliottlemberger@gmail.com", "cc@sadariwellness.com"],
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[0-9+().\-\s]*$/;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const S = {
  label: "font-size:12px;color:#7B9E8A;font-family:Arial,sans-serif;margin:12px 0 2px;text-transform:uppercase",
  value: "font-size:16px;margin:0;line-height:1.5;white-space:pre-wrap",
};
const field = (l: string, v: string) => `<p style="${S.label}">${esc(l)}</p><p style="${S.value}">${esc(v)}</p>`;
const page = (eyebrow: string, title: string, fields: string, footer: string) =>
  `<!doctype html><html lang="en"><body style="background:#fff;font-family:Georgia,serif;color:#1a1a18"><div style="padding:32px 24px;max-width:560px"><p style="font-size:12px;letter-spacing:2px;color:#7B9E8A;font-family:Arial,sans-serif;font-weight:600;margin:0">${eyebrow}</p><h1 style="font-size:28px;font-weight:400;margin:8px 0 24px">${esc(title)}</h1><div style="background:#F6F1E8;padding:20px 24px;border-radius:4px;margin-bottom:16px">${fields}</div><hr style="border:0;border-top:1px solid #e5e2da"><p style="font-size:12px;color:#888;font-family:Arial,sans-serif">${footer}</p></div></body></html>`;

async function originHash(req: Request, kind: string) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`perch-${kind}:${ip}`));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* empty */ }
  const kind = body.kind === "family" ? "family" : body.kind === "contact" ? "contact" : null;
  if (!kind) return json(req, { ok: false, error: "Unknown form." }, 400);

  const name = str(body.name, 120), email = str(body.email, 254);
  if (!name || !EMAIL.test(email)) return json(req, { ok: false, error: "Please check your name and email." }, 400);
  let row: Record<string, unknown>, html: string, subject: string;
  if (kind === "contact") {
    const message = str(body.message, 5000);
    row = { name, email, message: message || null };
    subject = `New Perch message from ${name}`;
    html = page("PERCH", "New contact message", field("Name", name) + field("Email", email) + field("Message", message || "(No message)"), "Sent from the Stay connected form on my-perch.com");
  } else {
    const phone = str(body.phone, 40);
    const method = phone ? str(body.preferredMethod, 10) : "";
    const time = phone ? str(body.preferredTime, 10) : "";
    if (!PHONE.test(phone)) return json(req, { ok: false, error: "Please enter a valid phone number." }, 400);
    if (phone && (!["Email", "Phone"].includes(method) || !["Morning", "Afternoon", "Evening"].includes(time))) return json(req, { ok: false, error: "Please choose a preferred method and time." }, 400);
    row = { name, email, phone: phone || null, preferred_method: method || null, preferred_time: time || null };
    subject = `Family conversation request from ${name}`;
    html = page("PERCH · FAMILIES", "A family is willing to talk", field("Name", name) + field("Email", email) + field("Phone", phone || "(Not provided)") + field("Preferred contact", [method || "Email", time].filter(Boolean).join(" · ")), "Sent from my-perch.com/families");
  }

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const table = kind === "contact" ? "contact_submissions" : "family_interest";
  const hash = await originHash(req, kind);
  const { count } = await db.from(table).select("id", { head: true, count: "exact" }).eq("origin_hash", hash).gte("created_at", new Date(Date.now() - 3600_000).toISOString());
  if ((count ?? 0) >= 5) return json(req, { ok: false, error: "Too many submissions right now. Please try again later." }, 429);
  const { error } = await db.from(table).insert({ ...row, origin_hash: hash });
  if (error) { console.error("site-form insert", error.message); return json(req, { ok: false, error: "We couldn't send that. Please try again." }, 500); }

  const key = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("TAKE5_FROM") || "Perch <hello@my-perch.com>";
  if (key) {
    const override = Deno.env.get("SITE_NOTIFY_OVERRIDE"); // for testing: send every form email here instead
    const team = override ? override.split(",").map((x) => x.trim()).filter(Boolean) : TEAM[kind];
    await Promise.allSettled(team.map(async (to) => {
      const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [to], subject, html, reply_to: email }) });
      if (!r.ok) console.error("site-form email", to, r.status, (await r.text()).slice(0, 200));
    }));
  }
  return json(req, { ok: true });
});
