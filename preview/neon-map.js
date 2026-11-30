/* LEONIDA neon map renderer.
 * Visual design (palette, glow, typography, zoom staging) is original to LEONIDA,
 * matched to the LEONIDA accueil/carte mockups: teal water, green land, lime coast, silver roads.
 * Coast, road and label coordinates come from the already attributed
 * Open GTA 6 Map atlas (CC BY 4.0), in the same gtadb-1024 space as the
 * catalogues. No Rockstar or MyGTA6Map imagery is copied or traced.
 * Point placement uses the identity transform; see calibrate().
 */
(function (root) {
  "use strict";
  const TRANSFORM = Object.freeze({ sx: 1, sy: 1, tx: 0, ty: 0 });
  const CONTROL_NAMES = Object.freeze([
    "Vice City", "Vice Beach", "Gloriana Key", "Hamlet", "Capri",
    "Key Lento", "Watson Bay", "Port Gellhorn", "Ambrosia", "Waning Sands"
  ]);
  const palettes = {
    dark: {
      sea: ["#001018", "#002536", "#003848"],
      shallow: "#0a6e7c",
      land: ["#2a5a28", "#3a6e30", "#2d5528"],
      park: "#4a8a32",
      urban: "#6e6a72",
      paved: "#7c7880",
      building: "#8a8490",
      sand: "#8a7a58",
      coast: ["#1ee08a55", "#5CFF9A", "#c8ffe0"],
      shore: "#9affc8",
      casing: "#0a1810",
      minor: "#8a9088",
      street: "#d0cec8",
      main: "#e8e6e0",
      highway: "#f6f4ee",
      label: "#f4fff8",
      halo: "#0a1a14"
    },
    light: {
      sea: ["#c8e4e8", "#b4d8de", "#9eccd4"],
      shallow: "#7ec8d0",
      land: ["#c5deb0", "#b4d49a", "#a8c890"],
      park: "#9ccc70",
      urban: "#c8c4c8",
      paved: "#b8b4b8",
      building: "#a8a2aa",
      sand: "#e0d4b0",
      coast: ["#1aa86a66", "#1e9a58", "#0a5a40"],
      shore: "#0a6a48",
      casing: "#e8f0e4",
      minor: "#8a9088",
      street: "#4a4e4a",
      main: "#2a2e2a",
      highway: "#1a1e1a",
      label: "#102018",
      halo: "#f4faf4"
    }
  };
  const roads = [
    { kind: "minor", min: 2.0, full: 4.5, width: .42, cap: 1.6, casing: .45 },
    { kind: "street", min: .55, full: 1.8, width: .62, cap: 2.4, casing: .55 },
    { kind: "main", min: 0.12, full: .7, width: 1.05, cap: 3.4, casing: .75 },
    { kind: "highway", min: 0, full: .35, width: 1.45, cap: 4.6, casing: 1.0 }
  ];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const winding = new WeakMap();
  function orientation(ring) {
    if (winding.has(ring)) return winding.get(ring);
    let a = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    const sign = a >= 0 ? 1 : -1;
    winding.set(ring, sign);
    return sign;
  }
  function roadStyle(spec, scale) {
    if (scale < spec.min) return null;
    const fade = spec.min ? clamp(.25 + .75 * (scale - spec.min) / Math.max(.001, spec.full - spec.min), .25, 1) : 1;
    const width = Math.min(spec.cap, spec.width * Math.max(.8, Math.pow(scale, .39)));
    return { width, casing: width + spec.casing * Math.min(2, Math.max(.55, Math.pow(scale, .28))), opacity: fade };
  }
  function world(p) {
    return { x: p.x * TRANSFORM.sx + TRANSFORM.tx, y: p.y * TRANSFORM.sy + TRANSFORM.ty };
  }
  function draw(ctx, atlas, view, width, height, theme) {
    const style = palettes[theme] || palettes.dark, scale = view.scale;
    const left = view.x - width / (2 * scale), top = view.y - height / (2 * scale);
    const right = left + width / scale, bottom = top + height / scale, pad = 16 / scale;
    const visible = ([x0, y0, x1, y1]) => x0 <= right + pad && y0 <= bottom + pad && x1 >= left - pad && y1 >= top - pad;
    const X = x => (x - left) * scale, Y = y => (y - top) * scale;
    const tolerance = scale < 1 ? .55 : scale < 3 ? .32 : 0;
    const trace = (lines, close = false) => {
      for (const line of lines) {
        if (!line.length) continue;
        ctx.moveTo(X(line[0][0]), Y(line[0][1]));
        let last = line[0];
        for (let i = 1; i < line.length; i++) {
          const p = line[i];
          if (i !== line.length - 1 && tolerance && Math.hypot(p[0] - last[0], p[1] - last[1]) * scale < tolerance) continue;
          ctx.lineTo(X(p[0]), Y(p[1])); last = p;
        }
        if (close) ctx.closePath();
      }
    };
    const fillAreas = (areas, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const area of areas) if (visible(area)) {
        for (const [i, ring] of area[4].entries()) {
          if (!ring.length) continue;
          const reverse = orientation(ring) !== (i === 0 ? 1 : -1);
          const head = ring[reverse ? ring.length - 1 : 0];
          ctx.moveTo(X(head[0]), Y(head[1]));
          for (let j = 1; j < ring.length; j++) {
            const p = ring[reverse ? ring.length - 1 - j : j];
            ctx.lineTo(X(p[0]), Y(p[1]));
          }
          ctx.closePath();
        }
      }
      ctx.fill("nonzero");
    };
    const sea = ctx.createLinearGradient(X(150), Y(190), X(680), Y(820));
    style.sea.forEach((c, i) => sea.addColorStop(i / (style.sea.length - 1), c));
    const land = ctx.createLinearGradient(X(150), Y(190), X(680), Y(820));
    style.land.forEach((c, i) => land.addColorStop(i / (style.land.length - 1), c));
    ctx.save();
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.fillStyle = sea; ctx.fillRect(0, 0, width, height);
    const detail = atlas.surface || {};
    if (scale >= .35) fillAreas(detail.shallow || [], style.shallow);
    ctx.beginPath();
    for (const area of atlas.land) if (visible(area)) trace(area[4], true);
    const bloom = clamp(Math.sqrt(scale) * 4.2, 3.2, 11);
    ctx.strokeStyle = style.coast[0]; ctx.lineWidth = bloom; ctx.stroke();
    ctx.strokeStyle = style.coast[1]; ctx.lineWidth = bloom * .45; ctx.stroke();
    if (scale >= .8) { ctx.strokeStyle = style.coast[2]; ctx.lineWidth = Math.max(1, bloom * .18); ctx.stroke(); }
    fillAreas(atlas.land, land);
    if (scale >= .45) fillAreas(detail.park || [], style.park);
    if (scale >= .4) fillAreas(detail.urban || [], style.urban);
    if (scale >= .7) fillAreas(detail.paved || [], style.paved);
    if (scale >= .5) fillAreas(detail.sand || [], style.sand);
    if (scale >= .9) {
      ctx.globalAlpha = clamp(.4 + scale * .22, .45, .92);
      fillAreas(detail.building || [], style.building);
      ctx.globalAlpha = 1;
    }
    ctx.beginPath();
    for (const area of atlas.land) if (visible(area)) trace(area[4], true);
    ctx.strokeStyle = style.shore; ctx.lineWidth = clamp(.55 * Math.sqrt(scale), .45, 1.3); ctx.stroke();
    const active = roads.map(spec => ({ spec, paint: roadStyle(spec, scale) })).filter(x => x.paint);
    for (const pass of ["casing", "glow", "width"]) {
      for (const { spec, paint } of active) {
        if (pass === "casing" && (spec.kind === "minor" && scale < 4 || spec.kind === "street" && scale < 1.5)) continue;
        if (pass === "glow" && spec.kind !== "highway" && !(spec.kind === "main" && scale >= 1)) continue;
        ctx.beginPath();
        for (const road of atlas.roads[spec.kind] || []) if (visible(road)) trace(road[4]);
        if (pass === "glow") {
          ctx.globalAlpha = (spec.kind === "highway" ? .22 : .18) * paint.opacity;
          ctx.strokeStyle = style[spec.kind];
          ctx.lineWidth = paint.width * 2.6;
        } else {
          ctx.globalAlpha = paint.opacity;
          ctx.strokeStyle = pass === "casing" ? style.casing : style[spec.kind];
          ctx.lineWidth = paint[pass === "casing" ? "casing" : "width"];
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    drawLabels(ctx, atlas, view, width, height, theme);
    const vig = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * .35, width / 2, height / 2, Math.max(width, height) * .72);
    vig.addColorStop(0, "#0000"); vig.addColorStop(1, theme === "light" ? "#0a201814" : "#000c12aa");
    ctx.fillStyle = vig; ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
  function drawLabels(ctx, atlas, view, width, height, theme) {
    const style = palettes[theme] || palettes.dark, scale = view.scale, placed = [];
    const X = x => width / 2 + (x - view.x) * scale, Y = y => height / 2 + (y - view.y) * scale;
    const major = new Set(CONTROL_NAMES);
    ctx.save();
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.strokeStyle = style.halo; ctx.fillStyle = style.label;
    const rows = (atlas.labels || []).slice().sort((a, b) => Number(major.has(b.name)) - Number(major.has(a.name)));
    for (const p of rows) {
      const isMajor = major.has(p.name);
      if (!isMajor && scale < 1.6) continue;
      const size = isMajor ? (scale >= 2 ? 15 : 12) : (scale >= 3 ? 11 : 10);
      ctx.font = (isMajor ? "750 " : "600 ") + size + "px Inter,system-ui,sans-serif";
      const x = X(p.x), y = Y(p.y), tw = ctx.measureText(p.name).width;
      if (x - tw / 2 < 8 || x + tw / 2 > width - 8 || y < 12 || y > height - 12) continue;
      if (placed.some(b => Math.abs(x - b.x) < (tw + b.w) / 2 + 10 && Math.abs(y - b.y) < 18)) continue;
      placed.push({ x, y, w: tw });
      ctx.lineWidth = isMajor ? 5 : 3;
      ctx.strokeText(p.name, x, y);
      if (isMajor) { ctx.fillStyle = style.shore; ctx.fillText(p.name, x, y); ctx.fillStyle = style.label; }
      else ctx.fillText(p.name, x, y);
    }
    ctx.restore();
  }
  function areaKey(p) {
    return String(p && p.area || "").split(",")[0].trim();
  }
  function calibrate(labels, points) {
    const byArea = Object.create(null);
    for (const p of points || []) {
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
      const name = areaKey(p);
      if (!name) continue;
      (byArea[name] || (byArea[name] = [])).push(p);
    }
    const checks = [];
    for (const label of labels || []) {
      if (!label || !CONTROL_NAMES.includes(label.name) || !Number.isFinite(label.x) || !Number.isFinite(label.y)) continue;
      const pts = byArea[label.name] || [];
      const placed = world(label);
      if (pts.length < 2) {
        checks.push({ name: label.name, ok: false, reason: "insufficient-points", n: pts.length });
        continue;
      }
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
      const cx = xs.reduce((a, b) => a + b, 0) / xs.length, cy = ys.reduce((a, b) => a + b, 0) / ys.length;
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const inside = placed.x >= minX && placed.x <= maxX && placed.y >= minY && placed.y <= maxY;
      const distance = Math.hypot(placed.x - cx, placed.y - cy);
      checks.push({ name: label.name, ok: inside, n: pts.length, distance, inside, bbox: { minX, maxX, minY, maxY } });
    }
    return { ok: checks.length === CONTROL_NAMES.length && checks.every(c => c.ok), transform: { ...TRANSFORM }, checks };
  }
  function cluster(points, project, cell) {
    if (!cell || cell <= 0) return (points || []).map(p => ({ type: "point", point: p, x: project(p).x, y: project(p).y }));
    const buckets = new Map();
    for (const p of points || []) {
      const a = project(p);
      const k = Math.round(a.x / cell) + "," + Math.round(a.y / cell);
      let b = buckets.get(k);
      if (!b) { b = { xs: 0, ys: 0, wx: 0, wy: 0, points: [] }; buckets.set(k, b); }
      b.xs += a.x; b.ys += a.y; b.wx += p.x; b.wy += p.y; b.points.push(p);
    }
    const rows = [];
    for (const b of buckets.values()) {
      const n = b.points.length, x = b.xs / n, y = b.ys / n;
      if (n === 1) rows.push({ type: "point", point: b.points[0], x, y });
      else rows.push({ type: "cluster", points: b.points, count: n, x, y, cx: b.wx / n, cy: b.wy / n });
    }
    return rows;
  }
  function clusterCell(scale) {
    if (scale < 1.2) return 42;
    if (scale < 2.4) return 28;
    if (scale < 4) return 18;
    return 0;
  }

  function drawMarker(ctx, kind, x, y, r, color, on) {
    const fill = on ? "#00e58a" : (color || "#618db6");
    const radius = Math.max(7, r || 8);
    ctx.beginPath(); ctx.arc(x, y, radius + 3, 0, Math.PI * 2); ctx.fillStyle = fill + "44"; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.globalAlpha = on ? 0.6 : 0.95; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius / 8, radius / 8);
    ctx.strokeStyle = "#fff"; ctx.fillStyle = "#fff"; ctx.lineWidth = 1.35; ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (kind === "vehicles") {
      ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-3.5, -2.2); ctx.lineTo(3.2, -2.2); ctx.lineTo(5, 1); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-2.6, 2.2, 1.3, 0, Math.PI * 2); ctx.arc(2.6, 2.2, 1.3, 0, Math.PI * 2); ctx.stroke();
    } else if (kind === "weapons") {
      ctx.beginPath(); ctx.moveTo(-4.5, 2.2); ctx.lineTo(4.8, -2.4); ctx.moveTo(1.6, -2.8); ctx.lineTo(5.2, -1.2); ctx.moveTo(-1.2, 0.2); ctx.lineTo(0.6, 2.6); ctx.stroke();
    } else if (kind === "collection") {
      ctx.beginPath(); ctx.moveTo(0, -4.6); ctx.lineTo(4, 0); ctx.lineTo(0, 4.6); ctx.lineTo(-4, 0); ctx.closePath(); ctx.stroke();
    } else if (kind === "money") {
      ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -2.6); ctx.lineTo(0, 2.6); ctx.moveTo(-1.8, -1.2); ctx.quadraticCurveTo(0, -2.4, 1.8, -0.8); ctx.moveTo(-1.8, 0.8); ctx.quadraticCurveTo(0, 2.4, 1.8, 1.2); ctx.stroke();
    } else if (kind === "secrets") {
      ctx.beginPath(); ctx.arc(0, -1.2, 2.2, Math.PI, 0); ctx.lineTo(2.2, 3.2); ctx.lineTo(-2.2, 3.2); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 1.4, 0.7, 0, Math.PI * 2); ctx.fill();
    } else if (kind === "activities") {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; const b = a + Math.PI / 5; ctx.lineTo(Math.cos(a) * 4.2, Math.sin(a) * 4.2); ctx.lineTo(Math.cos(b) * 1.7, Math.sin(b) * 1.7); }
      ctx.closePath(); ctx.stroke();
    } else if (kind === "transport") {
      ctx.beginPath(); ctx.moveTo(-4.6, 0); ctx.lineTo(3.2, 0); ctx.lineTo(1.2, -2.4); ctx.moveTo(3.2, 0); ctx.lineTo(1.2, 2.4); ctx.stroke();
    } else if (kind === "explore") {
      ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.moveTo(0, -3.6); ctx.lineTo(0, 3.6); ctx.moveTo(-3.6, 0); ctx.lineTo(3.6, 0); ctx.stroke();
    } else if (kind === "geography") {
      ctx.beginPath(); ctx.moveTo(-4.6, 2.8); ctx.lineTo(-1.4, -3.2); ctx.lineTo(0.6, 0.4); ctx.lineTo(2.2, -1.8); ctx.lineTo(4.6, 2.8); ctx.closePath(); ctx.stroke();
    } else if (kind === "services" || kind === "lodging" || kind === "buildings" || kind === "public") {
      ctx.beginPath(); ctx.moveTo(0, -4.2); ctx.lineTo(4, -0.6); ctx.lineTo(4, 3.6); ctx.lineTo(-4, 3.6); ctx.lineTo(-4, -0.6); ctx.closePath(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(0, -3.2); ctx.lineTo(2.4, 3); ctx.lineTo(0, 1.6); ctx.lineTo(-2.4, 3); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  const api = { draw, calibrate, cluster, clusterCell, drawMarker, world, TRANSFORM, CONTROL_NAMES, palettes };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LeonidaNeon = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
