/* दशैं घर — player logic */

let player = null;
let playerReady = false;
let current = 0;
let errorStreak = 0;
let progressTimer = null;

const $ = (id) => document.getElementById(id);

/* ── YouTube IFrame API ── */
const tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(tag);

window.onYouTubeIframeAPIReady = function () {
  player = new YT.Player("yt-player", {
    width: 320,
    height: 180,
    videoId: PLAYLIST[0].id,
    playerVars: { playsinline: 1, rel: 0, controls: 1 },
    events: {
      onReady: () => {
        playerReady = true;
        player.setVolume(Number($("volume").value));
      },
      onStateChange: onPlayerState,
      onError: onPlayerError,
    },
  });
};

function onPlayerState(e) {
  const playing = e.data === YT.PlayerState.PLAYING;
  if (playing) errorStreak = 0;
  $("btn-play").textContent = playing ? "⏸" : "▶";
  $("np-disc").classList.toggle("spin", playing);
  document.getElementById("swing").classList.toggle("swinging", playing);
  document.body.classList.toggle("playing", playing);
  if (typeof riveSetFlag === "function") riveSetFlag("isPlaying", playing);

  if (playing && !progressTimer) progressTimer = setInterval(updateProgress, 500);
  if (!playing && progressTimer) { clearInterval(progressTimer); progressTimer = null; }

  if (e.data === YT.PlayerState.ENDED) next();
}

function onPlayerError() {
  errorStreak++;
  if (errorStreak >= PLAYLIST.length) {
    toast("😕 कुनै गीत बज्न सकेन — playlist.js का id हरू जाँच्नुहोस्");
    return;
  }
  toast("यो गीत embed हुँदैन — अर्को बजाउँदै…");
  setTimeout(next, 1200);
}

/* ── Playback ── */
function playTrack(i) {
  current = (i + PLAYLIST.length) % PLAYLIST.length;
  const t = PLAYLIST[current];
  $("np-title").textContent = t.title;
  $("np-artist").textContent = t.artist;
  renderList();
  if (playerReady) player.loadVideoById(t.id);
}
const next = () => playTrack(current + 1);
const prev = () => playTrack(current - 1);

function togglePlay() {
  if (!playerReady) return;
  const st = player.getPlayerState();
  st === YT.PlayerState.PLAYING ? player.pauseVideo() : player.playVideo();
}

