/* Depth: pointer + scroll parallax for [data-depth] layers.
   One rAF loop at the display's refresh rate; all layout reads happen before any writes (no forced reflow). */
(function () {
  "use strict";
  var W = window, D = document;
  var REDUCE = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = W.matchMedia && W.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (REDUCE) return;
  var els = Array.prototype.slice.call(D.querySelectorAll("[data-depth]"));
  if (!els.length) return;
  var hero = els.map(function (el) { return el.classList.contains("hero__media") || el.classList.contains("phero__media"); });
  var px = 0, py = 0, tx = 0, ty = 0, prev = 0, vis = els.map(function () { return true; });
  if (FINE) W.addEventListener("pointermove", function (e) { tx = e.clientX / W.innerWidth - 0.5; ty = e.clientY / W.innerHeight - 0.5; }, { passive: true });
  if ("IntersectionObserver" in W) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { vis[els.indexOf(e.target)] = e.isIntersecting; }); }, { rootMargin: "120px" });
    els.forEach(function (el) { io.observe(el); });
  }
  function loop(ts) {
    var dt = prev ? Math.min(0.05, (ts - prev) / 1000) : 0.016; prev = ts;
    var k = 1 - Math.pow(1 - 0.07, dt * 60);
    px += (tx - px) * k; py += (ty - py) * k;
    var vh = W.innerHeight, rects = [], i;
    for (i = 0; i < els.length; i++) rects.push(vis[i] ? els[i].getBoundingClientRect() : null);   // reads
    for (i = 0; i < els.length; i++) {                                                               // writes
      var r = rects[i]; if (!r) continue;
      var st = els[i].style;
      if (hero[i]) {
        var sc = Math.max(0, -r.top - vh * 0.05);
        st.setProperty("--dx", (-px * 22).toFixed(2) + "px");
        st.setProperty("--dy", (-py * 16 + Math.min(sc, vh) * 0.22).toFixed(2) + "px");
      } else {
        st.setProperty("--dy", (((r.top + r.height / 2 - vh / 2) / vh) * -40).toFixed(2) + "px");
      }
    }
    W.requestAnimationFrame(loop);
  }
  W.requestAnimationFrame(loop);
})();
