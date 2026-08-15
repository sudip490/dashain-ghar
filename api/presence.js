/* Live presence + total visits, in one round trip.
 *
 * Presence is a Redis sorted set scored by timestamp. Each heartbeat
 * re-scores that visitor, then anything older than WINDOW_MS is dropped
 * and what remains is counted. Nothing depends on catching a "user left"
 * event — a tab that stops beating simply ages out — so the number goes
 * down on its own and can never drift upward.
 *
 * Needs two env vars from an Upstash Redis database:
 *   UPSTASH_REDIS_REST_URL
 *   UPSTASH_REDIS_REST_TOKEN
 * Without them this returns 503 and the client quietly falls back.
 */

const WINDOW_MS = 40000; // a tab is "here" if it beat within 40s
const KEY_ONLINE = "dg:presence";
const KEY_VISITS = "dg:visits";

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store, max-age=0");

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    // Report which half is missing — names only, never values — so a typo
    // or a wrong environment scope is diagnosable without guessing.
    return res.status(503).json({
      error: "presence-not-configured",
      hasUrl: Boolean(url),
      hasToken: Boolean(token),
      sawUpstashVars: Object.keys(process.env)
        .filter((k) => k.includes("UPSTASH"))
        .sort(),
    });
  }

  const { id = "", fresh } = req.query || {};
  const now = Date.now();

  const cmds = [];
  // Ignore anything that isn't an id we issued, so the set can't be
  // stuffed with junk members.
  if (/^[A-Za-z0-9]{8,40}$/.test(id)) {
    cmds.push(["ZADD", KEY_ONLINE, String(now), id]);
  }
  cmds.push(["ZREMRANGEBYSCORE", KEY_ONLINE, "0", String(now - WINDOW_MS)]);
  cmds.push(["ZCARD", KEY_ONLINE]);
  // Self-cleaning: if the site goes quiet the key disappears rather than
  // lingering forever.
  cmds.push(["EXPIRE", KEY_ONLINE, "3600"]);
  cmds.push(fresh === "1" ? ["INCR", KEY_VISITS] : ["GET", KEY_VISITS]);

  try {
    const r = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(cmds),
    });
    if (!r.ok) throw new Error(`upstash ${r.status}`);

    const out = await r.json();
    const at = (i) => (Array.isArray(out) ? out[i] && out[i].result : null);
    const online = Number(at(cmds.length - 3)) || 0;
    const visits = Number(at(cmds.length - 1)) || 0;

    return res.status(200).json({ online: Math.max(online, 1), visits });
  } catch (_) {
    return res.status(502).json({ error: "presence-unavailable" });
  }
};