/* ── Progress / seek ── */
function fmt(s) {
  s = Math.max(0, Math.floor(s || 0));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
function updateProgress() {
  if (!playerReady) return;
  const dur = player.getDuration() || 0;
  const cur = player.getCurrentTime() || 0;
  $("t-cur").textContent = fmt(cur);
  $("t-dur").textContent = fmt(dur);
  $("seek-fill").style.width = dur ? (cur / dur) * 100 + "%" : "0%";
}
$("seekbar").addEventListener("click", (e) => {
  if (!playerReady) return;
  const r = e.currentTarget.getBoundingClientRect();
  const frac = (e.clientX - r.left) / r.width;
  player.seekTo(frac * (player.getDuration() || 0), true);
});

/* ── Playlist drawer ── */
function renderList() {
  const ul = $("track-list");
  ul.innerHTML = "";
  PLAYLIST.forEach((t, i) => {
    const li = document.createElement("li");
    li.className = i === current ? "active" : "";
    li.innerHTML =
      `<span class="num">${i + 1}</span>` +
      `<span><span class="t">${t.title}</span><small>${t.artist}</small></span>`;
    li.onclick = () => { playTrack(i); if (playerReady) player.playVideo(); };
    ul.appendChild(li);
  });
  syncRows();
}

/* ── Songs section (editorial rows) ── */
function buildRows() {
  const ol = $("song-rows");
  if (!ol) return;
  ol.innerHTML = "";
  PLAYLIST.forEach((t, i) => {
    const li = document.createElement("li");
    li.innerHTML =
      `<span class="row-num">${String(i + 1).padStart(2, "0")}</span>` +
      `<span class="row-title">${t.title}</span>` +
      `<span class="row-artist">${t.artist}</span>` +
      `<span class="row-play">▶</span>`;
    li.onclick = () => { playTrack(i); if (playerReady) player.playVideo(); };
    ol.appendChild(li);
  });
}
function syncRows() {
  const ol = $("song-rows");
  if (!ol) return;
  [...ol.children].forEach((li, i) => li.classList.toggle("active", i === current));
}

/* ── Panels ── */
const togglePanel = (id) => $(id).classList.toggle("hidden-panel");

/* ── Kite launcher 🪁 ── */
const KITE_COLORS = [
  ["#e14b4b", "#b23333"], ["#7b5cd6", "#5a41a8"], ["#2e9e6b", "#1f7a50"],
  ["#f59e0b", "#d97706"], ["#3b82f6", "#1d4ed8"], ["#ec4899", "#be185d"],
];
function launchKite() {
  const layer = $("kite-layer");
  const [fill, stroke] = KITE_COLORS[Math.floor(Math.random() * KITE_COLORS.length)];
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.setAttribute("class", "kite-launched");
  g.innerHTML =
    `<path d="M0,-28 L20,0 L0,28 L-20,0 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>` +
    `<line x1="0" y1="-28" x2="0" y2="28" stroke="${stroke}" stroke-width="1.5"/>` +
    `<line x1="-20" y1="0" x2="20" y2="0" stroke="${stroke}" stroke-width="1.5"/>` +
    `<path d="M0,28 q9,22 -5,40 q-10,18 4,34" fill="none" stroke="${fill}" stroke-width="3" stroke-linecap="round" stroke-dasharray="9 7"/>`;
  layer.appendChild(g);
  setTimeout(() => g.remove(), 9500);
  toast("चङ्गा चेट! 🪁");
}

/* ── The ping, as an actual pendulum ────────────────────────────────
   Drag the swing (or tap to push). Gravity and damping do the rest.
   Push it past FALL_AT degrees and the kid can't hold on — he tumbles
   off, picks himself up, walks back and climbs on again. */
const FALL_MS = 5400; // must match the kid-fall animation in style.css
const FALL_AT = 58;   // degrees of swing the kid can survive
const GRAVITY = 0.06; // angular pull toward centre, per frame
const DAMPING = 0.998;
const MUSIC_DRIVE = 0.004; // songs pump the swing, but only to MUSIC_MAX
const MUSIC_MAX = 22;

let angle = 4;      // degrees from straight down
let angVel = 0;     // degrees per frame
let dragging = false;
let fallTimer = null;

const swingEl = $("swing");
const pingEl = $("ping");
const sceneSvg = document.querySelector("#scene svg");

/* Pivot in screen pixels. Recomputed per gesture because the parallax
   layers, page scroll and viewport all move it. */
function pivotPoint() {
  if (typeof riveActive === "function" && riveActive()) return rivePivot();
  const pt = sceneSvg.createSVGPoint();
  pt.x = 0;
  pt.y = 4; // the lashing at the top of the A-frame, in #ping's own space
  return pt.matrixTransform(pingEl.getScreenCTM());
}

function angleToPointer(clientX, clientY, pivot) {
  // 0deg is straight down, positive is to the right
  const deg = (Math.atan2(clientX - pivot.x, clientY - pivot.y) * 180) / Math.PI;
  return Math.max(-82, Math.min(82, deg));
}

function knockRiderOff() {
  const faller = $("faller");
  if (faller.classList.contains("falling")) return; // already mid-tumble

  swingEl.classList.add("empty");
  faller.classList.add("falling");
  if (typeof riveFire === "function") { riveFire("knock"); riveSetFlag("isFalling", true); }
  toast("अँ! खस्यो 😄");

  clearTimeout(fallTimer);
  fallTimer = setTimeout(() => {
    faller.classList.remove("falling");
    swingEl.classList.remove("empty");
    if (typeof riveSetFlag === "function") riveSetFlag("isFalling", false);
  }, FALL_MS);
}
const riderIsOff = () => $("faller").classList.contains("falling");

function stepSwing() {
  if (!dragging) {
    angVel += -GRAVITY * Math.sin((angle * Math.PI) / 180);
    // A song keeps it going at a comfortable height — never enough on its
    // own to throw him off; that takes a shove from the visitor.
    if (
      !riderIsOff() &&
      document.body.classList.contains("playing") &&
      Math.abs(angle) < MUSIC_MAX
    ) {
      angVel += angVel >= 0 ? MUSIC_DRIVE : -MUSIC_DRIVE;
    }
    angVel *= DAMPING;
    angle += angVel;
  }

  swingEl.style.rotate = angle.toFixed(2) + "deg";
  // Only kick the legs once it's really moving.
  swingEl.classList.toggle("swinging", !riderIsOff() && Math.abs(angle) > 12);
  // Same physics drives the Rive artboard when one is present.
  if (typeof riveSetAngle === "function") riveSetAngle(angle);

  if (!riderIsOff() && Math.abs(angle) > FALL_AT) knockRiderOff();
  requestAnimationFrame(stepSwing);
}

let dragPrev = 0;
let didDrag = false; // a drag also fires click; don't let it double as a push

swingEl.addEventListener("pointerdown", (e) => {
  dragging = true;
  didDrag = false;
  swingEl.setPointerCapture(e.pointerId);
  dragPrev = angle = angleToPointer(e.clientX, e.clientY, pivotPoint());
  angVel = 0;
  e.preventDefault();
});
swingEl.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  angle = angleToPointer(e.clientX, e.clientY, pivotPoint());
  if (Math.abs(angle - dragPrev) > 0.4) didDrag = true;
  // Throw speed comes from how fast they dragged, lightly smoothed.
  angVel = angVel * 0.5 + (angle - dragPrev) * 0.5;
  dragPrev = angle;
});
function endDrag(e) {
  if (!dragging) return;
  dragging = false;
  try { swingEl.releasePointerCapture(e.pointerId); } catch (_) {}
  // Let go mid-arc and the throw carries him over the limit.
  if (!riderIsOff() && Math.abs(angle) > FALL_AT) knockRiderOff();
}
swingEl.addEventListener("pointerup", endDrag);
swingEl.addEventListener("pointercancel", endDrag);

