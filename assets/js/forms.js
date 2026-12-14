/* Masjid Umar Ibn Al-Khattab · course registration + Dawah Team forms
   Sends each entry as JSON to the Google Apps Script web app set in assets/data/forms.js,
   which saves it to a Google Sheet and emails it to the masjid. No accounts, no cookies. */
(function () {
  "use strict";
  var W = window, D = document;
  var form = D.querySelector("[data-form]");
  if (!form) return;

  var KIND = form.getAttribute("data-form");                    // "register" | "dawah" | "question"
  var MODE = form.getAttribute("data-mode");                    // "hostinger" | "artifact"
  var ENDPOINT = ((W.MASJID_FORMS || {}).endpoint || "").trim();
  var PREVIEW = MODE === "artifact";
  var T0 = Date.now();
  var done = D.querySelector("[data-done]");
  var alertBox = form.querySelector("[data-alert]");
  var btn = form.querySelector(".form__go");
  var busy = false, tried = false;

  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function show(el, on) { if (el) el.hidden = !on; }

  /* ── not connected yet: point people to the Google Form / WhatsApp instead ── */
  if (!ENDPOINT && !PREVIEW) {
    show($("[data-fallback]"), true);
    form.hidden = true;
    return;
  }
  if (PREVIEW && !ENDPOINT) show($("[data-preview]", form), true);

  /* ── course picker: #slug in the link picks the course; expired courses are hidden by site.js ── */
  var radios = $$('input[name="programme"]', form);
  function openRadios() { return radios.filter(function (r) { var l = r.closest("label"); return !(l && (l.hidden || l.hasAttribute("data-closed"))); }); }
  function pickFromHash() {
    if (!radios.length) return;
    var want = decodeURIComponent((W.location.hash || "").slice(1));
    var live = openRadios();
    var hit = live.filter(function (r) { return r.value === want; })[0];
    if (!hit && live.length === 1) hit = live[0];
    if (hit) { hit.checked = true; clearErr(hit); }
  }
  if (radios.length) {
    // site.js runs first and hides closed courses; wait a tick so its work is done
    setTimeout(function () {
      var live = openRadios();
      if (!live.length) {
        show($("[data-none]", form), true);
        show($(".pick", form), false);
        $$("[data-details], .form__foot, .hp", form).forEach(function (el) { show(el, false); });
      }
      pickFromHash();
    }, 0);
    W.addEventListener("hashchange", pickFromHash);
  }

  /* ── phone numbers: accept 0300…, +92 300…, 0092…, or any country code ── */
  function normPhone(v) {
    v = String(v || "").trim();
    var plus = v.charAt(0) === "+";
    var d = v.replace(/\D/g, "");
    if (!plus) {
      if (d.indexOf("00") === 0) d = d.slice(2);
      else if (d.charAt(0) === "0" && d.length === 11) d = "92" + d.slice(1);
      else if (d.charAt(0) === "3" && d.length === 10) d = "92" + d;
    }
    return d;
  }

  /* ── validation ── */
  function errFor(el) {
    var name = el.name;
    var tagged = $('[data-err-for="' + name + '"]', form);
    if (tagged) return tagged;
    var f = el.closest(".field");
    return f ? $(".field__err", f) : null;
  }
  function setErr(el, on) {
    var e = errFor(el);
    var group = el.type === "radio" || el.type === "checkbox" ? $$('[name="' + el.name + '"]', form) : [el];
    group.forEach(function (x) {
      if (on) x.setAttribute("aria-invalid", "true"); else x.removeAttribute("aria-invalid");
      if (e) { if (!e.id) e.id = "e-" + el.name; x.setAttribute("aria-describedby", e.id); }
    });
    var f = el.closest(".field");
    if (f) f.classList.toggle("is-bad", on);
    show(e, on);
  }
  function clearErr(el) { setErr(el, false); }

  function check(el) {
    var v = (el.value || "").trim(), ok = true;
    if (el.type === "radio") ok = !!$('[name="' + el.name + '"]:checked', form);
    else if (el.type === "checkbox") ok = !!$('[name="' + el.name + '"]:checked', form);
    else if (el.hasAttribute("data-phone")) { var n = normPhone(v); ok = n.length >= 10 && n.length <= 15; }
    else if (el.type === "number") {
      var num = Number(v), mn = Number(el.min || 0), mx = Number(el.max || 999);
      ok = v !== "" && Math.floor(num) === num && num >= mn && num <= mx;
    }
    else if (el.required) ok = el.name === "name" ? v.length >= 2 : v.length > 0;
    setErr(el, !ok);
    return ok;
  }
  function fields() {
    var seen = {}, out = [];
    $$("input, select, textarea", form).forEach(function (el) {
      if (el.name === "website" || el.closest("[hidden]")) return;
      if (el.type === "radio" || el.type === "checkbox") {
        if (seen[el.name]) return; seen[el.name] = 1;
        if (el.type === "checkbox" && !el.closest("[data-group]")) return;
      } else if (!el.required && !el.hasAttribute("data-phone")) return;
      out.push(el);
    });
    return out;
  }
  function validate() {
    var bad = null;
    fields().forEach(function (el) { if (!check(el) && !bad) bad = el; });
    return bad;
  }
  form.addEventListener("input", function (e) { if (tried && e.target.name) check(e.target); });
  form.addEventListener("change", function (e) { if (e.target.name && (tried || e.target.getAttribute("aria-invalid"))) check(e.target); });

  /* ── collect ── */
  function val(n) { var el = form.elements[n]; return el ? String(el.value || "").trim() : ""; }
  function picked(n) { var el = $('[name="' + n + '"]:checked', form); return el; }
  function ref() {
    var t = Date.now().toString(36).toUpperCase().slice(-5);
    var r = Math.random().toString(36).toUpperCase().slice(2, 4);
    return (KIND === "dawah" ? "D-" : KIND === "question" ? "Q-" : "R-") + t + r;
  }
  function payload() {
    var p = {
      form: KIND, ref: ref(), lang: D.documentElement.lang || "en",
      name: val("name"), age: val("age"), whatsapp: val("whatsapp"), whatsapp_intl: normPhone(val("whatsapp")),
      city: val("city"), country: val("country")
    };
    if (KIND === "register") {
      var pr = picked("programme");
      p.programme = pr ? pr.value : "";
      p.programme_name = pr ? pr.getAttribute("data-name") : "";
      p.gender = (picked("gender") || {}).value || "";
      p.education = val("education");
    } else if (KIND === "question") {
      p.question = val("question");
    } else {
      p.institution = val("institution");
      p.help = $$('[name="help"]:checked', form).map(function (c) { return c.value; }).join(", ");
      p.note = val("note");
    }
    return p;
  }

  /* ── send ── */
  function setBusy(on) {
    busy = on; form.classList.toggle("is-busy", on);
    if (btn) { btn.disabled = on; btn.setAttribute("aria-busy", on ? "true" : "false"); }
  }
  function fail(msg) {
    setBusy(false);
    if (alertBox) {
      alertBox.innerHTML = "";
      var p = D.createElement("p"); p.textContent = msg || form.getAttribute("data-fail"); alertBox.appendChild(p);
      var wa = form.getAttribute("data-wa");
      if (wa) { var a = D.createElement("a"); a.href = wa; a.target = "_blank"; a.rel = "noopener"; a.className = "ln"; a.textContent = form.getAttribute("data-wa-label"); alertBox.appendChild(a); }
      alertBox.hidden = false;
    }
  }
  function scrollToEl(el) {
    var top = el.getBoundingClientRect().top + W.scrollY - 120;
    if (W.MASJID_LENIS) W.MASJID_LENIS.scrollTo(top, { duration: 1 }); else W.scrollTo({ top: top, behavior: "smooth" });
  }
  function success(p) {
    setBusy(false);
    form.hidden = true;
    if (!done) return;
    var nm = $("[data-done-name]", done), pg = $("[data-done-prog]", done), rf = $("[data-done-ref]", done);
    if (nm) nm.textContent = p.name.split(/\s+/)[0];
    var pr = picked("programme");
    if (pg) pg.textContent = (pr && pr.getAttribute("data-label")) || p.programme_name || "";
    if (rf) rf.textContent = p.ref;
    done.hidden = false;
    scrollToEl(done);
    try { done.focus({ preventScroll: true }); } catch (e) { done.focus(); }
  }
  function send(p) {
    var body = JSON.stringify(p);
    var headers = { "Content-Type": "text/plain;charset=utf-8" };   // a "simple" request: no CORS preflight
    var ctl = W.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 25000);
    return fetch(ENDPOINT, { method: "POST", body: body, headers: headers, redirect: "follow", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        clearTimeout(timer);
        if (j && j.ok) return true;
        var no = new Error((j && j.error) || "rejected"); no.rejected = true; throw no;   // the script said no
      })
      .catch(function (err) {
        clearTimeout(timer);
        if (err && (err.rejected || err.name === "AbortError")) throw err;
        // the browser couldn't read Google's reply (this happens on some networks). Send once more without
        // reading it; the same reference number means the sheet never records it twice.
        return fetch(ENDPOINT, { method: "POST", mode: "no-cors", body: body, headers: headers }).then(function () { return true; });
      });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    tried = true;
    if (alertBox) alertBox.hidden = true;
    var bad = validate();
    if (bad) {
      scrollToEl(bad.closest(".field, .fset") || bad);
      setTimeout(function () { try { bad.focus({ preventScroll: true }); } catch (x) { bad.focus(); } }, 350);
      return;
    }
    var p = payload();
    // spam traps: a hidden field only bots fill, and forms "filled" faster than a person could
    if (val("website") || Date.now() - T0 < 2500) { success(p); return; }
    setBusy(true);
    if (PREVIEW && !ENDPOINT) { setTimeout(function () { success(p); }, 900); return; }
    if (!navigator.onLine) { fail(form.getAttribute("data-offline")); return; }
    send(p).then(function () { success(p); }, function () { fail(); });
  });

  var again = done && $("[data-again]", done);
  if (again) again.addEventListener("click", function () {
    var keep = { programme: picked("programme"), city: val("city"), country: val("country") };
    form.reset(); tried = false;
    $$("[aria-invalid]", form).forEach(function (el) { el.removeAttribute("aria-invalid"); });
    $$(".field__err", form).forEach(function (el) { el.hidden = true; });
    $$(".is-bad", form).forEach(function (el) { el.classList.remove("is-bad"); });
    if (keep.programme) keep.programme.checked = true;
    form.elements.city.value = keep.city; form.elements.country.value = keep.country;
    done.hidden = true; form.hidden = false;
    T0 = Date.now() - 3000;
    scrollToEl(form);
    setTimeout(function () { form.elements.name.focus({ preventScroll: true }); }, 400);
  });
})();
