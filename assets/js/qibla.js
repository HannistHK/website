/* 3D Qibla compass: CSS 3D dial; turns with the phone's compass when allowed. */
(function () {
  "use strict";
  var W = window, D = document;
  var box = D.querySelector("[data-compass]"); if (!box) return;
  var sec = box.closest(".qibla"), btn = D.querySelector("[data-compass-btn]"), status = D.querySelector("[data-compass-status]"), out = D.querySelector("[data-heading]");
  var QIBLA = (W.MASJID_SITE && W.MASJID_SITE.qibla_deg) || 260.5;
  var FINE = W.matchMedia && W.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var stage = box.querySelector(".compass__stage");

  // desktop: tilt the dial toward the pointer
  if (FINE && stage) {
    box.addEventListener("pointermove", function (e) {
      var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      stage.style.setProperty("--tilt", (58 - y * 14).toFixed(1) + "deg");
      stage.style.setProperty("--tilty", (x * 16).toFixed(1) + "deg");
    });
    box.addEventListener("pointerleave", function () { stage.style.setProperty("--tilt", "58deg"); stage.style.setProperty("--tilty", "0deg"); });
  }

  var cur = 0, got = false, evName = null;
  var UR = (D.documentElement.lang || "").slice(0, 2) === "ur";
  var T = UR ? {
    facing: "آپ کا رخ قبلہ کی طرف ہے۔", turn: function (r, d) { return "قبلہ کی طرف رخ کرنے کے لیے " + d + "° " + (r ? "دائیں" : "بائیں") + " مڑیں۔"; },
    hold: "فون کو سیدھا رکھیں، اسکرین اوپر کی طرف۔", none: "اس ڈیوائس میں کمپاس نہیں ملا۔ قبلہ حقیقی شمال سے " + QIBLA + "° پر ہے۔",
    https: "کمپاس کے لیے محفوظ (https) کنکشن ضروری ہے۔ قبلہ حقیقی شمال سے " + QIBLA + "° پر ہے۔",
    denied: "کمپاس کی اجازت نہیں ملی۔ قبلہ حقیقی شمال سے " + QIBLA + "° پر ہے۔", denied2: "کمپاس کی اجازت نہیں ملی۔",
    nobrowser: "اس براؤزر میں کمپاس دستیاب نہیں۔ قبلہ حقیقی شمال سے " + QIBLA + "° پر ہے۔"
  } : {
    facing: "You are facing the Qibla.", turn: function (r, d) { return "Turn " + (r ? "right" : "left") + " " + d + "° to face the Qibla."; },
    hold: "Hold your phone flat, screen up.", none: "No compass found on this device. The Qibla is " + QIBLA + "° from true north.",
    https: "The compass needs a secure (https) connection. The Qibla is " + QIBLA + "° from true north.",
    denied: "Compass permission was not given. The Qibla is " + QIBLA + "° from true north.", denied2: "Compass permission was not given.",
    nobrowser: "This browser has no compass. The Qibla is " + QIBLA + "° from true north."
  };
  function say(t) { if (status) status.textContent = t; }
  function onOri(e) {
    var h = null;
    if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading;
    else if ((e.absolute || evName === "deviceorientationabsolute") && typeof e.alpha === "number") h = 360 - e.alpha;
    if (h === null || isNaN(h)) return;
    var so = (screen.orientation && typeof screen.orientation.angle === "number") ? screen.orientation.angle : (W.orientation || 0);
    h = (h + so + 360) % 360;
    got = true;
    var delta = ((h - cur % 360) + 540) % 360 - 180;
    cur += delta * 0.35;
    box.style.setProperty("--heading", cur.toFixed(1) + "deg");
    if (out) out.textContent = Math.round(h) + "°";
    var diff = ((QIBLA - h) + 540) % 360 - 180;
    if (Math.abs(diff) < 5) { say(T.facing); sec && sec.classList.add("is-facing"); }
    else { say(T.turn(diff > 0, Math.abs(Math.round(diff)))); sec && sec.classList.remove("is-facing"); }
  }
  function start() {
    evName = ("ondeviceorientationabsolute" in W) ? "deviceorientationabsolute" : "deviceorientation";
    W.addEventListener(evName, onOri, true);
    say(T.hold);
    setTimeout(function () { if (!got) say(T.none); }, 2500);
  }
  if (btn) btn.addEventListener("click", function () {
    if (!W.isSecureContext) { say(T.https); return; }
    var DOE = W.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === "function") {
      DOE.requestPermission().then(function (r) { if (r === "granted") start(); else say(T.denied); }, function () { say(T.denied2); });
    } else if (DOE) start();
    else say(T.nobrowser);
  });
})();