/* A plain tap is one push, the way you'd shove a real swing — never enough
   on its own to unseat him, so touching him is safe. */
swingEl.addEventListener("click", () => {
  if (didDrag) { didDrag = false; return; }
  if (Math.abs(angVel) < 0.05) angVel = 0.9; // dead still — start it off
  else angVel += angVel > 0 ? 0.75 : -0.75;
});

/* ── Share ── */
async function share() {
  const data = { title: "दशैं घर", text: SITE.shareText, url: location.href };
  if (navigator.share) {
    try { await navigator.share(data); return; } catch (_) { /* cancelled */ }
  } else {
    try {
      await navigator.clipboard.writeText(`${SITE.shareText}\n${location.href}`);
      toast("Link copied! साथीहरूलाई पठाउनुहोस् 💌");
    } catch (_) {
      toast(location.href);
    }
  }
}

/* ── Countdown ── */
function countdown() {
  const el = $("countdown");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const dashami = new Date(SITE.dashamiDate + "T00:00:00");
  const days = Math.round((dashami - today) / 86400000);
  if (days > 0) el.textContent = `🎉 दशैं आउन ${days} दिन बाँकी`;
  else if (days >= -10) el.textContent = "🙏 शुभ विजयादशमी!";
  else el.textContent = "दशैं सकियो… अर्को वर्ष फेरि भेटौँला 🥲";

  const num = $("big-days-num"), label = $("big-days-label");
  if (num) {
    if (days > 0) { num.textContent = days; label.textContent = "दिन बाँकी"; }
    else if (days >= -10) { num.textContent = "🙏"; label.textContent = "शुभ विजयादशमी!"; }
    else { num.textContent = "365"; label.textContent = "दिन जति… अर्को वर्ष 🥲"; }
  }
}

