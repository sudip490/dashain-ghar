/* ── The sky follows the real clock in Nepal ──────────────────────────
 * NPT is UTC+5:45 with no DST. Four palettes; the SVG is authored at
 * dusk, so applying that mode is a no-op and any failure below simply
 * leaves the authored scene alone. Only gradient stops, one transform
 * and a body attribute change — geometry never moves.
 */
(function () {
  const PALETTES = {"day": {"sky": [["0%", "#7cc0e8", null], ["40%", "#b9dee0", null], ["72%", "#e8ecd2", null], ["100%", "#ffe6ad", null]], "snow": [["0%", "#ffffff", null], ["100%", "#cfe2f0", null]], "rock": [["0%", "#b8cbdd", null], ["100%", "#8fa8bf", null]], "hillFar": [["0%", "#a6c294", null], ["100%", "#7fa26c", null]], "hillMid": [["0%", "#8fb673", null], ["100%", "#688f4f", null]], "hillNear": [["0%", "#7cae5c", null], ["100%", "#55863d", null]], "meadow": [["0%", "#79a854", null], ["100%", "#42702c", null]], "river": [["0%", "#cfeaf5", null], ["100%", "#84c3dd", null]], "haze": [["0%", "#cfe4ee", "0"], ["42%", "#cfe4ee", "0.5"], ["100%", "#cfe4ee", "0"]], "sunGlow": [["0%", "#fff3c4", "0.95"], ["100%", "#fff3c4", "0"]], "leafFar": [["0%", "#8fbc6e", null], ["55%", "#6b9c50", null], ["100%", "#4a7538", null]], "leafNear": [["0%", "#7fb35f", null], ["50%", "#568c40", null], ["100%", "#33602a", null]], "bark": [["0%", "#4a3524", null], ["55%", "#6d4e33", null], ["100%", "#3c2a1c", null]], "skinLit": [["0%", "#d99a66", null], ["55%", "#e8b27d", null], ["100%", "#f6cf9f", null]], "redLit": [["0%", "#a82c37", null], ["55%", "#d33f49", null], ["100%", "#e8656d", null]], "blueLit": [["0%", "#245f92", null], ["55%", "#2f7dbf", null], ["100%", "#5aa3dc", null]], "goldLit": [["0%", "#b87f22", null], ["55%", "#e0a33c", null], ["100%", "#f3c468", null]], "wallLit": [["0%", "#dfcda6", null], ["65%", "#f2e3c4", null], ["100%", "#fdf3dc", null]], "roofLit": [["0%", "#5d3620", null], ["60%", "#7c4a2d", null], ["100%", "#9a6440", null]], "bandLit": [["0%", "#a8552b", null], ["60%", "#c96f3c", null], ["100%", "#dd9061", null]], "contact": [["0%", "#24401c", "0.42"], ["60%", "#24401c", "0.20"], ["100%", "#24401c", "0"]], "winGlow": [["0%", "#7a5433", null], ["100%", "#5a3a22", null]]}, "dusk": {"sky": [["0%", "#3b4a7a", null], ["35%", "#7c5a8a", null], ["62%", "#d4735a", null], ["82%", "#ff9e5e", null], ["100%", "#ffd98a", null]], "snow": [["0%", "#ffd9c4", null], ["100%", "#b98ba8", null]], "rock": [["0%", "#6e6489", null], ["100%", "#4c4569", null]], "hillFar": [["0%", "#8f9668", null], ["100%", "#6d7550", null]], "hillMid": [["0%", "#74814f", null], ["100%", "#55613a", null]], "hillNear": [["0%", "#5f7342", null], ["100%", "#42552d", null]], "meadow": [["0%", "#567238", null], ["100%", "#33491f", null]], "river": [["0%", "#ffc987", null], ["55%", "#d9926f", null], ["100%", "#8a6d8e", null]], "haze": [["0%", "#e8b088", "0"], ["42%", "#e8b088", "0.45"], ["100%", "#e8b088", "0"]], "sunGlow": [["0%", "#ffd18a", "0.95"], ["100%", "#ffd18a", "0"]], "leafFar": [["0%", "#8a9560", null], ["55%", "#66784a", null], ["100%", "#4a5836", null]], "leafNear": [["0%", "#74874e", null], ["50%", "#52683a", null], ["100%", "#34482a", null]], "bark": [["0%", "#3a2a1e", null], ["55%", "#5d4128", null], ["100%", "#2e2115", null]], "skinLit": [["0%", "#b87747", null], ["55%", "#daa06b", null], ["100%", "#ffc890", null]], "redLit": [["0%", "#8e2531", null], ["55%", "#c23a44", null], ["100%", "#e86a5e", null]], "blueLit": [["0%", "#1d4a74", null], ["55%", "#2a6ba3", null], ["100%", "#5e97c9", null]], "goldLit": [["0%", "#9c6a1d", null], ["55%", "#cf9636", null], ["100%", "#f0bd63", null]], "wallLit": [["0%", "#c4a578", null], ["65%", "#e8cfa0", null], ["100%", "#ffe6ba", null]], "roofLit": [["0%", "#4a2a18", null], ["60%", "#6d4028", null], ["100%", "#96603c", null]], "bandLit": [["0%", "#8e4522", null], ["60%", "#b96334", null], ["100%", "#d98a55", null]], "winGlow": [["0%", "#fff3c0", null], ["55%", "#ffbe66", null], ["100%", "#a85a20", null]], "contact": [["0%", "#221c30", "0.5"], ["60%", "#221c30", "0.24"], ["100%", "#221c30", "0"]]}, "dawn": {"sky": [["0%", "#6b7ab8", null], ["38%", "#c98ba0", null], ["70%", "#ffb98a", null], ["100%", "#ffe0ae", null]], "snow": [["0%", "#fff0e0", null], ["100%", "#d0a8c0", null]], "rock": [["0%", "#8a7d9c", null], ["100%", "#655a7d", null]], "hillFar": [["0%", "#a6c294", null], ["100%", "#7fa26c", null]], "hillMid": [["0%", "#8fb673", null], ["100%", "#688f4f", null]], "hillNear": [["0%", "#7cae5c", null], ["100%", "#55863d", null]], "meadow": [["0%", "#79a854", null], ["100%", "#42702c", null]], "river": [["0%", "#ffe0b0", null], ["55%", "#c9d4e8", null], ["100%", "#8fb8d4", null]], "haze": [["0%", "#f0c8a8", "0"], ["42%", "#f0c8a8", "0.5"], ["100%", "#f0c8a8", "0"]], "sunGlow": [["0%", "#ffe2a8", "0.95"], ["100%", "#ffe2a8", "0"]], "leafFar": [["0%", "#8fbc6e", null], ["55%", "#6b9c50", null], ["100%", "#4a7538", null]], "leafNear": [["0%", "#7fb35f", null], ["50%", "#568c40", null], ["100%", "#33602a", null]], "bark": [["0%", "#4a3524", null], ["55%", "#6d4e33", null], ["100%", "#3c2a1c", null]], "skinLit": [["0%", "#d99a66", null], ["55%", "#e8b27d", null], ["100%", "#f6cf9f", null]], "redLit": [["0%", "#a82c37", null], ["55%", "#d33f49", null], ["100%", "#e8656d", null]], "blueLit": [["0%", "#245f92", null], ["55%", "#2f7dbf", null], ["100%", "#5aa3dc", null]], "goldLit": [["0%", "#b87f22", null], ["55%", "#e0a33c", null], ["100%", "#f3c468", null]], "wallLit": [["0%", "#dfcda6", null], ["65%", "#f2e3c4", null], ["100%", "#fdf3dc", null]], "roofLit": [["0%", "#5d3620", null], ["60%", "#7c4a2d", null], ["100%", "#9a6440", null]], "bandLit": [["0%", "#a8552b", null], ["60%", "#c96f3c", null], ["100%", "#dd9061", null]], "contact": [["0%", "#24401c", "0.42"], ["60%", "#24401c", "0.20"], ["100%", "#24401c", "0"]], "winGlow": [["0%", "#ffe9b0", null], ["55%", "#e8b070", null], ["100%", "#8a5a30", null]]}, "night": {"sky": [["0%", "#0d1530", null], ["45%", "#1c2a55", null], ["80%", "#2c3e6b", null], ["100%", "#43406f", null]], "snow": [["0%", "#d9e2f0", null], ["100%", "#7d88ab", null]], "rock": [["0%", "#3c3a55", null], ["100%", "#262438", null]], "hillFar": [["0%", "#3d4a36", null], ["100%", "#2b3526", null]], "hillMid": [["0%", "#33402a", null], ["100%", "#232e1c", null]], "hillNear": [["0%", "#2a3820", null], ["100%", "#1b2614", null]], "meadow": [["0%", "#22331a", null], ["100%", "#131f0d", null]], "river": [["0%", "#3a4a6b", null], ["55%", "#28355c", null], ["100%", "#1a2340", null]], "haze": [["0%", "#3a4a6b", "0"], ["42%", "#3a4a6b", "0.4"], ["100%", "#3a4a6b", "0"]], "sunGlow": [["0%", "#cfd8f0", "0.5"], ["100%", "#cfd8f0", "0"]], "leafFar": [["0%", "#3d4a36", null], ["55%", "#2c3826", null], ["100%", "#1f2a1a", null]], "leafNear": [["0%", "#33402a", null], ["50%", "#242f1e", null], ["100%", "#161f10", null]], "bark": [["0%", "#3a2a1e", null], ["55%", "#5d4128", null], ["100%", "#2e2115", null]], "skinLit": [["0%", "#b87747", null], ["55%", "#daa06b", null], ["100%", "#ffc890", null]], "redLit": [["0%", "#8e2531", null], ["55%", "#c23a44", null], ["100%", "#e86a5e", null]], "blueLit": [["0%", "#1d4a74", null], ["55%", "#2a6ba3", null], ["100%", "#5e97c9", null]], "goldLit": [["0%", "#9c6a1d", null], ["55%", "#cf9636", null], ["100%", "#f0bd63", null]], "wallLit": [["0%", "#6b5a44", null], ["65%", "#8a765a", null], ["100%", "#a08a68", null]], "roofLit": [["0%", "#4a2a18", null], ["60%", "#6d4028", null], ["100%", "#96603c", null]], "bandLit": [["0%", "#8e4522", null], ["60%", "#b96334", null], ["100%", "#d98a55", null]], "winGlow": [["0%", "#fff3c0", null], ["45%", "#ffbe66", null], ["100%", "#9c5220", null]], "contact": [["0%", "#0a0d1c", "0.55"], ["60%", "#0a0d1c", "0.28"], ["100%", "#0a0d1c", "0"]]}};

  /* Where the sun stands, as a translation of the dusk-authored group. */
  const SUN_AT = { dawn: "translate(-730,10)", day: "translate(180,-232)", dusk: "", night: "" };

  function nptHour() {
    return ((Date.now() / 3600000) + 5.75) % 24;
  }
  function mode(h) {
    if (h >= 5 && h < 8) return "dawn";
    if (h >= 8 && h < 16.75) return "day";
    if (h >= 16.75 && h < 19.25) return "dusk";
    return "night";
  }

  const SVGNS = "http://www.w3.org/2000/svg";
  function applyPalette(name) {
    const p = PALETTES[name];
    for (const gid in p) {
      const el = document.getElementById(gid);
      if (!el) continue;
      while (el.firstChild) el.removeChild(el.firstChild);
      for (const [off, col, op] of p[gid]) {
        const st = document.createElementNS(SVGNS, "stop");
        st.setAttribute("offset", off);
        st.setAttribute("stop-color", col);
        if (op != null) st.setAttribute("stop-opacity", op);
        el.appendChild(st);
      }
    }
  }

  let current = null;
  function applySky() {
    const m = mode(nptHour());
    if (m === current) return;
    current = m;
    try {
      applyPalette(m);
      const sun = document.getElementById("sun");
      if (sun) sun.setAttribute("transform", SUN_AT[m] || "");
      document.body.dataset.sky = m;
    } catch (_) {
      /* leave the authored dusk exactly as it is */
    }
  }

  applySky();
  setInterval(applySky, 10 * 60 * 1000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) applySky();
  });
})();
