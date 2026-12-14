/* The sky over the masjid: a live glass globe (canvas 2D, no libraries), drawn every display frame.
   - today's sun path, upright and centred: the part already travelled glows, the rest is finer
   - horizon disc with compass ticks and the Qibla, prayer beads with labels in two columns
   - pointer tilts the globe, drag spins it with inertia, then it settles back on its own */
(function () {
  "use strict";
  var W = window, D = document;
  var M = W.MASJID, CFG = W.MASJID_SITE || {};
  if (!M) return;
  var REDUCE = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = W.matchMedia && W.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var LAT = (CFG.geo && CFG.geo.lat) || 31.465218, LNG = (CFG.geo && CFG.geo.lng) || 74.463108, QIBLA = CFG.qibla_deg || 260.5;
  var R2D = 180 / Math.PI, D2R = Math.PI / 180, TAU = Math.PI * 2;
  var FONT = "Cairo, system-ui, sans-serif";
  function C(a) { return "rgba(234,217,184," + a + ")"; }
  function E(a) { return "rgba(42,26,20," + a + ")"; }
  function L(a) { return "rgba(248,240,224," + a + ")"; }
  function ease(x) { return 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3); }

  /* ── solar position ── */
  function julian(y, m, d) { if (m <= 2) { y -= 1; m += 12; } var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
  function fix(a, b) { return a - b * Math.floor(a / b); }
  function sunVec(y, m, d, secs) {
    var jd = julian(y, m, d) + (secs / 3600 - 5) / 24, Dd = jd - 2451545.0;
    var g = fix(357.529 + 0.98560028 * Dd, 360) * D2R, q = fix(280.459 + 0.98564736 * Dd, 360);
    var Lg = fix(q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g), 360) * D2R, e = (23.439 - 0.00000036 * Dd) * D2R;
    var RA = Math.atan2(Math.cos(e) * Math.sin(Lg), Math.cos(Lg)) * R2D, dec = Math.asin(Math.sin(e) * Math.sin(Lg));
    var gmst = fix(280.46061837 + 360.98564736629 * Dd, 360), H = fix(gmst + LNG - RA, 360) * D2R, lat = LAT * D2R;
    var alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H));
    var az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) + Math.PI;
    return [Math.sin(az) * Math.cos(alt), Math.cos(az) * Math.cos(alt), Math.sin(alt), alt * R2D];
  }

  /* ── the sun's path, drawn upright and centred (a clean diagram, not the real 31° lean):
        sunrise on the east horizon, Dhuhr straight overhead, sunset on the west horizon,
        and the night half underneath, so Fajr and Isha sit below the horizon on their own sides ── */
  var ORBIT = 0.84;                                                     // the path floats just inside the glass, clear of the rim
  function uprightPath(sr, dh, ss) {
    return function (s0) {
      var s = fix(s0, 86400), th;
      if (s >= sr && s <= dh) th = (s - sr) / (dh - sr) * Math.PI / 2;
      else if (s > dh && s <= ss) th = Math.PI / 2 + (s - dh) / (ss - dh) * Math.PI / 2;
      else th = Math.PI + (s > ss ? s - ss : s + 86400 - ss) / (sr + 86400 - ss) * Math.PI;
      var z = Math.sin(th);
      return [Math.cos(th) * ORBIT, 0, z * ORBIT, Math.asin(z) * R2D, s0];
    };
  }

  /* ── fixed geometry (unit sphere), built once ── */
  function ring(n, fn) { var a = []; for (var k = 0; k <= n; k++) a.push(fn(k / n * TAU)); return a; }
  var GRID = [];
  for (var az = 0; az < 180; az += 20) (function (ar) { GRID.push(ring(72, function (t) { return [Math.sin(ar) * Math.cos(t), Math.cos(ar) * Math.cos(t), Math.sin(t)]; })); })(az * D2R);
  [-60, -30, 30, 60].forEach(function (lat) { var rr = Math.cos(lat * D2R), z = Math.sin(lat * D2R); GRID.push(ring(96, function (t) { return [rr * Math.cos(t), rr * Math.sin(t), z]; })); });
  var HORIZON = ring(120, function (t) { return [Math.cos(t), Math.sin(t), 0]; });
  var RINGS = [0.66, 0.33].map(function (rr) { return ring(90, function (t) { return [rr * Math.cos(t), rr * Math.sin(t), 0]; }); });
  var TICKS = []; for (var k = 0; k < 72; k++) { var an = k * 5 * D2R, mj = k % 18 === 0, md = k % 6 === 0, r2 = mj ? 0.9 : (md ? 0.94 : 0.97); TICKS.push([[Math.sin(an), Math.cos(an), 0], [Math.sin(an) * r2, Math.cos(an) * r2, 0], mj]); }

  function Globe(fig) {
    var cv = fig.querySelector("canvas"), ctx = cv.getContext("2d"), hudAlt = fig.querySelector("[data-sun-alt]");
    var w = 0, h = 0, dpr = 1, running = false, seen = 0;
    var yawUser = 0, yawVel = 0, drag = null, lastInput = 0, tiltX = 0, tiltY = 0, tx = 0, ty = 0;
    var cache = { key: "", path: [], nodes: [] }, labelY = {};
    function size() {
      dpr = Math.min(W.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    W.addEventListener("resize", function () { size(); if (w && h) draw(performance.now()); });

    if (FINE) {
      fig.addEventListener("pointermove", function (e) { var b = fig.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - 0.5; ty = (e.clientY - b.top) / b.height - 0.5; });
      fig.addEventListener("pointerleave", function () { tx = 0; ty = 0; });
    }
    cv.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, yaw: yawUser, decided: e.pointerType === "mouse", lt: performance.now(), lx: e.clientX }; if (e.pointerType === "mouse") cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.decided) { if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { drag.decided = true; try { cv.setPointerCapture(e.pointerId); } catch (er) {} } else if (Math.abs(dy) > 6) { drag = null; return; } else return; }
      var now = performance.now(), dt = Math.max(1, now - drag.lt);
      yawVel = (e.clientX - drag.lx) * 0.35 / dt * 16.7;                 // degrees per 60 Hz frame, made rate independent below
      drag.lt = now; drag.lx = e.clientX;
      yawUser = drag.yaw + dx * 0.35; lastInput = now;
    });
    var end = function () { drag = null; lastInput = performance.now(); };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);

    function dayData(now) {
      var key = now.y + "-" + now.m + "-" + now.d;
      if (cache.key === key) return cache;
      var path = [], s, r = M.row(now.y, now.m, now.d), nodes = [], NM = M.names || {};
      var at = r ? uprightPath(M.toSec(r.b.sunrise), M.toSec(r.b.dhuhr), M.toSec(r.b.maghrib)) : uprightPath(23400, 43200, 63000);
      for (s = 0; s <= 86400; s += 240) path.push(at(s));
      if (r) {
        [["fajr", NM.fajr], ["sunrise", M.ur ? "طلوع" : NM.sunrise], ["dhuhr", r.fri ? M.jumuah : NM.dhuhr], ["asr", NM.asr], ["maghrib", NM.maghrib], ["isha", NM.isha]].forEach(function (l) {
          nodes.push({ key: l[0], name: l[1], time: M.t12(r.b[l[0]]), v: at(M.toSec(r.b[l[0]])), minor: l[0] === "sunrise" });
        });
      }
      cache = { key: key, path: path, nodes: nodes, at: at };
      return cache;
    }

    var prevT = 0;
    function draw(tnow) {
      if (!w || !h) return;
      var dt = prevT ? Math.min(0.05, (tnow - prevT) / 1000) : 0.016; prevT = tnow;
      var f60 = dt * 60;                                                  // frame-rate independent smoothing
      var now = W.MASJID_NOW || M.lahore();
      var data = dayData(now), nx = M.nextJamaat(now), t = tnow / 1000;
      if (!seen) seen = tnow;
      var intro = REDUCE ? 1 : ease((tnow - seen) / 1500);

      if (!drag) {
        yawUser += yawVel * f60; yawVel *= Math.pow(0.93, f60);
        if (tnow - lastInput > 3500) yawUser *= Math.pow(0.985, f60);    // drift home after a while
      }
      var sm = 1 - Math.pow(1 - 0.07, f60);
      tiltX += (tx - tiltX) * sm; tiltY += (ty - tiltY) * sm;
      var small = w < 520;
      var yaw = (180 + (REDUCE ? 0 : 14 * Math.sin(t / 12)) + yawUser + tiltX * 26) * D2R;
      var pitch = (21 - tiltY * 12) * D2R;
      var cy0 = Math.cos(yaw), sy0 = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      var R = Math.min(w, h) * (small ? 0.29 : 0.33) * (0.92 + 0.08 * intro), cx = w / 2, cyy = h * 0.46, CAM = 7;
      function P(v) {
        var x1 = v[0] * cy0 - v[1] * sy0, y1 = v[0] * sy0 + v[1] * cy0;
        var depth = y1 * cp - v[2] * sp, upv = y1 * sp + v[2] * cp, s = CAM / (CAM + depth);
        return [cx + x1 * R * s, cyy - upv * R * s, depth];
      }
      function poly(list, close) {
        ctx.beginPath();
        for (var i = 0; i < list.length; i++) { var p = P(list[i]); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
        if (close) ctx.closePath();
      }
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = intro;
      ctx.lineCap = "round"; ctx.lineJoin = "round";

      var real = sunVec(now.y, now.m, now.d, now.secs);                  // the true sun: height readout + daylight
      var sv = data.at(now.secs), up = sv[2] >= 0, sp2 = P(sv);           // where the sun sits on the drawn path
      if (hudAlt) hudAlt.textContent = (real[3] >= 0 ? "+" : "−") + Math.abs(real[3]).toFixed(1) + "°";
      var dayAmt = Math.max(0, Math.min(1, (real[3] + 6) / 16));          // 0 at night .. 1 in daylight

      // atmosphere
      var g = ctx.createRadialGradient(cx, cyy, R * 0.92, cx, cyy, R * 1.5);
      g.addColorStop(0, C(0.08 + 0.1 * dayAmt)); g.addColorStop(1, C(0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cyy, R * 1.5, 0, TAU); ctx.fill();

      // glass body, lit from the sun's side
      var lx = cx + (sp2[0] - cx) * 0.6, ly = cyy + (sp2[1] - cyy) * 0.6;
      g = ctx.createRadialGradient(lx, ly, R * 0.04, cx, cyy, R * 1.02);
      g.addColorStop(0, C(0.06 + 0.12 * dayAmt)); g.addColorStop(0.55, C(0.03)); g.addColorStop(0.88, E(0.22)); g.addColorStop(1, E(0.36));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cyy, R, 0, TAU); ctx.fill();

      // sphere grid: back half, faint
      var i, j, a, b, pts;
      function gridHalf(front) {
        ctx.beginPath();
        for (i = 0; i < GRID.length; i++) {
          pts = GRID[i]; a = P(pts[0]);
          for (j = 1; j < pts.length; j++) { b = P(pts[j]); if ((a[2] + b[2] > 0) !== front) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } a = b; }
        }
      }
      gridHalf(false); ctx.strokeStyle = C(0.065); ctx.lineWidth = 1; ctx.stroke();


      // below-horizon path (under the ground)
      var path = data.path;
      ctx.setLineDash([2, 6]); ctx.lineDashOffset = 0;
      ctx.beginPath();
      for (i = 1; i < path.length; i++) if (path[i - 1][2] < 0 && path[i][2] < 0) { a = P(path[i - 1]); b = P(path[i]); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      ctx.strokeStyle = C(0.28); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);

      // horizon disc
      poly(HORIZON, true); ctx.fillStyle = E(0.34); ctx.fill(); ctx.strokeStyle = C(0.62); ctx.lineWidth = 1.3; ctx.stroke();
      RINGS.forEach(function (rg) { poly(rg, true); ctx.strokeStyle = C(0.11); ctx.lineWidth = 1; ctx.stroke(); });
      ctx.beginPath();
      TICKS.forEach(function (tk) { if (tk[2]) return; a = P(tk[0]); b = P(tk[1]); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); });
      ctx.strokeStyle = C(0.3); ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath();
      TICKS.forEach(function (tk) { if (!tk[2]) return; a = P(tk[0]); b = P(tk[1]); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); });
      ctx.strokeStyle = C(0.85); ctx.lineWidth = 1.6; ctx.stroke();
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "700 " + (small ? 10 : 12) + "px " + FONT; ctx.fillStyle = C(0.8);
      [["N", 0], ["E", 90], ["S", 180], ["W", 270]].forEach(function (c) { var an2 = c[1] * D2R, pp = P([Math.sin(an2) * 0.68, Math.cos(an2) * 0.68, 0]); ctx.fillText(c[0], pp[0], pp[1]); });
      // Qibla
      var qa = QIBLA * D2R, o0 = P([0, 0, 0]), o1 = P([Math.sin(qa) * 0.97, Math.cos(qa) * 0.97, 0]), ol = P([Math.sin(qa) * 0.46, Math.cos(qa) * 0.46, 0]);
      var qdx = o1[0] - o0[0], qdy = o1[1] - o0[1], qlen = Math.hypot(qdx, qdy) || 1, qnx = -qdy / qlen, qny = qdx / qlen;
      if (qny > 0) { qnx = -qnx; qny = -qny; }   // label sits on the upper side of the line
      ctx.setLineDash([4, 5]); ctx.lineDashOffset = REDUCE ? 0 : -t * 10;
      ctx.beginPath(); ctx.moveTo(o0[0], o0[1]); ctx.lineTo(o1[0], o1[1]); ctx.strokeStyle = C(0.55); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C(0.95); ctx.beginPath(); ctx.arc(o1[0], o1[1], 2.6, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(o0[0], o0[1], 2.2, 0, TAU); ctx.fill();
      ctx.font = "800 " + (small ? 9 : 10) + "px " + FONT; ctx.fillStyle = C(0.75); ctx.fillText(M.ur ? "قبلہ" : "QIBLA", ol[0] + qnx * 11, ol[1] + qny * 11);

      // today's path above the horizon: travelled part glows, the rest is finer; it draws itself in on first view
      var cut = now.secs, drawn = intro * path.length;
      function arc(fromS, toS) {
        ctx.beginPath(); var on = false;
        for (j = 0; j < path.length && j < drawn; j++) {
          var v = path[j]; if (v[2] < 0 || v[4] < fromS || v[4] > toS) { on = false; continue; }
          var pq = P(v); if (!on) { ctx.moveTo(pq[0], pq[1]); on = true; } else ctx.lineTo(pq[0], pq[1]);
        }
      }
      arc(cut, 86400); ctx.strokeStyle = C(0.45); ctx.lineWidth = 1.3; ctx.stroke();
      arc(0, cut); ctx.strokeStyle = C(0.16); ctx.lineWidth = 10; ctx.stroke();
      arc(0, cut); ctx.strokeStyle = L(0.98); ctx.lineWidth = 2.2; ctx.stroke();

      // near half of the grid
      gridHalf(true); ctx.strokeStyle = C(0.15); ctx.lineWidth = 1; ctx.stroke();

      // rim light + glass highlight
      g = ctx.createRadialGradient(cx, cyy, R * 0.8, cx, cyy, R);
      g.addColorStop(0, C(0)); g.addColorStop(1, C(0.17));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cyy, R, 0, TAU); ctx.fill();
      ctx.strokeStyle = C(0.42); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cyy, R, 0, TAU); ctx.stroke();
      ctx.save(); ctx.translate(cx - R * 0.36 - tiltX * R * 0.2, cyy - R * 0.5 - tiltY * R * 0.15); ctx.rotate(-0.5); ctx.scale(1, 0.55);
      g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.42); g.addColorStop(0, L(0.17)); g.addColorStop(1, L(0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 0.42, 0, TAU); ctx.fill(); ctx.restore();

      // the sun, with a slow breathing halo that always stays inside the frame
      var halo = R * (up ? 0.25 : 0.15) * (1 + (REDUCE ? 0 : 0.05 * Math.sin(t * 1.6)));
      g = ctx.createRadialGradient(sp2[0], sp2[1], 0, sp2[0], sp2[1], halo);
      g.addColorStop(0, up ? L(0.92) : C(0.3)); g.addColorStop(0.3, up ? C(0.34) : C(0.08)); g.addColorStop(1, C(0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sp2[0], sp2[1], halo, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(sp2[0], sp2[1], up ? 6.5 : 4.5, 0, TAU); ctx.fillStyle = up ? "#F8F0E0" : C(0.55); ctx.fill();

      // prayer beads + labels in two columns, positions eased so nothing jumps
      var nextKey = nx && !nx.tomorrow ? nx.key : (nx ? "fajr" : ""), sides = { l: [], r: [] }, morningLeft = true;
      data.nodes.forEach(function (n) { if (n.key === "sunrise") morningLeft = P(n.v)[0] < cx; });
      data.nodes.forEach(function (n) {
        var pp = P(n.v), isNext = n.key === nextKey;
        if (isNext && !REDUCE) { var pulse = (t % 2.4) / 2.4; ctx.beginPath(); ctx.arc(pp[0], pp[1], 5 + pulse * 15, 0, TAU); ctx.strokeStyle = C(0.55 * (1 - pulse)); ctx.lineWidth = 1.2; ctx.stroke(); }
        var bg = ctx.createRadialGradient(pp[0], pp[1], 0, pp[0], pp[1], 12); bg.addColorStop(0, C(isNext ? 0.35 : 0.14)); bg.addColorStop(1, C(0));
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(pp[0], pp[1], 12, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(pp[0], pp[1], n.minor ? 2.8 : 4.4, 0, TAU);
        ctx.fillStyle = isNext ? "#F8F0E0" : "#5A1018"; ctx.fill(); ctx.strokeStyle = C(n.minor ? 0.6 : 1); ctx.lineWidth = 1.4; ctx.stroke();
        (n.key === "dhuhr" ? (morningLeft ? sides.l : sides.r) : (pp[0] < cx ? sides.l : sides.r)).push({ n: n, p: pp, next: isNext, y: pp[1] });
      });
      var fs = small ? 11 : 13, gap = small ? 30 : 36, colGap = small ? 12 : 22, k2 = 1 - Math.pow(1 - 0.18, f60);
      ["l", "r"].forEach(function (sd) {
        var list = sides[sd].sort(function (x, y) { return x.y - y.y; });
        for (j = 1; j < list.length; j++) if (list[j].y < list[j - 1].y + gap) list[j].y = list[j - 1].y + gap;
        var over = list.length ? list[list.length - 1].y - (h - 40) : 0;
        if (over > 0) list.forEach(function (it) { it.y -= over; });
        list.forEach(function (it) {
          var key = it.n.key, prev = labelY[key];
          it.y = prev == null ? it.y : prev + (it.y - prev) * k2; labelY[key] = it.y;
          var lxx = sd === "l" ? cx - R - colGap : cx + R + colGap, elbow = sd === "l" ? lxx + 8 : lxx - 8;
          ctx.strokeStyle = C(it.next ? 0.6 : 0.26); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(it.p[0], it.p[1]); ctx.lineTo(elbow, it.y); ctx.lineTo(sd === "l" ? lxx + 2 : lxx - 2, it.y); ctx.stroke();
          ctx.textAlign = sd === "l" ? "right" : "left"; ctx.textBaseline = "middle";
          ctx.font = (it.next ? "800 " : "700 ") + fs + "px " + FONT; ctx.fillStyle = C(it.n.minor ? 0.6 : (it.next ? 1 : 0.92));
          ctx.fillText(it.n.name, lxx, it.y - fs * 0.62);
          ctx.font = "600 " + fs + "px " + FONT; ctx.fillStyle = C(it.n.minor ? 0.5 : 0.72);
          ctx.fillText(it.n.time, lxx, it.y + fs * 0.62);
        });
      });
      ctx.globalAlpha = 1;
    }

    function loop(ts) { if (!running) return; draw(ts); W.requestAnimationFrame(loop); }
    function start() { if (running) return; running = true; prevT = 0; W.requestAnimationFrame(loop); }
    function stop() { running = false; }
    if ("IntersectionObserver" in W) {
      new IntersectionObserver(function (es) { if (es[0].isIntersecting && !D.hidden) start(); else stop(); }, { rootMargin: "80px" }).observe(fig);
    } else start();
    D.addEventListener("visibilitychange", function () { if (D.hidden) stop(); else { var r = fig.getBoundingClientRect(); if (r.bottom > 0 && r.top < W.innerHeight) start(); } });
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { cache.key = ""; });
  }

  Array.prototype.forEach.call(D.querySelectorAll("[data-dial]"), function (f) { Globe(f); });
})();