/* ── Toast ── */
let toastTimer = null;
function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ── Entry ── */
$("enter-btn").addEventListener("click", () => {
  $("entry").classList.add("gone");
  const tryPlay = () => {
    if (playerReady) { playTrack(0); player.playVideo(); }
    else setTimeout(tryPlay, 300);
  };
  tryPlay();
});

/* ── Buttons ── */
$("btn-play").onclick = togglePlay;
$("btn-next").onclick = next;
$("btn-prev").onclick = prev;
$("btn-list").onclick = () => togglePanel("drawer");
$("btn-tv").onclick = () => togglePanel("tv");
$("btn-kite").onclick = launchKite;
$("btn-share").onclick = share;
$("volume").oninput = (e) => playerReady && player.setVolume(Number(e.target.value));

/* ── Keyboard ── */
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  switch (e.key) {
    case " ": e.preventDefault(); togglePlay(); break;
    case "ArrowRight": playerReady && player.seekTo(player.getCurrentTime() + 10, true); break;
    case "ArrowLeft":  playerReady && player.seekTo(Math.max(0, player.getCurrentTime() - 10), true); break;
    case "n": case "N": next(); break;
    case "p": case "P": prev(); break;
    case "l": case "L": togglePanel("drawer"); break;
    case "t": case "T": togglePanel("tv"); break;
    case "k": case "K": launchKite(); break;
  }
});

/* ── Visitor counts ───────────────────────────────────────────────────
   Preferred path: /api/presence, backed by Upstash Redis. Every tab
   heartbeats; the server ages out anyone who stopped, so the count is
   the real number of people here and falls when they leave.

   That endpoint returns 503 until its two env vars are set, so until
   then — and on any outage — we fall back to the keyless counter below,
   which can only approximate "opened the page recently". The label
   changes to match, so the badge never claims more than it knows. */
