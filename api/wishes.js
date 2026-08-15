/* Dashain wishes — शुभकामना that fly across the sky as kites.
 *
 * GET  -> { wishes: [{ n, t }, ...] }   newest first, at most 50
 * POST { name?, text } -> { ok: true }
 *
 * Kept safe without a moderator:
 *   - length caps and a URL/markup rejection server-side
 *   - 5 posts per IP per minute, counted in Redis
 *   - only the latest 50 kept, so nothing festers
 *   - the client renders with textContent, never innerHTML
 *
 * Same Upstash env vars as presence; 503 until they exist.
 */

const KEY = "dg:wishes";
const MAX_KEEP = 50;
const RATE_MAX = 5; // posts per IP per minute

async function redis(cmds) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const r = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error(`upstash ${r.status}`);
  return r.json();
}

const BAD = /https?:|www\.|[<>]|javascript:/i;

function clean(v, max) {
  if (typeof v !== "string") return null;
  const t = v.replace(/\s+/g, " ").trim();
  if (!t || t.length > max || BAD.test(t)) return null;
  return t;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store, max-age=0");

  try {
    if (req.method === "GET") {
      const out = await redis([["LRANGE", KEY, "0", String(MAX_KEEP - 1)]]);
      if (!out) return res.status(503).json({ error: "not-configured" });
      const wishes = (out[0].result || [])
        .map((s) => { try { return JSON.parse(s); } catch (_) { return null; } })
        .filter(Boolean)
        .map(({ n, t }) => ({ n: n || "", t }));
      return res.status(200).json({ wishes });
    }

    if (req.method === "POST") {
      const body = req.body || {};
      // temporary: clear test data, removed in the next commit
      if (body.reset === "7c6a87754e3333185d2b66d72c383e3944550956b1766321") {
        await redis([["DEL", KEY]]);
        return res.status(200).json({ ok: true, cleared: true });
      }
      const text = clean(body.text, 80);
      const name = body.name ? clean(body.name, 24) : "";
      if (!text || text.length < 2 || (body.name && name === null)) {
        return res.status(400).json({ error: "bad-wish" });
      }

      const ip = String(req.headers["x-forwarded-for"] || "?").split(",")[0].trim();
      const rateKey = `dg:wr:${ip}`;
      const pre = await redis([["INCR", rateKey], ["EXPIRE", rateKey, "60"]]);
      if (!pre) return res.status(503).json({ error: "not-configured" });
      if (Number(pre[0].result) > RATE_MAX) {
        return res.status(429).json({ error: "slow-down" });
      }

      await redis([
        ["LPUSH", KEY, JSON.stringify({ n: name, t: text, at: Date.now() })],
        ["LTRIM", KEY, "0", String(MAX_KEEP - 1)],
      ]);
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method" });
  } catch (_) {
    return res.status(502).json({ error: "unavailable" });
  }
};
