/* ── Optional Rive upgrade ────────────────────────────────────────────
 *
 * The hand-drawn SVG scene is the default and always works. If a file
 * named scene.riv is present at the site root, this swaps the linge ping
 * for it: proper bones, mesh deformation and GPU rendering, driven by the
 * same pendulum physics already in app.js.
 *
 * Nothing here runs unless that file exists — a HEAD request decides, so
 * visitors never download the ~700KB runtime for nothing.
 *
 * ── What the .riv must contain ──────────────────────────────────────
 *
 *   Artboard        "Ping"
 *   State machine   "PingMachine"
 *
 *   Bound properties on the default view model (Data Binding panel):
 *     swingAngle  number   degrees from vertical, -80..80, set every frame
 *     isFalling   boolean  true while the child is off the swing
 *     isPlaying   boolean  true while a song is playing
 *     online      number   how many people are on the site
 *     knock       trigger  fired the instant he loses his grip
 *
 *   Lay the artboard out so the swing's pivot sits at 27% across and 41%
 *   down, matching where the SVG ping hangs; PIVOT below adjusts that.
 *
 * Rive's current runtime drives animation through view-model properties
 * rather than the older state-machine inputs, so data binding is tried
 * first and the legacy input API is used only as a fallback.
 */

const RIVE_SRC = "/scene.riv";
const RIVE_CDN = "https://unpkg.com/@rive-app/webgl2@2";
const PIVOT = { x: 0.27, y: 0.41 }; // where the swing hangs on the artboard

let riveScene = null;
let riveProps = null;

/* Wraps either a data-binding view model or a legacy state-machine input
   list behind one setter, so the .riv can be authored either way. */
function bindProps(r) {
  const vmi = r.viewModelInstance;
  if (vmi) {
    const num = {}, bool = {}, trig = {};
    const get = (cache, kind, name) => {
      if (!(name in cache)) {
        try { cache[name] = vmi[kind](name); } catch (_) { cache[name] = null; }
      }
      return cache[name];
    };
    return {
      number: (n, v) => { const p = get(num, "number", n); if (p) p.value = v; },
      boolean: (n, v) => { const p = get(bool, "boolean", n); if (p) p.value = v; },
      trigger: (n) => { const p = get(trig, "trigger", n); if (p) p.trigger(); },
    };
  }

  // Legacy: state machine inputs keyed by name.
  let inputs = [];
  try { inputs = r.stateMachineInputs("PingMachine") || []; } catch (_) {}
  const byName = Object.fromEntries(inputs.map((i) => [i.name, i]));
  return {
    number: (n, v) => { if (byName[n]) byName[n].value = v; },
    boolean: (n, v) => { if (byName[n]) byName[n].value = v; },
    trigger: (n) => { if (byName[n] && byName[n].fire) byName[n].fire(); },
  };
}

async function loadRiveScene() {
  // Is there a file at all? Cheapest possible check.
  try {
    const head = await fetch(RIVE_SRC, { method: "HEAD" });
    if (!head.ok) return false;
  } catch (_) {
    return false;
  }

  await new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = RIVE_CDN;
    el.onload = resolve;
    el.onerror = reject;
    document.head.appendChild(el);
  });
  if (!window.rive) return false;

  const canvas = $("rive-canvas");
  canvas.hidden = false;

  await new Promise((resolve) => {
    riveScene = new window.rive.Rive({
      src: RIVE_SRC,
      canvas,
      autoplay: true,
      autoBind: true,
      artboard: "Ping",
      stateMachines: "PingMachine",
      onLoad: () => {
        riveScene.resizeDrawingSurfaceToCanvas();
        riveProps = bindProps(riveScene);
        resolve();
      },
    });
  });

  addEventListener("resize", () => riveScene.resizeDrawingSurfaceToCanvas());

  // Hand the ping over: hide the SVG one, move the grab area to the canvas.
  document.getElementById("ping").style.display = "none";
  canvas.style.pointerEvents = "auto";
  document.body.classList.add("rive-on");
  return true;
}

/* app.js calls these; both are no-ops until a .riv is actually running. */
function riveSetAngle(deg) {
  if (riveProps) riveProps.number("swingAngle", deg);
}
function riveSetFlag(name, on) {
  if (riveProps) riveProps.boolean(name, on);
}
function riveFire(name) {
  if (riveProps) riveProps.trigger(name);
}
function riveSetNumber(name, v) {
  if (riveProps) riveProps.number(name, v);
}
/* The canvas has no SVG geometry to measure, so the pivot comes from the
   documented artboard fraction instead of getScreenCTM. */
function rivePivot() {
  const r = $("rive-canvas").getBoundingClientRect();
  return { x: r.left + r.width * PIVOT.x, y: r.top + r.height * PIVOT.y };
}
const riveActive = () => Boolean(riveProps);

loadRiveScene().catch(() => {
  /* Any failure at all — missing file, offline CDN, malformed artboard —
     leaves the SVG scene exactly as it was. */
});