const VISITOR_ID = (() => {
  try {
    let v = sessionStorage.getItem("dg-vid");
    if (!v) {
      v = ([1e7] + -1e3 + -4e3).replace(/[018]/g, (c) =>
        (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
      ).replace(/-/g, "");
      sessionStorage.setItem("dg-vid", v);
    }
    return v;
  } catch (_) {
    return "anon" + Math.floor(Math.random() * 1e12).toString(36);
  }
})();

let presenceMode = null; // "live" once /api/presence answers, "recent" otherwise

function setLabels(mode) {
  if (presenceMode === mode) return;
  presenceMode = mode;
  const live = mode === "live";
  $("live-label").textContent = live ? "online" : "recent";
  $("live-label2").textContent = live ? "जना अहिले अनलाइन" : "जनाले भर्खरै हेरे";
  $("live").title = live
    ? "अहिले साइटमा भएका मान्छे"
    : "पछिल्लो ५ मिनेटमा साइट खोल्नेहरू";
}

/* Returns true if the real presence API answered. */
async function realPresence() {
  const fresh = !sessionStorage.getItem("dg-counted") ? "1" : "0";
  const r = await fetch(`/api/presence?id=${VISITOR_ID}&fresh=${fresh}`, {
    cache: "no-store",
  });
  if (!r.ok) return false;
  const { online, visits } = await r.json();
  if (fresh === "1") { try { sessionStorage.setItem("dg-counted", "1"); } catch (_) {} }
  setLabels("live");
  showLive(online);
  if (visits) {
    $("visits").textContent = Number(visits).toLocaleString("en-US");
  }
  return true;
}

/* ── Fallback: keyless counter ──
   abacus.jasoncameron.dev — free, no account, CORS-open, 30 req/10s.
   Each tab bumps a counter keyed to the current 5-minute slot exactly
   once, so the slot's value is how many tabs opened during it. Not
   presence: nothing is ever removed, so it only counts arrivals. */
const COUNT_API = "https://abacus.jasoncameron.dev";
const COUNT_NS = "dashain-ghar";
const SLOT_MS = 5 * 60 * 1000;
const slotNow = () => Math.floor(Date.now() / SLOT_MS);

/* Per-tab and survives reloads — a JS variable here meant every refresh
   counted as another person. */
const slotSeen = {
  get: () => Number(sessionStorage.getItem("dg-slot") || 0),
  set: (s) => { try { sessionStorage.setItem("dg-slot", String(s)); } catch (_) {} },
};

async function countCall(path) {
  const r = await fetch(`${COUNT_API}/${path}`, { cache: "no-store" });
  if (!r.ok) throw new Error(r.status);
  return (await r.json()).value;
}

const HOUSES = [...document.querySelectorAll(".village-house")];

/* One house per person watching. Two always stand, so an empty village is
   never a sad one. */
function buildVillage(online) {
  for (const h of HOUSES) {
    h.classList.toggle("built", online >= Number(h.dataset.at));
  }
}

const POOL_KITES = [...document.querySelectorAll(".viz-kite")];

/* And one kite overhead for each of them. */
function buildKites(online) {
  for (const k of POOL_KITES) {
    k.classList.toggle("flying", online >= Number(k.dataset.at));
  }
}

function showLive(n) {
  const txt = String(n);
  $("live-n").textContent = txt;
  $("live-n2").textContent = txt;
  $("live").hidden = false;
  $("visit-line").hidden = false;
  buildVillage(n);
  buildKites(n);
  if (typeof riveSetNumber === "function") riveSetNumber("online", n);
}

/* Raise the two base houses immediately, rather than leaving the hillside
   bare until the first count lands. */
buildVillage(1);
buildKites(1);

async function fallbackPresence() {
  const slot = slotNow();
  try {
    // One bump per tab per slot; afterwards just read.
    const already = slotSeen.get() === slot;
    const cur = await countCall(`${already ? "get" : "hit"}/${COUNT_NS}/on-${slot}`);
    slotSeen.set(slot);

    let prev = 0;
    try { prev = await countCall(`get/${COUNT_NS}/on-${slot - 1}`); } catch (_) {}

    setLabels("recent");
    showLive(Math.max(1, cur || 0, prev || 0));
  } catch (_) {
    // Counter service unreachable — leave the badge hidden rather than
    // showing a broken dash.
  }
}

async function fallbackVisits() {
  try {
    const fresh = !sessionStorage.getItem("dg-counted");
    const total = await countCall(`${fresh ? "hit" : "get"}/${COUNT_NS}/visits`);
    if (fresh) sessionStorage.setItem("dg-counted", "1");
    $("visits").textContent = total.toLocaleString("en-US");
    $("visit-line").hidden = false;
  } catch (_) {}
}

/* Real presence beats every 15s so a closed tab ages out inside 40s;
   the fallback is cheaper to poll slowly. */
let beatTimer = null;
async function tick() {
  let live = false;
  try { live = await realPresence(); } catch (_) {}
  if (!live) {
    await fallbackPresence();
    if (presenceMode !== "live") await fallbackVisits();
  }
  clearTimeout(beatTimer);
  beatTimer = setTimeout(tick, live ? 15000 : 45000);
}
tick();
// A backgrounded tab stops ticking; catch up the moment it's looked at.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) tick();
});

/* ── Wish wall ────────────────────────────────────────────────────────
   Wishes live in Redis behind /api/wishes. They render twice: as a list
   in the section, and as kites drifting across the hero. Everything goes
   through textContent — a wish is data, never markup. */
let WISHES = [];
let wishCursor = 0;
let wishTimer = null;

