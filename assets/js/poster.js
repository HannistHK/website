/* Masjid Umar Ibn Al-Khattab — Bilingual Heritage Jamaat Timing Poster
   Zero-dependency: reads window.MASJID_TIMES, generates a real ISO/IEC 18004
   Version 3-M QR code for https://masjid.umaribnalkhattab.com/, keeps the A4
   preview crisp at any viewport width, and exports a true 300 DPI A4 PNG. */
(function () {
  "use strict";

  var WEBSITE_URL = "https://masjid.umaribnalkhattab.com/";
  var POSTER_W = 794;
  var POSTER_H = 1123;
  var PNG_W = 2480; // A4 @ 300 DPI
  var PNG_H = 3508;
  var TZ = "Asia/Karachi";
  var LOGO_PATH = "M1200.00,4169.28 L2900.00,4169.28 L2900.00,3334.28 L2890.29,3334.28 C2732.52,3334.28 2570.42,3245.07 2454.23,3143.22 C2371.74,3070.93 2230.15,2870.17 2200.00,2774.84 L2200.00,3869.28 L2410.00,3869.28 L2410.00,3361.25 C2440.39,3384.02 2508.61,3420.87 2546.19,3438.51 C2579.71,3454.25 2669.53,3486.60 2700.00,3491.56 L2700.00,3969.28 L2100.00,3969.28 L2100.00,2709.28 L2067.83,2709.28 C1993.85,2709.28 1882.08,2639.72 1829.85,2589.70 C1760.99,2523.76 1700.00,2397.61 1700.00,2302.94 L1700.00,1171.84 C1623.17,1131.57 1590.51,1123.77 1536.26,1044.00 C1504.53,997.35 1470.19,915.15 1450.00,868.06 C1429.81,915.15 1395.47,997.35 1363.74,1044.00 C1309.49,1123.77 1276.83,1131.57 1200.00,1171.84 Z M900.00,5369.28 L1400.00,5369.28 L1400.00,4469.28 L1500.00,4469.28 L1500.00,5369.28 L2900.00,5369.28 L2900.00,4869.28 L2700.00,4869.28 L2700.00,5169.28 L2600.00,5169.28 L2600.00,4469.28 L2700.00,4469.28 L2700.00,4769.28 L2900.00,4769.28 L2900.00,4269.28 L2400.00,4269.28 L2400.00,5169.28 L2300.00,5169.28 L2300.00,4269.28 L1800.00,4269.28 L1800.00,5169.28 L1700.00,5169.28 L1700.00,4269.28 L1200.00,4269.28 L1200.00,5169.28 L900.00,5169.28 Z M0.00,5369.28 L800.00,5369.28 L800.00,4769.28 L1100.00,4769.28 L1100.00,4269.28 L900.00,4269.28 L900.00,4569.28 L800.00,4569.28 L800.00,4269.28 L600.00,4269.28 L600.00,5169.28 L200.00,5169.28 L200.00,4469.28 L300.00,4469.28 L300.00,4769.28 L500.00,4769.28 L500.00,4269.28 L0.00,4269.28 Z M0.00,3869.28 L1100.00,3869.28 L1100.00,3334.28 L900.00,3334.28 L900.00,3669.28 L200.00,3669.28 L200.00,3488.38 C382.01,3423.40 568.79,3297.97 660.00,3123.30 L660.00,2729.85 L654.14,2729.22 C615.13,2866.35 539.82,3010.81 440.60,3114.44 C331.73,3228.15 178.13,3334.28 14.30,3334.28 L0.00,3334.28 Z M1400.00,3969.28 L1400.00,1260.86 C1400.00,1233.25 1422.39,1210.86 1450.00,1210.86 C1477.61,1210.86 1500.00,1233.25 1500.00,1260.86 L1500.00,3969.28 Z M900.00,3249.28 L1100.00,3249.28 L1100.00,1838.05 L1095.66,1837.48 C1083.94,1862.90 1045.93,1919.65 1021.76,1938.84 C1005.78,1951.53 907.35,2001.44 900.00,2003.38 Z M1900.00,3969.28 L1700.00,3969.28 L1700.00,2914.28 L1900.00,2914.28 Z M300.00,4169.28 L1100.00,4169.28 L1100.00,3969.28 L300.00,3969.28 Z M1450.00,0.00 C1422.49,162.64 1400.88,355.89 1367.39,528.88 C1332.81,707.48 1289.66,874.76 1212.71,1039.71 C1281.04,1017.51 1303.25,987.10 1349.34,911.45 C1381.34,858.91 1424.46,779.43 1450.00,730.56 C1475.54,779.43 1518.66,858.91 1550.66,911.45 C1596.75,987.10 1618.96,1017.51 1687.29,1039.71 C1610.34,874.76 1567.19,707.48 1532.61,528.88 C1499.12,355.89 1477.51,162.64 1450.00,0.00 Z M2100.00,5169.28 L2000.00,5169.28 L2000.00,4469.28 L2100.00,4469.28 Z M2500.00,2788.08 L2500.00,3099.30 C2560.03,3151.33 2627.45,3195.15 2700.00,3227.47 L2700.00,2961.89 C2600.36,2950.36 2550.85,2858.81 2500.00,2788.08 Z M300.00,5069.28 L500.00,5069.28 L500.00,4869.28 L300.00,4869.28 Z M900.00,5069.28 L1100.00,5069.28 L1100.00,4869.28 L900.00,4869.28 Z M0.00,4169.28 L200.00,4169.28 L200.00,3969.28 L0.00,3969.28 Z";

  var UR_PAGE = (document.documentElement.lang || "").slice(0, 2) === "ur";

  /* ───────── ISO/IEC 18004 QR Code encoder (Version 3-M, 29x29, Byte mode) ───────── */
  // Supports any UTF-8 URL up to 42 bytes with ECC level M (15% recovery), single RS block.
  var GF_EXP = new Uint8Array(512);
  var GF_LOG = new Uint8Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenerator(ecLen) {
    var poly = [1];
    for (var i = 0; i < ecLen; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var root = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    var gen = rsGenerator(ecLen);
    var res = new Uint8Array(ecLen);
    for (var i = 0; i < data.length; i++) {
      var factor = data[i] ^ res[0];
      for (var j = 0; j < ecLen - 1; j++) res[j] = res[j + 1];
      res[ecLen - 1] = 0;
      for (var k = 0; k < ecLen; k++) res[k] ^= gfMul(gen[k + 1], factor);
    }
    return res;
  }

  function utf8Bytes(str) {
    if (window.TextEncoder) return new TextEncoder().encode(str);
    var out = [];
    for (var i = 0; i < str.length; i++) out.push(str.charCodeAt(i) & 0xff);
    return new Uint8Array(out);
  }

  function formatBits(mask) {
    // ECC level M = 00 (2 bits), mask = 3 bits
    var d = mask & 7; // (0 << 3) | mask
    var rem = d << 10;
    var gen = 0x537;
    for (var i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= gen << (i - 10);
    }
    return ((d << 10) | rem) ^ 0x5412;
  }

  function maskFn(id, r, c) {
    switch (id) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  }

  function penaltyScore(grid, size) {
    var score = 0, r, c, run, prev, cur;
    // Rule 1: 5+ adjacent same-color modules in rows and cols
    for (r = 0; r < size; r++) {
      run = 1; prev = grid[r][0];
      for (c = 1; c < size; c++) {
        cur = grid[r][c];
        if (cur === prev) { run++; if (run === 5) score += 3; else if (run > 5) score += 1; }
        else { run = 1; prev = cur; }
      }
    }
    for (c = 0; c < size; c++) {
      run = 1; prev = grid[0][c];
      for (r = 1; r < size; r++) {
        cur = grid[r][c];
        if (cur === prev) { run++; if (run === 5) score += 3; else if (run > 5) score += 1; }
        else { run = 1; prev = cur; }
      }
    }
    // Rule 2: 2x2 solid blocks
    for (r = 0; r < size - 1; r++) {
      for (c = 0; c < size - 1; c++) {
        var v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3;
      }
    }
    // Rule 3: finder-like patterns 10111010000 or 00001011101
    function checkLine(arr) {
      for (var i = 0; i <= size - 11; i++) {
        var a = true, b = true;
        var p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
        var p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
        for (var k = 0; k < 11; k++) {
          if (arr[i + k] !== p1[k]) a = false;
          if (arr[i + k] !== p2[k]) b = false;
          if (!a && !b) break;
        }
        if (a || b) score += 40;
      }
    }
    for (r = 0; r < size; r++) checkLine(grid[r]);
    var colArr = new Array(size);
    for (c = 0; c < size; c++) {
      for (r = 0; r < size; r++) colArr[r] = grid[r][c];
      checkLine(colArr);
    }
    // Rule 4: dark ratio balance
    var dark = 0;
    for (r = 0; r < size; r++) for (c = 0; c < size; c++) if (grid[r][c]) dark++;
    var pct = (dark * 100) / (size * size);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function makeQR(text) {
    var SIZE = 29; // Version 3
    var DATA_CW = 44; // Version 3-M
    var EC_CW = 26;
    var payload = utf8Bytes(text);
    if (payload.length > 42) throw new Error("QR payload too long for Version 3-M");

    // Bit buffer: mode (0100) + len (8 bits) + bytes + terminator + pad to 44 bytes
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }
    pushBits(4, 4);
    pushBits(payload.length, 8);
    for (var i = 0; i < payload.length; i++) pushBits(payload[i], 8);
    var remCap = DATA_CW * 8 - bits.length;
    pushBits(0, Math.min(4, remCap));
    while (bits.length % 8 !== 0) bits.push(0);
    var data = new Uint8Array(DATA_CW);
    var bLen = bits.length / 8;
    for (var b = 0; b < bLen; b++) {
      var byte = 0;
      for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[b * 8 + k];
      data[b] = byte;
    }
    var pads = [0xec, 0x11];
    for (var p = bLen; p < DATA_CW; p++) data[p] = pads[(p - bLen) % 2];

    var ec = rsEncode(data, EC_CW);
    var stream = [];
    for (var di = 0; di < data.length; di++) for (var db = 7; db >= 0; db--) stream.push((data[di] >> db) & 1);
    for (var ei = 0; ei < ec.length; ei++) for (var eb = 7; eb >= 0; eb--) stream.push((ec[ei] >> eb) & 1);

    // Base matrix + reserved mask
    var base = [];
    var fixed = [];
    for (var r0 = 0; r0 < SIZE; r0++) {
      base.push(new Int8Array(SIZE));
      fixed.push(new Uint8Array(SIZE));
    }
    function setFixed(r, c, v) {
      if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) {
        base[r][c] = v ? 1 : 0;
        fixed[r][c] = 1;
      }
    }
    function placeFinder(tr, tc) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          var dark = inBox && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFixed(tr + dr, tc + dc, dark ? 1 : 0);
        }
      }
    }
    function placeAlign(cr, cc) {
      for (var dr = -2; dr <= 2; dr++) {
        for (var dc = -2; dc <= 2; dc++) {
          var dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFixed(cr + dr, cc + dc, dark ? 1 : 0);
        }
      }
    }
    placeFinder(0, 0);
    placeFinder(0, SIZE - 7);
    placeFinder(SIZE - 7, 0);
    placeAlign(22, 22);
    for (var t = 8; t < SIZE - 8; t++) {
      setFixed(6, t, t % 2 === 0 ? 1 : 0);
      setFixed(t, 6, t % 2 === 0 ? 1 : 0);
    }
    // Dark module & reserve format info strips
    setFixed(SIZE - 8, 8, 1);
    for (var f = 0; f <= 8; f++) {
      if (!fixed[8][f]) setFixed(8, f, 0);
      if (!fixed[f][8]) setFixed(f, 8, 0);
    }
    for (var f2 = 0; f2 < 8; f2++) {
      setFixed(8, SIZE - 1 - f2, 0);
      if (f2 < 7) setFixed(SIZE - 1 - f2, 8, 0);
    }

    // Place data/EC bitstream in standard upward/downward zig-zag pairs
    var bitIdx = 0;
    var up = true;
    for (var col = SIZE - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < SIZE; step++) {
        var row = up ? SIZE - 1 - step : step;
        for (var side = 0; side < 2; side++) {
          var cc = col - side;
          if (fixed[row][cc]) continue;
          base[row][cc] = bitIdx < stream.length ? stream[bitIdx++] : 0;
        }
      }
      up = !up;
    }

    // Pick lowest-penalty mask among 0..7
    var bestGrid = null;
    var bestScore = Infinity;
    for (var m = 0; m < 8; m++) {
      var g = [];
      for (var rr = 0; rr < SIZE; rr++) {
        var rowArr = new Uint8Array(SIZE);
        for (var cc2 = 0; cc2 < SIZE; cc2++) {
          var val = base[rr][cc2];
          if (!fixed[rr][cc2] && maskFn(m, rr, cc2)) val ^= 1;
          rowArr[cc2] = val;
        }
        g.push(rowArr);
      }
      // Write format info (MSB = bit 14, LSB = bit 0)
      var fmt = formatBits(m);
      function fb(idx) { return (fmt >> idx) & 1; }
      var c1r = [8, 8, 8, 8, 8, 8, 8, 8, 7, 5, 4, 3, 2, 1, 0];
      var c1c = [0, 1, 2, 3, 4, 5, 7, 8, 8, 8, 8, 8, 8, 8, 8];
      var c2r = [SIZE - 1, SIZE - 2, SIZE - 3, SIZE - 4, SIZE - 5, SIZE - 6, SIZE - 7, 8, 8, 8, 8, 8, 8, 8, 8];
      var c2c = [8, 8, 8, 8, 8, 8, 8, SIZE - 8, SIZE - 7, SIZE - 6, SIZE - 5, SIZE - 4, SIZE - 3, SIZE - 2, SIZE - 1];
      for (var bi = 0; bi < 15; bi++) {
        var bv = fb(14 - bi);
        g[c1r[bi]][c1c[bi]] = bv;
        g[c2r[bi]][c2c[bi]] = bv;
      }
      var sc = penaltyScore(g, SIZE);
      if (sc < bestScore) {
        bestScore = sc;
        bestGrid = g;
      }
    }
    return { size: SIZE, grid: bestGrid };
  }

  function qrToSvg(qr, color) {
    var q = 4; // full ISO/IEC 18004 4-module quiet zone for reliable scanning
    var total = qr.size + q * 2;
    var path = "";
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (qr.grid[r][c]) {
          path += "M" + (c + q) + "," + (r + q) + "h1v1h-1z";
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + " " + total + '" shape-rendering="crispEdges" role="img" aria-label="QR code for ' + WEBSITE_URL + '">' +
      '<rect width="' + total + '" height="' + total + '" fill="#FFFFFF"/>' +
      '<path d="' + path + '" fill="' + (color || "#5A1018") + '"/></svg>';
  }

  /* Expose QR encoder for easy inspection/verification */
  window.MasjidQR = { make: makeQR, toSvg: qrToSvg };

  /* ───────── Live jamaat times & Lahore date helpers ───────── */
  function fmt12(t) {
    if (!t || t.indexOf(":") < 0) return { num: t || "—", ap: "" };
    var parts = t.split(":");
    var h = parseInt(parts[0], 10);
    return { num: ((h % 12) || 12) + ":" + parts[1], ap: h < 12 ? "AM" : "PM" };
  }

  function lahoreParts() {
    var now = new Date();
    try {
      var p = {};
      new Intl.DateTimeFormat("en-GB", {
        timeZone: TZ, year: "numeric", month: "numeric", day: "numeric"
      }).formatToParts(now).forEach(function (x) { p[x.type] = parseInt(x.value, 10); });
      return { y: p.year, m: p.month, d: p.day };
    } catch (e) {
      var t = new Date(now.getTime() + 5 * 3600e3);
      return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
    }
  }

  function getSchedule() {
    var T = window.MASJID_TIMES || {};
    var CFG = window.MASJID_SITE || {};
    var J = T.jamaat || { fajr: "06:00", dhuhr: "12:45", asr: "15:15", maghrib: "17:15", isha: "19:15" };
    var jumuah = T.jumuah || CFG.jumuah_time || "12:45";
    var lp = lahoreParts();
    var gLabel = "";
    var hLabel = "";
    try {
      gLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
        .format(new Date(Date.UTC(lp.y, lp.m - 1, lp.d, 12)));
    } catch (e) { gLabel = ""; }
    try {
      var HM = ["Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Akhir", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul-Qa'dah", "Dhul-Hijjah"];
      var hp = {};
      new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { month: "numeric", year: "numeric", timeZone: "UTC" })
        .formatToParts(new Date(Date.UTC(lp.y, lp.m - 1, lp.d + (CFG.hijri_offset || 0), 12)))
        .forEach(function (x) { hp[x.type] = parseInt(x.value, 10); });
      if (hp.month && hp.year) hLabel = HM[hp.month - 1] + " " + hp.year + " AH";
    } catch (e) { hLabel = ""; }
    var dateLine = gLabel && hLabel ? gLabel + " · " + hLabel : (gLabel || hLabel || "");
    return {
      dateLine: dateLine,
      rows: [
        { key: "fajr", en: "Fajr", ur: "فجر", t: fmt12(J.fajr) },
        { key: "dhuhr", en: "Dhuhr", ur: "ظہر", t: fmt12(J.dhuhr) },
        { key: "asr", en: "Asr", ur: "عصر", t: fmt12(J.asr) },
        { key: "maghrib", en: "Maghrib", ur: "مغرب", t: fmt12(J.maghrib) },
        { key: "isha", en: "Isha", ur: "عشاء", t: fmt12(J.isha) }
      ],
      jumuah: fmt12(jumuah),
      fileDate: lp.y + "-" + (lp.m < 10 ? "0" : "") + lp.m
    };
  }

  /* ───────── Populate DOM & responsive scaling ───────── */
  function toast(msg) {
    var el = document.querySelector(".toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.classList.add("is-on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("is-on"); el.hidden = true; }, 2800);
  }

  function updateScale(frame, poster) {
    if (!frame || !poster) return;
    var w = frame.getBoundingClientRect().width;
    if (w > 0) poster.style.setProperty("--jp-scale", String(w / POSTER_W));
  }

  function populateDom(data, qr) {
    var dateEl = document.querySelector("[data-jp-date]");
    if (dateEl && data.dateLine) dateEl.textContent = data.dateLine;
    var metaDate = document.querySelector("[data-poster-date]");
    if (metaDate && data.dateLine) metaDate.textContent = data.dateLine;

    data.rows.forEach(function (r) {
      var cell = document.querySelector('[data-jp-time="' + r.key + '"]');
      if (cell) cell.innerHTML = r.t.num + "<small>" + r.t.ap + "</small>";
    });
    var jCell = document.querySelector("[data-jp-jumuah]");
    if (jCell) jCell.innerHTML = data.jumuah.num + "<small>" + data.jumuah.ap + "</small>";

    var qrBox = document.querySelector("[data-jp-qr]");
    if (qrBox) qrBox.innerHTML = qrToSvg(qr, "#5A1018");
  }

  /* ───────── High-res 300 DPI A4 Canvas PNG Exporter ───────── */
  function loadLogoImage() {
    return new Promise(function (resolve, reject) {
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540.13 1000.00" width="230" height="425">' +
        '<g fill="#EAD9B8"><path fill-rule="evenodd" transform="translate(0,0) scale(0.186254)" d="' + LOGO_PATH + '"/></g></svg>';
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  function spacedText(ctx, text, x, y, tracking, align) {
    var totalW = 0;
    for (var i = 0; i < text.length; i++) {
      totalW += ctx.measureText(text[i]).width + (i < text.length - 1 ? tracking : 0);
    }
    var curX = align === "center" ? x - totalW / 2 : (align === "right" ? x - totalW : x);
    var prevAlign = ctx.textAlign;
    ctx.textAlign = "left";
    for (var j = 0; j < text.length; j++) {
      ctx.fillText(text[j], curX, y);
      curX += ctx.measureText(text[j]).width + tracking;
    }
    ctx.textAlign = prevAlign;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function renderPosterCanvas(data, qr) {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.all([
          document.fonts.load('800 40px "Cairo"'),
          document.fonts.load('700 28px "Cairo"'),
          document.fonts.load('600 18px "Cairo"'),
          document.fonts.load('700 28px "Cairo"', "مسجد عمر بن الخطاب فجر ظہر عصر مغرب عشاء خطبہ جمعہ"),
          document.fonts.ready
        ]);
      } catch (e) {}
    }

    var logo = await loadLogoImage();
    var canvas = document.createElement("canvas");
    canvas.width = PNG_W;
    canvas.height = PNG_H;
    var ctx = canvas.getContext("2d");
    ctx.scale(PNG_W / POSTER_W, PNG_H / POSTER_H);

    // Base background
    ctx.fillStyle = "#F4ECE0";
    ctx.fillRect(0, 0, POSTER_W, POSTER_H);

    // Top Oxblood banner (exact match to CSS: padding 34/30 + logo 85+12 + EN 31 + UR 31 + meta 25 ≈ 252)
    var BANNER_H = 252;
    var grad = ctx.createLinearGradient(0, 0, POSTER_W * 0.28, BANNER_H);
    grad.addColorStop(0, "#6B1721");
    grad.addColorStop(0.55, "#5A1018");
    grad.addColorStop(1, "#460C13");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, POSTER_W, BANNER_H);

    // Double cream/oxblood bottom rule on banner
    ctx.fillStyle = "#EAD9B8";
    ctx.fillRect(0, BANNER_H - 4, POSTER_W, 4);
    ctx.fillStyle = "#5A1018";
    ctx.fillRect(0, BANNER_H, POSTER_W, 3);

    // Logo
    ctx.drawImage(logo, (POSTER_W - 46) / 2, 34, 46, 85);

    // Masjid EN / UR / Meta
    ctx.direction = "ltr";
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "center";
    ctx.fillStyle = "#F2E7D2";
    ctx.font = '800 28px "Cairo", system-ui, sans-serif';
    ctx.fillText("Masjid Umar Ibn Al-Khattab", POSTER_W / 2, 155);

    ctx.direction = "rtl";
    ctx.fillStyle = "#EAD9B8";
    ctx.font = '700 22px "Cairo", system-ui, sans-serif';
    ctx.fillText("مسجد عمر بن الخطاب", POSTER_W / 2, 188);

    ctx.direction = "ltr";
    ctx.fillStyle = "rgba(234,217,184,0.78)";
    ctx.font = '700 11.5px "Cairo", system-ui, sans-serif';
    spacedText(ctx, "DHA PHASE 5 & 6 · BEDIAN ROAD · LAHORE", POSTER_W / 2, 217, 2.5, "center");

    // Subhead bar
    var subY = BANNER_H + 51;
    ctx.fillStyle = "#5A1018";
    ctx.font = '800 14.5px "Cairo", system-ui, sans-serif';
    spacedText(ctx, "JAMAAT TIMINGS", 64, subY, 2.9, "left");

    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(42,26,20,0.58)";
    ctx.font = '600 12px "Cairo", system-ui, sans-serif';
    ctx.fillText(data.dateLine, POSTER_W / 2, subY - 1);

    ctx.direction = "rtl";
    ctx.textAlign = "right";
    ctx.fillStyle = "#5A1018";
    ctx.font = '700 20px "Cairo", system-ui, sans-serif';
    ctx.fillText("اوقاتِ جماعت", POSTER_W - 64, subY + 1);

    ctx.direction = "ltr";
    ctx.fillStyle = "rgba(90,16,24,0.22)";
    ctx.fillRect(0, BANNER_H + 72, POSTER_W, 1);

    // Column headings
    var colY = BANNER_H + 100;
    ctx.fillStyle = "#8C8A84";
    ctx.font = '700 11px "Cairo", system-ui, sans-serif';
    spacedText(ctx, "PRAYER", 64, colY, 2.0, "left");
    spacedText(ctx, "JAMAAT TIME", POSTER_W / 2, colY, 2.0, "center");

    ctx.direction = "rtl";
    ctx.textAlign = "right";
    ctx.font = '700 14px "Cairo", system-ui, sans-serif';
    ctx.fillText("نماز", POSTER_W - 64, colY + 1);
    ctx.direction = "ltr";

    // Table top rule
    var tTop = BANNER_H + 114;
    var rowH = 82;
    ctx.fillStyle = "rgba(42,26,20,0.22)";
    ctx.fillRect(64, tTop, POSTER_W - 128, 1.5);

    data.rows.forEach(function (r, idx) {
      var ry = tTop + idx * rowH;
      if (idx % 2 === 1) {
        ctx.fillStyle = "rgba(234,217,184,0.34)";
        ctx.fillRect(64, ry, POSTER_W - 128, rowH);
      }
      var midY = ry + rowH / 2;

      // EN
      ctx.direction = "ltr";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#2A1A14";
      ctx.font = '700 26px "Cairo", system-ui, sans-serif';
      ctx.fillText(r.en, 72, midY + 1);

      // Center Time + small AM/PM
      ctx.font = '800 40px "Cairo", system-ui, sans-serif';
      var numW = ctx.measureText(r.t.num).width;
      ctx.font = '700 14px "Cairo", system-ui, sans-serif';
      var apW = ctx.measureText(r.t.ap).width;
      var totalTW = numW + 6 + apW;
      var startTX = POSTER_W / 2 - totalTW / 2;
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#5A1018";
      ctx.font = '800 40px "Cairo", system-ui, sans-serif';
      ctx.fillText(r.t.num, startTX, midY + 14);
      ctx.fillStyle = "rgba(42,26,20,0.6)";
      ctx.font = '700 14px "Cairo", system-ui, sans-serif';
      ctx.fillText(r.t.ap, startTX + numW + 6, midY + 14);

      // UR
      ctx.direction = "rtl";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#2A1A14";
      ctx.font = '700 28px "Cairo", system-ui, sans-serif';
      ctx.fillText(r.ur, POSTER_W - 72, midY + 1);

      // Row divider
      ctx.direction = "ltr";
      ctx.fillStyle = idx === data.rows.length - 1 ? "rgba(42,26,20,0.22)" : "rgba(42,26,20,0.14)";
      ctx.fillRect(64, ry + rowH - 1, POSTER_W - 128, idx === data.rows.length - 1 ? 1.5 : 1);
    });

    // Jumu'ah Oxblood ribbon
    var jTop = tTop + data.rows.length * rowH + 28;
    var jH = 88;
    ctx.fillStyle = "#5A1018";
    roundRect(ctx, 64, jTop, POSTER_W - 128, jH, 4);
    ctx.fill();

    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "rgba(234,217,184,0.78)";
    ctx.font = '700 11px "Cairo", system-ui, sans-serif';
    spacedText(ctx, "EVERY FRIDAY", 92, jTop + 34, 2.0, "left");

    ctx.textAlign = "left";
    ctx.fillStyle = "#F2E7D2";
    ctx.font = '800 19px "Cairo", system-ui, sans-serif';
    ctx.fillText("Jumu'ah Khutbah", 92, jTop + 60);

    // Center Jumu'ah time
    ctx.font = '800 38px "Cairo", system-ui, sans-serif';
    var jnW = ctx.measureText(data.jumuah.num).width;
    ctx.font = '700 14px "Cairo", system-ui, sans-serif';
    var jaW = ctx.measureText(data.jumuah.ap).width;
    var jStartX = POSTER_W / 2 - (jnW + 6 + jaW) / 2;
    ctx.fillStyle = "#F2E7D2";
    ctx.font = '800 38px "Cairo", system-ui, sans-serif';
    ctx.fillText(data.jumuah.num, jStartX, jTop + 57);
    ctx.fillStyle = "rgba(242,231,210,0.76)";
    ctx.font = '700 14px "Cairo", system-ui, sans-serif';
    ctx.fillText(data.jumuah.ap, jStartX + jnW + 6, jTop + 57);

    // Urdu Jumu'ah
    ctx.direction = "rtl";
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(234,217,184,0.8)";
    ctx.font = '600 12.5px "Cairo", system-ui, sans-serif';
    ctx.fillText("ہر جمعہ · ظہر کی جگہ", POSTER_W - 92, jTop + 34);
    ctx.fillStyle = "#F2E7D2";
    ctx.font = '700 22px "Cairo", system-ui, sans-serif';
    ctx.fillText("خطبہ جمعہ", POSTER_W - 92, jTop + 62);
    ctx.direction = "ltr";

    // Separate section note
    var noteY = jTop + jH + 26;
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(42,26,20,0.62)";
    ctx.font = '600 12px "Cairo", system-ui, sans-serif';
    ctx.fillText("Separate section for sisters on Jumu'ah", 64, noteY);

    ctx.direction = "rtl";
    ctx.textAlign = "right";
    ctx.font = '600 13.5px "Cairo", system-ui, sans-serif';
    ctx.fillText("جمعہ کے دن خواتین کے لیے الگ انتظام", POSTER_W - 64, noteY);
    ctx.direction = "ltr";

    // Footer band
    var fTop = POSTER_H - 134;
    ctx.fillStyle = "#EDE2D0";
    ctx.fillRect(0, fTop, POSTER_W, 134);
    ctx.fillStyle = "rgba(90,16,24,0.18)";
    ctx.fillRect(0, fTop, POSTER_W, 1);

    ctx.textAlign = "left";
    ctx.fillStyle = "#2A1A14";
    ctx.font = '700 13px "Cairo", system-ui, sans-serif';
    ctx.fillText("Near DHA Phase 5 & 6, Bedian Road, Lahore", 64, fTop + 44);

    ctx.direction = "rtl";
    ctx.textAlign = "left";
    ctx.fillStyle = "#5A1018";
    ctx.font = '600 14.5px "Cairo", system-ui, sans-serif';
    ctx.fillText("ڈی ایچ اے فیز 5 اور 6 کے پاس، بیدیاں روڈ، لاہور", 64, fTop + 70);

    ctx.direction = "ltr";
    ctx.fillStyle = "rgba(42,26,20,0.68)";
    ctx.font = '700 12px "Cairo", system-ui, sans-serif';
    ctx.fillText("+92 308 1488050  ·  masjid.umaribnalkhattab.com", 64, fTop + 96);

    // Real crisp QR code on right side (88x88 box with full 4-module white quiet zone)
    var qBoxSize = 88;
    var qBoxX = POSTER_W - 64 - qBoxSize;
    var qBoxY = fTop + 23;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(qBoxX, qBoxY, qBoxSize, qBoxSize);
    ctx.strokeStyle = "rgba(90,16,24,0.32)";
    ctx.lineWidth = 1;
    ctx.strokeRect(qBoxX + 0.5, qBoxY + 0.5, qBoxSize - 1, qBoxSize - 1);

    // Draw QR modules crisply with 10px white quiet zone (~4.3 modules)
    var pad = 10;
    var inner = qBoxSize - pad * 2;
    var mod = inner / qr.size;
    ctx.fillStyle = "#5A1018";
    for (var rr = 0; rr < qr.size; rr++) {
      for (var cc = 0; cc < qr.size; cc++) {
        if (qr.grid[rr][cc]) {
          ctx.fillRect(qBoxX + pad + cc * mod, qBoxY + pad + rr * mod, mod + 0.04, mod + 0.04);
        }
      }
    }

    // Caption next to QR
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(90,16,24,0.85)";
    ctx.font = '700 10px "Cairo", system-ui, sans-serif';
    spacedText(ctx, "SCAN TO", qBoxX - 12, qBoxY + 39, 1.2, "right");
    spacedText(ctx, "VISIT WEBSITE", qBoxX - 12, qBoxY + 54, 1.2, "right");

    return canvas;
  }

  /* ───────── Init ───────── */
  function init() {
    var frame = document.querySelector("[data-poster-frame]");
    var poster = document.querySelector("[data-poster]");
    if (!frame || !poster) return;

    var qr = makeQR(WEBSITE_URL);
    var data = getSchedule();
    populateDom(data, qr);
    updateScale(frame, poster);

    if (window.ResizeObserver) {
      new ResizeObserver(function () { updateScale(frame, poster); }).observe(frame);
    } else {
      window.addEventListener("resize", function () { updateScale(frame, poster); });
    }

    var dlBtn = document.querySelector("[data-download-png]");
    if (dlBtn) {
      dlBtn.addEventListener("click", async function () {
        if (dlBtn.disabled) return;
        dlBtn.disabled = true;
        var label = dlBtn.querySelector("span[data-lbl]");
        var oldTxt = label ? label.textContent : "";
        if (label) label.textContent = UR_PAGE ? "تیار ہو رہا ہے..." : "Preparing PNG…";
        try {
          var canvas = await renderPosterCanvas(data, qr);
          await new Promise(function (resolve, reject) {
            canvas.toBlob(function (blob) {
              if (!blob) { reject(new Error("Export failed")); return; }
              var url = URL.createObjectURL(blob);
              var a = document.createElement("a");
              a.href = url;
              a.download = "masjid-umar-jamaat-timings-" + data.fileDate + ".png";
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
              resolve();
            }, "image/png");
          });
          toast(UR_PAGE ? "پوسٹر ڈاؤن لوڈ ہو گیا" : "Poster downloaded (A4 · 300 DPI PNG)");
        } catch (err) {
          toast(UR_PAGE ? "ڈاؤن لوڈ میں مسئلہ آیا — پرنٹ / PDF استعمال کریں" : "Could not export PNG — please use Print / PDF");
        } finally {
          if (label) label.textContent = oldTxt;
          dlBtn.disabled = false;
        }
      });
    }

    var printBtn = document.querySelector("[data-print-pdf]");
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    var copyBtn = document.querySelector("[data-copy-poster-url]");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var url = window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            toast(UR_PAGE ? "لنک کاپی ہو گیا" : "Page link copied");
          }).catch(function () {
            toast(url);
          });
        } else {
          toast(url);
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
