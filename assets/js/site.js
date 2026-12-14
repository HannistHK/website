/* Masjid Umar Ibn Al-Khattab — core site script (no dependencies) */
(function () {
  "use strict";
  var D = document, W = window;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var CFG = W.MASJID_SITE || {};
  var T = W.MASJID_TIMES || { days: {} };
  var REDUCE = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = W.matchMedia && W.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var TZ = "Asia/Karachi";
  var BK = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  var JK = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
  var NAMES = { fajr: "Fajr", sunrise: "Sunrise", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha" };
  var JUMUAH = "Jumu'ah";
  var UR = (D.documentElement.lang || "").slice(0, 2) === "ur";
  if (UR) { NAMES = { fajr: "فجر", sunrise: "طلوعِ آفتاب", dhuhr: "ظہر", asr: "عصر", maghrib: "مغرب", isha: "عشاء" }; JUMUAH = "جمعہ"; }
  var S = UR
    ? { tomorrow: " · کل", at: "", in: "", today: "آج", tomorrowW: "کل", d: " دن ", h: " گھنٹے ", m: " منٹ", left: " باقی", copied: "کاپی ہو گیا: ", fri: " · ج", cap: "لاہور کے لیے نظام الاوقات، ", ah: "ھ" }
    : { tomorrow: " · tomorrow", at: "at ", in: "in ", today: "Today", tomorrowW: "Tomorrow", d: "d ", h: "h ", m: "m", left: "", copied: "Copied: ", fri: " · J", cap: "Prayer timetable for Lahore, ", ah: " AH" };
  var LOC = UR ? "ur-PK-u-nu-latn" : "en-GB";
  var store = {
    get: function (k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { W.localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ───────── time helpers (always Lahore time, whatever the visitor's zone) ───────── */
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var fmtParts;
  try {
    fmtParts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  } catch (e) { fmtParts = null; }
  function lahore(date) {
    date = date || new Date();
    if (!fmtParts) { var t = new Date(date.getTime() + 5 * 3600e3); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours(), mi: t.getUTCMinutes(), s: t.getUTCSeconds(), secs: t.getUTCHours() * 3600 + t.getUTCMinutes() * 60 + t.getUTCSeconds() }; }
    var p = {};
    fmtParts.formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
    var h = (+p.hour) % 24;
    return { y: +p.year, m: +p.month, d: +p.day, h: h, mi: +p.minute, s: +p.second, secs: h * 3600 + (+p.minute) * 60 + (+p.second) };
  }
  function shift(y, m, d, n) { var t = new Date(Date.UTC(y, m - 1, d + n, 12)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }
  function weekday(y, m, d) { return new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay(); }
  function toSec(t) { var a = t.split(":"); return (+a[0]) * 3600 + (+a[1]) * 60; }
  function dayPart(h) { return h < 12 ? "صبح" : (h < 15 ? "دوپہر" : (h < 17 ? "سہ پہر" : (h < 19 ? "شام" : "رات"))); }
  function t12(t, small) {
    if (!t || t.indexOf(":") < 0) return t || "—";
    var a = t.split(":"), h = +a[0], ap = UR ? dayPart(h) : (h < 12 ? "AM" : "PM");
    var s = ((h % 12) || 12) + ":" + a[1];
    return small ? s + (UR ? " " : "") + "<small>" + ap + "</small>" : s + " " + ap;
  }
  function row(y, m, d) {
    var r = T.days[pad(m) + "-" + pad(d)] || (m === 2 && d === 29 ? T.days["02-28"] : null);
    if (!r) return null;
    var b = {}, j = {};
    BK.forEach(function (k, i) { b[k] = r[i]; });
    JK.forEach(function (k, i) { j[k] = r[6 + i]; });
    return { b: b, j: j, fri: weekday(y, m, d) === 5 };
  }
  function jamaats(y, m, d) {
    var r = row(y, m, d); if (!r) return [];
    return JK.map(function (k) {
      var jum = k === "dhuhr" && r.fri;
      return { key: k, name: jum ? JUMUAH : NAMES[k], time: jum ? (T.jumuah || CFG.jumuah_time || "12:45") : r.j[k] };
    });
  }
  function nextJamaat(now) {
    var list = jamaats(now.y, now.m, now.d);
    if (!list.length) return null;
    for (var i = 0; i < list.length; i++) {
      var at = toSec(list[i].time);
      if (at > now.secs) {
        var prev;
        if (i > 0) prev = toSec(list[i - 1].time);
        else { var yd = shift(now.y, now.m, now.d, -1), yl = jamaats(yd.y, yd.m, yd.d); prev = yl.length ? toSec(yl[4].time) - 86400 : at - 6 * 3600; }
        return { key: list[i].key, name: list[i].name, time: list[i].time, at: at, prev: prev, tomorrow: false, idx: i };
      }
    }
    var tm = shift(now.y, now.m, now.d, 1), l2 = jamaats(tm.y, tm.m, tm.d);
    if (!l2.length) return null;
    return { key: l2[0].key, name: l2[0].name, time: l2[0].time, at: toSec(l2[0].time) + 86400, prev: toSec(list[4].time), tomorrow: true, idx: 5 };
  }
  // rolling digits: only the digits that change slide in (Web Animations, no reflow)
  function roll(el, str) {
    if (el.getAttribute("data-str") === str) return;
    var prevS = el.getAttribute("data-str") || "", spans = el.children;
    if (spans.length !== str.length || !prevS) {
      el.innerHTML = str.split("").map(function (c) { return '<span class="dg' + (c === ":" ? " dg--c" : "") + '">' + c + "</span>"; }).join("");
    } else {
      for (var i = 0; i < str.length; i++) {
        if (str[i] === prevS[i]) continue;
        spans[i].textContent = str[i];
        if (!REDUCE && spans[i].animate) spans[i].animate([{ transform: "translateY(-30%)", opacity: 0.25, filter: "blur(1.5px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], { duration: 520, easing: "cubic-bezier(.16,1,.3,1)" });
      }
    }
    el.setAttribute("data-str", str);
  }
  function hms(sec) { sec = Math.max(0, Math.round(sec)); return pad(Math.floor(sec / 3600)) + ":" + pad(Math.floor(sec % 3600 / 60)) + ":" + pad(sec % 60); }

  /* Hijri (Umm al-Qura, shifted to Pakistan's moon sighting by hijri_offset) */
  var HM = ["Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Akhir", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul-Qa'dah", "Dhul-Hijjah"];
  var HS = ["Muh", "Saf", "Rab I", "Rab II", "Jum I", "Jum II", "Raj", "Sha", "Ram", "Shaw", "Dhul-Q", "Dhul-H"];
  if (UR) { HM = ["محرم", "صفر", "ربیع الاول", "ربیع الثانی", "جمادی الاولیٰ", "جمادی الثانی", "رجب", "شعبان", "رمضان", "شوال", "ذوالقعدہ", "ذوالحجہ"]; HS = HM; }
  var hFmt = null;
  try { hFmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" }); } catch (e) {}
  function hijri(y, m, d) {
    if (!hFmt) return null;
    try {
      var p = {}; hFmt.formatToParts(new Date(Date.UTC(y, m - 1, d + (CFG.hijri_offset || 0), 12))).forEach(function (x) { p[x.type] = x.value; });
      return { d: parseInt(p.day, 10), m: parseInt(p.month, 10), y: parseInt(p.year, 10) };
    } catch (e) { return null; }
  }
  var gFmt = null;
  try { gFmt = new Intl.DateTimeFormat(LOC, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); } catch (e) {}
  function gText(y, m, d) { var t = new Date(Date.UTC(y, m - 1, d, 12)); return gFmt ? gFmt.format(t) : t.toDateString(); }
  function hText(h) { return h ? h.d + " " + HM[h.m - 1] + " " + h.y + S.ah : ""; }

  /* ───────── render today ───────── */
  var state = { key: "" };
  function renderDay(now) {
    var r = row(now.y, now.m, now.d);
    var k = now.y + "-" + now.m + "-" + now.d;
    if (!r || state.key === k) return r;
    state.key = k;
    var h = hijri(now.y, now.m, now.d);
    $$("[data-greg]").forEach(function (el) { el.textContent = gText(now.y, now.m, now.d); });
    $$("[data-hijri]").forEach(function (el) { el.textContent = hText(h); });
    $$("[data-hijri-short]").forEach(function (el) { el.textContent = h ? h.y + S.ah : ""; });
    $$("[data-b]").forEach(function (el) { el.textContent = t12(r.b[el.getAttribute("data-b")]); });
    $$("[data-j]").forEach(function (el) {
      var key = el.getAttribute("data-j");
      var val = key === "dhuhr" && r.fri ? (T.jumuah || CFG.jumuah_time) : r.j[key];
      if (el.closest(".jbar")) el.innerHTML = t12(val, true); else el.textContent = t12(val);
    });
    $$('[data-name="dhuhr"]').forEach(function (el) { el.textContent = r.fri ? JUMUAH : NAMES.dhuhr; });
    $$("[data-sample-note]").forEach(function (el) { el.hidden = !T.sample; });
    return r;
  }
  function markState(nx) {
    var order = JK;
    var nextIdx = nx ? (nx.tomorrow ? 99 : order.indexOf(nx.key)) : -1;
    $$("[data-p]").forEach(function (li) {
      var i = order.indexOf(li.getAttribute("data-p"));
      li.classList.toggle("is-next", i === nextIdx);
      li.classList.toggle("is-done", nextIdx !== -1 && i < nextIdx);
    });
    $$("[data-today-table] tr[data-row]").forEach(function (tr) {
      var key = tr.getAttribute("data-row"), i = order.indexOf(key);
      var done = key === "sunrise" ? nextIdx > 1 : (i < nextIdx);
      tr.classList.toggle("is-next", i === nextIdx);
      tr.classList.toggle("is-done", !!done && nextIdx !== -1);
    });
  }

  var last = { nx: "" };
  function tick() {
    var now = lahore();
    renderDay(now);
    var nx = nextJamaat(now);
    var clock = pad(now.h) + ":" + pad(now.mi) + ":" + pad(now.s);
    $$("[data-clock]").forEach(function (el) { el.textContent = clock; });
    if (nx) {
      var sig = nx.key + nx.at;
      if (sig !== last.nx) {
        last.nx = sig;
        $$("[data-next-name]").forEach(function (el) { el.textContent = nx.name + (nx.tomorrow ? S.tomorrow : ""); });
        $$("[data-next-at]").forEach(function (el) { el.textContent = (el.closest(".jbar") ? S.at : "") + t12(nx.time); });
        markState(nx);
      }
      var left = nx.at - now.secs;
      $$("[data-countdown]").forEach(function (el) { roll(el, hms(left)); });
      var p = Math.min(1, Math.max(0, (now.secs - nx.prev) / (nx.at - nx.prev)));
      $$("[data-day-progress]").forEach(function (el) { el.style.setProperty("--p", p.toFixed(4)); });
    }
    // Jumu'ah countdown
    var jc = $$("[data-jumuah-count]");
    if (jc.length) {
      var wd = weekday(now.y, now.m, now.d), js = toSec(T.jumuah || CFG.jumuah_time || "12:45");
      var add = (5 - wd + 7) % 7; if (add === 0 && now.secs >= js) add = 7;
      var left2 = add * 86400 + js - now.secs, f = shift(now.y, now.m, now.d, add);
      var dd = Math.floor(left2 / 86400), hh = Math.floor(left2 % 86400 / 3600), mm = Math.floor(left2 % 3600 / 60);
      var when = add === 0 ? S.today : (add === 1 ? S.tomorrowW : gText(f.y, f.m, f.d).replace(/[,،]?\s*\d{4}$/, ""));
      var txt = when + " · " + S.in + (dd ? dd + S.d : "") + hh + S.h + pad(mm) + S.m + S.left;
      jc.forEach(function (el) { el.textContent = txt; });
    }
    W.MASJID_NOW = now;
  }
  tick();
  setInterval(tick, 1000);
  D.addEventListener("visibilitychange", function () { if (!D.hidden) { last.nx = ""; state.key = ""; tick(); } });

  /* ───────── monthly timetable ───────── */
  var mtable = $("[data-month-table]");
  if (mtable) {
    var view = "jamaat", off = 0;
    var mFmt = null; try { mFmt = new Intl.DateTimeFormat(LOC, { month: "long", year: "numeric", timeZone: "UTC" }); } catch (e) {}
    var dFmt = null; try { dFmt = new Intl.DateTimeFormat(LOC, { weekday: "short", timeZone: "UTC" }); } catch (e) {}
    var renderMonth = function () {
      var now = lahore(), base = new Date(Date.UTC(now.y, now.m - 1 + off, 1, 12));
      var y = base.getUTCFullYear(), m = base.getUTCMonth() + 1, days = new Date(Date.UTC(y, m, 0)).getUTCDate();
      var title = $("[data-month-title]");
      var h1 = hijri(y, m, 1), h2 = hijri(y, m, days);
      if (title) title.textContent = (mFmt ? mFmt.format(base) : m + "/" + y);
      var html = "";
      for (var d = 1; d <= days; d++) {
        var r = row(y, m, d); if (!r) continue;
        var h = hijri(y, m, d), isToday = (off === 0 && d === now.d);
        var wd = dFmt ? dFmt.format(new Date(Date.UTC(y, m - 1, d, 12))) : "";
        var cells = BK.map(function (k) {
          var val;
          if (k === "sunrise") val = r.b.sunrise;
          else if (view === "begins") val = (k === "dhuhr" && r.fri) ? r.b.dhuhr : r.b[k];
          else val = (k === "dhuhr" && r.fri) ? (T.jumuah || CFG.jumuah_time) : r.j[k];
          var cls = k === "dhuhr" ? ' class="dh"' : (k === "sunrise" ? ' class="sr"' : "");
          return "<td" + cls + ">" + t12(val) + (k === "dhuhr" && r.fri && view === "jamaat" ? S.fri : "") + "</td>";
        }).join("");
        html += '<tr class="' + (r.fri ? "is-fri " : "") + (isToday ? "is-today" : "") + '"' + (isToday ? ' aria-current="date"' : "") + '><th scope="row">' + wd + " " + d + '</th><td class="hj">' + (h ? h.d + " " + HS[h.m - 1] : "") + "</td>" + cells + "</tr>";
      }
      $("tbody", mtable).innerHTML = html;
      var cap = $("caption", mtable);
      if (cap) cap.textContent = S.cap + (mFmt ? mFmt.format(base) : "") + (h1 && h2 ? " (" + HM[h1.m - 1] + (h1.m !== h2.m ? " – " + HM[h2.m - 1] : "") + " " + h2.y + " AH)" : "");
    };
    renderMonth();
    $$("[data-view]").forEach(function (b) {
      b.addEventListener("click", function () {
        view = b.getAttribute("data-view");
        $$("[data-view]").forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        renderMonth();
      });
    });
    $$("[data-month]").forEach(function (b) {
      b.addEventListener("click", function () { var v = +b.getAttribute("data-month"); off = v === 0 ? 0 : off + v; renderMonth(); });
    });
  }

  /* ───────── announcement strip ───────── */
  /* several announcements can be queued in content.py; the first one that hasn't expired
     (and that this visitor hasn't closed) is shown */
  var strip = null;
  $$("[data-strip]").forEach(function (s) {
    if (strip) return;
    var until = Date.parse(s.getAttribute("data-until") || "") || 0;
    var id = s.getAttribute("data-id") || "x";
    if (until && Date.now() < until && store.get("ann-" + id) !== "1") strip = s;
  });
  if (strip) {
    strip.hidden = false;
    var x = $(".strip__x", strip);
    if (x) x.addEventListener("click", function () { strip.hidden = true; store.set("ann-" + strip.getAttribute("data-id"), "1"); });
  }
  /* anything tied to a closing date (e.g. a course's Register button) disappears once it passes */
  $$("[data-closes]").forEach(function (el) {
    var t = Date.parse(el.getAttribute("data-closes") || "");
    if (t && Date.now() > t) { el.hidden = true; el.setAttribute("data-closed", ""); }
  });

  /* ───────── header, progress, menu ───────── */
  /* ───────── smooth scroll (Lenis) on wheel/trackpad; phones keep their native scroll ───────── */
  var lenis = null;
  if (W.Lenis && !REDUCE) {
    try {
      lenis = new W.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95, anchors: { offset: -90 } });
      (function lraf(ts) { lenis.raf(ts); W.requestAnimationFrame(lraf); })(performance.now());
    } catch (e) { lenis = null; }
  }
  W.MASJID_LENIS = lenis;

  var hdr = $("[data-hdr]"), prog = $(".progress i"), lastY = W.scrollY, ticking = false;
  var wa = $(".wa-float"), heroEl = $(".hero");
  function onScroll() {
    var y = W.scrollY, max = D.documentElement.scrollHeight - W.innerHeight;
    if (hdr) {
      hdr.classList.toggle("is-scrolled", y > 40);
      if (!D.body.classList.contains("menu-open")) hdr.classList.toggle("is-hidden", y > 420 && y > lastY + 2);
      if (y < lastY - 2) hdr.classList.remove("is-hidden");
    }
    if (prog) prog.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    if (wa && heroEl) wa.classList.toggle("is-off", y < heroEl.offsetHeight * 0.55);
    if (wa) {
      var r = wa.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      wa.style.visibility = "hidden";
      var under = D.elementFromPoint(cx, cy);
      wa.style.visibility = "";
      wa.classList.toggle("on-dark", !!(under && under.closest("[data-dark]")));
    }
    lastY = y; ticking = false;
  }
  W.addEventListener("scroll", function () { if (!ticking) { ticking = true; W.requestAnimationFrame(onScroll); } }, { passive: true });
  W.addEventListener("resize", onScroll);
  onScroll();

  var burger = $(".nav__burger"), menu = $("#menu");
  function setMenu(open) {
    if (!menu || !burger) return;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      menu.hidden = false; D.body.classList.add("menu-open"); if (lenis) lenis.stop();
      W.requestAnimationFrame(function () { W.requestAnimationFrame(function () { menu.classList.add("is-open"); }); });
    } else {
      menu.classList.remove("is-open"); D.body.classList.remove("menu-open"); if (lenis) lenis.start();
      setTimeout(function () { if (!menu.classList.contains("is-open")) menu.hidden = true; }, REDUCE ? 0 : 700);
    }
  }
  if (burger) burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  D.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  $$("#menu a").forEach(function (a) { a.addEventListener("click", function () { if (a.getAttribute("href").charAt(0) !== "#") setMenu(false); }); });

  /* ───────── toast, language, copy ───────── */
  var toastEl = $(".toast"), toastT;
  function toast(html, ms) {
    if (!toastEl) return;
    toastEl.innerHTML = html; toastEl.hidden = false;
    W.requestAnimationFrame(function () { toastEl.classList.add("is-on"); });
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("is-on"); setTimeout(function () { toastEl.hidden = true; }, 500); }, ms || 2600);
  }
  // language switch: slide the thumb, then go to the same page in the other language
  $$(".lang__opt").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (a.classList.contains("is-on")) { e.preventDefault(); return; }
      var href = a.getAttribute("href"); if (!href || href === "#") return;
      e.preventDefault();
      var toUr = a.getAttribute("data-lang") === "ur";
      $$(".lang").forEach(function (l) { l.classList.toggle("is-ur", toUr); });
      store.set("lang", toUr ? "ur" : "en");
      setTimeout(function () { W.location.href = href; }, REDUCE ? 0 : 320);
    });
  });
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var txt = b.getAttribute("data-copy");
      var done = function () { toast(S.copied + txt.replace(/</g, "&lt;")); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { toast(txt); });
      else toast(txt);
    });
  });

  /* ───────── video player ───────── */
  $$("[data-thumb]").forEach(function (im) {
    /* maxres thumbnails don't exist for every video: YouTube then serves a 120px placeholder, so step down */
    var id = im.getAttribute("data-thumb"), step = 0, alt = ["sddefault", "hqdefault"];
    function next() { if (step < alt.length) im.src = "https://i.ytimg.com/vi/" + id + "/" + alt[step++] + ".jpg"; else im.remove(); }
    im.addEventListener("load", function () { if (im.naturalWidth <= 120) next(); else im.classList.add("is-in"); });
    im.addEventListener("error", next);
    if (im.complete && im.naturalWidth) im.dispatchEvent(new Event(im.naturalWidth <= 120 ? "error" : "load"));
  });
  $$("[data-player]").forEach(function (p) {
    var vid = p.getAttribute("data-vid"), list = p.getAttribute("data-list"), btn = $("[data-play]", p);
    if ((!vid && !list) || !btn) return;
    btn.addEventListener("click", function () {
      var f = D.createElement("iframe");
      f.src = vid
        ? "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(vid) + "?autoplay=1&rel=0&modestbranding=1&playsinline=1"
        : "https://www.youtube-nocookie.com/embed/videoseries?list=" + encodeURIComponent(list) + "&autoplay=1&rel=0&modestbranding=1&playsinline=1";
      p.classList.add("is-playing");
      f.referrerPolicy = "strict-origin-when-cross-origin"; /* YouTube refuses embeds that send no referrer */
      f.title = btn.getAttribute("aria-label") || "Video"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      $(".player__frame", p).appendChild(f);
    });
  });
  $$("[data-video]").forEach(function (v) {
    $("button", v).addEventListener("click", function () {
      var host = $("[data-player] .player__frame"); if (!host) return;
      var old = $("iframe", host); if (old) old.remove();
      var f = D.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(v.getAttribute("data-video")) + "?autoplay=1&rel=0";
      f.referrerPolicy = "strict-origin-when-cross-origin"; f.title = "Video"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      host.appendChild(f);
      if (lenis) lenis.scrollTo(host, { offset: -120 }); else host.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "center" });
    });
  });

  /* ───────── reveal on scroll ───────── */
  var rv = $$(".rv");
  if ("IntersectionObserver" in W && !REDUCE) {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      batch.forEach(function (el, i) { el.style.setProperty("--d", (i * 0.08).toFixed(2) + "s"); el.classList.add("in"); io.unobserve(el); });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* ───────── programmes rail: drag + progress ───────── */
  $$("[data-rail]").forEach(function (rail) {
    var bar = $("[data-rail-bar]", rail.parentNode);
    var btns = $$("[data-rail-go]", rail.parentNode);
    var rtl = W.getComputedStyle(rail).direction === "rtl";
    /* arrow buttons (PC): one card per click; left arrow always moves left, right arrow right */
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var card = $(".pcard", rail), gap = parseFloat(W.getComputedStyle($(".progs__track", rail) || rail).columnGap) || 18;
        var step = card ? card.getBoundingClientRect().width + gap : rail.clientWidth * 0.8;
        rail.scrollBy({ left: Number(b.getAttribute("data-rail-go")) * step, behavior: "smooth" });
      });
    });
    var ends = function () {
      if (!btns.length) return;
      var maxS = rail.scrollWidth - rail.clientWidth, x = rail.scrollLeft;
      var lo = rtl ? -maxS : 0, hi = rtl ? 0 : maxS;
      btns[0].disabled = x <= lo + 2;
      btns[1].disabled = x >= hi - 2;
    };
    var upd = function () {
      ends();
      if (!bar) return;
      var vis = rail.clientWidth / rail.scrollWidth, maxS = rail.scrollWidth - rail.clientWidth;
      var trackW = bar.parentNode.clientWidth, w = Math.max(0.12, vis) * trackW;
      bar.style.setProperty("--w", w + "px");
      bar.style.setProperty("--x", (maxS > 0 ? Math.abs(rail.scrollLeft) / maxS : 0) * (trackW - w) + "px");
    };
    rail.addEventListener("scroll", upd, { passive: true }); W.addEventListener("resize", upd); upd();
    if (!FINE) return;
    var down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.target.closest("a,button")) return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
    W.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx; moved = Math.abs(dx); if (moved > 4) rail.classList.add("is-drag"); rail.scrollLeft = sl - dx; });
    W.addEventListener("pointerup", function () { if (!down) return; down = false; rail.classList.remove("is-drag"); });
  });

  /* ───────── card tilt ───────── */
  if (FINE && !REDUCE) {
    $$("[data-tilt]").forEach(function (c) {
      var inner = c.firstElementChild;
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        inner.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg");
        inner.style.setProperty("--rx", ((0.5 - py) * 8).toFixed(2) + "deg");
        inner.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        inner.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      c.addEventListener("pointerleave", function () { inner.style.setProperty("--rx", "0deg"); inner.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ───────── cursor ───────── */
  var cur = $(".cursor");
  if (cur && FINE) {
    var ring = $("i", cur), lab = $("span", cur), mx = -100, my = -100, cx = -100, cy = -100, shown = false;
    W.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      if (!shown) { cx = mx; cy = my; shown = true; cur.classList.remove("is-hidden"); }
      var t = e.target instanceof Element ? e.target : null;
      var labelEl = t && t.closest("[data-cursor]");
      var label = labelEl ? labelEl.getAttribute("data-cursor") : "";
      cur.classList.toggle("is-label", !!label);
      if (label) lab.textContent = label;
      cur.classList.toggle("is-link", !label && !!(t && t.closest("a,button,[role=button],label,select,canvas")));
      cur.classList.toggle("is-dark", !!(t && t.closest("[data-dark]")) || D.body.classList.contains("menu-open"));
    }, { passive: true });
    D.addEventListener("pointerleave", function () { cur.classList.add("is-hidden"); shown = false; });
    (function loop() {
      cx += (mx - cx) * (REDUCE ? 1 : 0.22); cy += (my - cy) * (REDUCE ? 1 : 0.22);
      cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      W.requestAnimationFrame(loop);
    })();
  }

  W.addEventListener("load", function () { D.body.classList.remove("is-loading"); });
  W.MASJID = { lahore: lahore, row: row, jamaats: jamaats, nextJamaat: nextJamaat, t12: t12, toSec: toSec, toast: toast, names: NAMES, jumuah: JUMUAH, ur: UR };
})();