function renderWishList() {
  const ul = $("wish-list");
  ul.innerHTML = "";
  for (const w of WISHES.slice(0, 12)) {
    const li = document.createElement("li");
    const kite = document.createElement("span");
    kite.className = "w-kite";
    kite.textContent = "🪁";
    const text = document.createElement("span");
    text.className = "w-text";
    text.textContent = w.t;
    li.append(kite, text);
    if (w.n) {
      const name = document.createElement("span");
      name.className = "w-name";
      name.textContent = "— " + w.n;
      li.append(name);
    }
    ul.appendChild(li);
  }
}

function floatWish(w) {
  const sky = $("wish-sky");
  if (!sky || document.hidden) return;
  const el = document.createElement("div");
  el.className = "wish-float";
  el.style.top = 6 + Math.random() * 38 + "%";
  el.style.setProperty("--dur", (22 + Math.random() * 12).toFixed(1) + "s");
  const kite = document.createElement("span");
  kite.textContent = "🪁";
  const text = document.createElement("span");
  text.textContent = w.t;
  el.append(kite, text);
  if (w.n) {
    const name = document.createElement("small");
    name.textContent = "— " + w.n;
    el.append(name);
  }
  el.addEventListener("animationend", () => el.remove());
  sky.appendChild(el);
}

function startWishSky() {
  clearInterval(wishTimer);
  if (!WISHES.length || reduceMotion) return;
  const every = matchMedia("(pointer: coarse)").matches ? 12000 : 7000;
  wishTimer = setInterval(() => {
    if ($("wish-sky").childElementCount >= 3) return;
    floatWish(WISHES[wishCursor % WISHES.length]);
    wishCursor++;
  }, every);
  floatWish(WISHES[0]);
  wishCursor = 1;
}

async function loadWishes() {
  try {
    const r = await fetch("/api/wishes");
    if (!r.ok) throw new Error(r.status);
    WISHES = (await r.json()).wishes || [];
    renderWishList();
    startWishSky();
  } catch (_) {
    // No Redis (or offline): hide the section and its nav link quietly.
    $("wishes").style.display = "none";
    document.querySelector('a[href="#wishes"]').style.display = "none";
  }
}

$("wish-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector("button");
  const text = $("wish-text").value.trim();
  const name = $("wish-name").value.trim();
  if (text.length < 2) return;
  btn.disabled = true;
  try {
    const r = await fetch("/api/wishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, name }),
    });
    if (r.status === 429) { toast("बिस्तारै! एकछिनमा फेरि 🙂"); return; }
    if (!r.ok) { toast("पठाउन सकिएन — फेरि प्रयास गर्नुहोस्"); return; }
    $("wish-text").value = "";
    const mine = { n: name, t: text };
    WISHES.unshift(mine);
    renderWishList();
    floatWish(mine);
    toast("तपाईंको शुभकामना आकाशमा! 🪁");
  } catch (_) {
    toast("पठाउन सकिएन — फेरि प्रयास गर्नुहोस्");
  } finally {
    btn.disabled = false;
  }
});

loadWishes();
setInterval(() => { if (!document.hidden) loadWishes(); }, 120000);

/* ── Greeting card maker ─────────────────────────────────────────────
   Draws the dusk scene onto a 1200x630 canvas with the visitor's name,
   entirely client-side. Redrawn on every keystroke; Mukta is awaited
   once so the first paint isn't in a fallback font. */
const cardCanvas = $("card-canvas");

function drawCard(name, family) {
  const x = cardCanvas.getContext("2d");
  const W = 1200, H = 630;

  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#3b4a7a"); sky.addColorStop(0.38, "#7c5a8a");
  sky.addColorStop(0.66, "#d4735a"); sky.addColorStop(1, "#ffb26a");
  x.fillStyle = sky; x.fillRect(0, 0, W, H);

  x.fillStyle = "#ffeedd";
  for (const [sx, sy, r] of [[140,80,3],[420,52,2],[700,90,2.5],[1080,60,2],[260,130,1.8],[920,110,2]]) {
    x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill();
  }
  // crescent
  x.fillStyle = "#ffe9c9";
  x.beginPath(); x.arc(1030, 110, 26, 0, 7); x.fill();
  x.fillStyle = "#6b5583";
  x.beginPath(); x.arc(1041, 102, 24, 0, 7); x.fill();

  x.fillStyle = "#6e6489";
  for (const [a, apex, b] of [[-40,[160,180],360],[240,[470,140],700],[580,[800,190],1020],[900,[1110,160],1320]]) {
    x.beginPath(); x.moveTo(a, 380); x.lineTo(apex[0], apex[1]); x.lineTo(b, 380); x.closePath(); x.fill();
  }
  x.fillStyle = "#ffd9c4";
  for (const [px, py] of [[160,180],[470,140],[800,190],[1110,160]]) {
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + 46, py + 48);
    x.lineTo(px + 20, py + 52); x.lineTo(px, py + 30);
    x.lineTo(px - 20, py + 54); x.lineTo(px - 44, py + 46); x.closePath(); x.fill();
  }

  const glow = x.createRadialGradient(905, 352, 10, 905, 352, 150);
  glow.addColorStop(0, "rgba(255,209,138,0.9)"); glow.addColorStop(1, "rgba(255,209,138,0)");
  x.fillStyle = glow; x.fillRect(755, 202, 300, 300);
  x.fillStyle = "#ff9e4a"; x.beginPath(); x.arc(905, 352, 48, 0, 7); x.fill();

  for (const [d, col] of [
    ["M0,400 Q200,340 400,384 Q610,428 820,376 Q1020,340 1200,386 L1200,630 L0,630 Z", "#6d7550"],
    ["M0,470 Q260,408 520,456 Q780,504 1040,450 Q1140,432 1200,458 L1200,630 L0,630 Z", "#42552d"],
    ["M0,540 Q300,505 600,528 Q900,551 1200,522 L1200,630 L0,630 Z", "#33491f"],
  ]) {
    x.fillStyle = col; x.fill(new Path2D(d));
  }

  // kite
  x.save(); x.translate(830, 300);
  x.fillStyle = "#c23a44"; x.strokeStyle = "#8e2531"; x.lineWidth = 4;
  x.beginPath(); x.moveTo(0, -58); x.lineTo(36, 0); x.lineTo(0, 58); x.lineTo(-36, 0);
  x.closePath(); x.fill(); x.stroke();
  x.lineWidth = 3;
  x.beginPath(); x.moveTo(0, -58); x.lineTo(0, 58); x.moveTo(-36, 0); x.lineTo(36, 0); x.stroke();
  x.strokeStyle = "#c23a44"; x.lineWidth = 5; x.setLineDash([14, 11]);
  x.beginPath(); x.moveTo(0, 58); x.quadraticCurveTo(16, 98, -9, 130);
  x.quadraticCurveTo(-27, 160, 7, 192); x.stroke();
  x.restore();

  x.fillStyle = "#fff3dc";
  x.font = "800 118px Mukta, sans-serif";
  x.fillText("शुभ विजयादशमी", 70, 300);
  x.font = "600 40px Mukta, sans-serif";
  x.fillStyle = "#ffe2b8";
  x.fillText("२०८३ — दशैंको हार्दिक मंगलमय शुभकामना", 72, 366);

  if (name) {
    x.font = "700 44px Mukta, sans-serif";
    x.fillStyle = "#fff3dc";
    const who = family ? name + " र परिवारको तर्फबाट" : name + "को तर्फबाट";
    x.fillText(who, 72, 480);
  }

  x.font = "700 26px Mukta, sans-serif";
  x.fillStyle = "rgba(255,226,184,0.85)";
  x.fillText("dashain-ghar.vercel.app  🪁", 72, 576);
  x.fillStyle = "#ff9e4a"; x.fillRect(66, 592, 380, 6);
}

function redrawCard() {
  drawCard($("card-name").value.trim(), $("card-family").checked);
}

/* Draw once the Devanagari face is really loaded, and again on changes. */
document.fonts.load('800 118px Mukta', "दशैं").then(redrawCard).catch(redrawCard);
$("card-name").addEventListener("input", redrawCard);
$("card-family").addEventListener("change", redrawCard);

function cardBlob() {
  return new Promise((resolve) => cardCanvas.toBlob(resolve, "image/png"));
}

$("card-download").onclick = async () => {
  const blob = await cardBlob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "subha-bijaya-dashami.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast("कार्ड सेभ भयो! 🎉");
};

$("card-share").onclick = async () => {
  const blob = await cardBlob();
  const file = new File([blob], "subha-bijaya-dashami.png", { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: "शुभ विजयादशमी",
        text: SITE.shareText,
      });
      return;
    } catch (_) { /* cancelled */ }
  } else {
    $("card-download").onclick();
  }
};

/* ── Viral-site chrome: progress bar, scroll reveals, nav ── */
addEventListener("scroll", () => {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  $("progress").style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
}, { passive: true });

const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }),
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

$("nav-share").onclick = () => share();
$("foot-share").onclick = () => share();

/* ── Ambient animation: parallax + petals ── */
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// The pendulum only runs when motion is welcome; otherwise it hangs still.
if (reduceMotion) swingEl.style.rotate = "0deg";
else requestAnimationFrame(stepSwing);

// mouse parallax — each .plx layer drifts by its data-depth, eased with lerp
if (!reduceMotion && matchMedia("(pointer: fine)").matches) {
  const layers = [...document.querySelectorAll(".plx")].map((el) => ({
    el,
    depth: Number(el.dataset.depth) || 8,
  }));
  let tx = 0, ty = 0, x = 0, y = 0;
  addEventListener("mousemove", (e) => {
    tx = e.clientX / innerWidth - 0.5;
    ty = e.clientY / innerHeight - 0.5;
  });
  (function tick() {
    x += (tx - x) * 0.05;
    y += (ty - y) * 0.05;
    for (const l of layers) {
      l.el.style.transform =
        `translate(${(-x * l.depth).toFixed(2)}px, ${(-y * l.depth * 0.6).toFixed(2)}px)`;
    }
    requestAnimationFrame(tick);
  })();
}

// falling sayapatri petals — denser while music plays, and far thinner on
// phones, where each petal is another element to composite every frame
const PETAL_CAP = matchMedia("(pointer: coarse)").matches ? 10 : 42;
const PETAL_EVERY = matchMedia("(pointer: coarse)").matches ? 1600 : 900;
// falling sayapatri petals — denser while music plays
function spawnPetal() {
  const p = document.createElement("div");
  p.className = "petal";
  const size = 8 + Math.random() * 9;
  p.style.left = Math.random() * 100 + "vw";
  p.style.width = size + "px";
  p.style.height = size * 0.78 + "px";
  p.style.setProperty("--dur", (7 + Math.random() * 8).toFixed(1) + "s");
  p.style.setProperty(
    "--sway",
    Math.round((35 + Math.random() * 85) * (Math.random() < 0.5 ? -1 : 1)) + "px"
  );
  $("petals").appendChild(p);
  setTimeout(() => p.remove(), 16000);
}
if (!reduceMotion) {
  setInterval(() => {
    const burst = document.body.classList.contains("playing") ? 2 : 1;
    if ($("petals").childElementCount < PETAL_CAP) {
      for (let i = 0; i < burst; i++) spawnPetal();
    }
  }, PETAL_EVERY);
}

/* ── Init ── */
$("np-title").textContent = PLAYLIST[0].title;
$("np-artist").textContent = PLAYLIST[0].artist;
buildRows();
renderList();
countdown();
