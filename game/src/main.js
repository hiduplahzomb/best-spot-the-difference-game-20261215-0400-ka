'use strict';
/* ALMOST — Six Plates, Fifty-Four Differences.
   A collector's atlas of spot-the-difference plates. Every scene is drawn
   procedurally on canvas; the two panels are pre-rendered per scene and the
   differences are data, so both panels share identical seeded scatter. */
(function () {
  var W = 1280, H = 720, PW = 612, PH = 520, PY = 84;
  var PX = [16, 652];
  var TAU = Math.PI * 2;
  var SERIF = 'Georgia, "Times New Roman", serif';
  var SANS = '"Helvetica Neue", Arial, sans-serif';
  var GOLD = '#d9a441', CREAM = '#f3e9d2', INK = '#12161f';

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  /* ---------- small drawing helpers ---------- */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function ring(c, x, y, r, col, w) { c.strokeStyle = col; c.lineWidth = w || 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
  function ell(c, x, y, rx, ry, col, rot) {
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fill();
  }
  function line(c, x1, y1, x2, y2, col, w) {
    c.strokeStyle = col; c.lineWidth = w || 2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function poly(c, pts, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath(); c.fill();
  }
  function rrect(c, x, y, w, h, r, col) {
    c.fillStyle = col; c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill();
  }
  function txt(c, s, x, y, font, col, align) {
    c.fillStyle = col; c.font = font; c.textAlign = align || 'center'; c.textBaseline = 'middle';
    c.fillText(s, x, y);
  }
  function vgrad(c, x, y, w, h, stops) {
    var g = c.createLinearGradient(x, y, x, y + h);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  function glow(c, x, y, r, col) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  function shadow(c, x, y, rx, ry) { ell(c, x, y, rx, ry, 'rgba(10,12,20,0.28)'); }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length) % arr.length]; }

  function pine(c, x, y, s, col, snow) {
    rect(c, x - 3 * s, y - 14 * s, 6 * s, 16 * s, '#4a3220');
    var tiers = [[46, 0], [36, -34], [25, -64]];
    for (var i = 0; i < 3; i++) {
      var w = tiers[i][0] * s, ty = y + tiers[i][1] * s;
      poly(c, [[x - w, ty], [x + w, ty], [x, ty - 52 * s]], col);
      if (snow) {
        poly(c, [[x - w * 0.55, ty - 20 * s], [x + w * 0.55, ty - 20 * s], [x, ty - 52 * s]], 'rgba(240,246,255,0.85)');
      }
    }
  }
  function roundTree(c, x, y, s, cols, r) {
    line(c, x, y, x - 4 * s, y - 62 * s, '#5a3d24', 9 * s);
    line(c, x - 2 * s, y - 44 * s, x - 34 * s, y - 78 * s, '#5a3d24', 5 * s);
    line(c, x - 2 * s, y - 50 * s, x + 32 * s, y - 84 * s, '#5a3d24', 5 * s);
    var blobs = [[0, -108, 52], [-42, -86, 36], [42, -88, 38], [-18, -128, 34], [24, -126, 32], [0, -82, 40]];
    for (var i = 0; i < blobs.length; i++) {
      circ(c, x + blobs[i][0] * s, y + blobs[i][1] * s, blobs[i][2] * s, cols[i % cols.length]);
    }
    for (var j = 0; j < 26; j++) {
      var a = r() * TAU, d = r() * 58 * s;
      circ(c, x + Math.cos(a) * d, y - 104 * s + Math.sin(a) * d * 0.72, 3.4 * s, pick(r, cols));
    }
  }
  function clockFace(c, x, y, r, hour, min, face, rim) {
    circ(c, x, y, r, rim); circ(c, x, y, r * 0.86, face);
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * TAU;
      line(c, x + Math.sin(a) * r * 0.7, y - Math.cos(a) * r * 0.7,
              x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8, '#3a3f4a', Math.max(1.4, r * 0.045));
    }
    var ha = ((hour % 12) + min / 60) / 12 * TAU, ma = min / 60 * TAU;
    line(c, x, y, x + Math.sin(ha) * r * 0.46, y - Math.cos(ha) * r * 0.46, '#23272f', Math.max(2, r * 0.09));
    line(c, x, y, x + Math.sin(ma) * r * 0.68, y - Math.cos(ma) * r * 0.68, '#23272f', Math.max(1.6, r * 0.06));
    circ(c, x, y, Math.max(2, r * 0.09), '#8a5a1d');
  }
  function gear(c, x, y, r, teeth, col, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.fillStyle = col;
    for (var i = 0; i < teeth; i++) {
      c.save(); c.rotate(i / teeth * TAU); c.fillRect(-r * 0.14, -r * 1.18, r * 0.28, r * 0.34); c.restore();
    }
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.fillStyle = 'rgba(18,30,36,0.92)';
    c.beginPath(); c.arc(0, 0, r * 0.34, 0, TAU); c.fill();
    for (var j = 0; j < 4; j++) {
      var a = j / 4 * TAU + 0.4;
      c.beginPath(); c.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.17, 0, TAU); c.fill();
    }
    c.restore();
  }
  function fishShape(c, x, y, s, col, dir) {
    c.save(); c.translate(x, y); c.scale(dir || 1, 1);
    ell(c, 0, 0, 17 * s, 8 * s, col);
    poly(c, [[-14 * s, 0], [-26 * s, -9 * s], [-26 * s, 9 * s]], col);
    poly(c, [[-2 * s, -6 * s], [5 * s, -13 * s], [8 * s, -5 * s]], col);
    circ(c, 9 * s, -2 * s, 2 * s, '#10202e');
    c.restore();
  }
  function gull(c, x, y, s, col) {
    c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round';
    c.beginPath(); c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  }
  function person(c, x, y, s, skin, shirt, pants, hair) {
    line(c, x, y - 34 * s, x - 9 * s, y, pants, 6 * s);
    line(c, x, y - 34 * s, x + 9 * s, y, pants, 6 * s);
    poly(c, [[x - 11 * s, y - 66 * s], [x + 11 * s, y - 66 * s], [x + 8 * s, y - 32 * s], [x - 8 * s, y - 32 * s]], shirt);
    line(c, x - 10 * s, y - 62 * s, x - 19 * s, y - 40 * s, shirt, 5.5 * s);
    line(c, x + 10 * s, y - 62 * s, x + 19 * s, y - 44 * s, shirt, 5.5 * s);
    circ(c, x, y - 76 * s, 10 * s, skin);
    c.fillStyle = hair; c.beginPath(); c.arc(x, y - 79 * s, 10 * s, Math.PI, TAU); c.fill();
  }

  /* ---------- scene catalogue: 6 plates x 9 differences ---------- */
  function D(x, y, r, label) { return { x: x, y: y, r: r, label: label }; }
  var SCENES = [
    { numeral: 'I', name: 'KESTREL HARBOR', sub: '6:47 PM', time: 240, diffs: [
      D(238, 318, 38, 'The sail number changes from 7 to 9'),
      D(447, 415, 40, 'The fishing boat hull turns crimson'),
      D(330, 92, 36, 'One festoon bulb has gone dark'),
      D(120, 465, 40, 'The fish price rises from 12 to 15'),
      D(405, 105, 36, 'A gull is missing over the sun'),
      D(535, 448, 38, 'The top crate on the stack is gone'),
      D(78, 150, 38, 'The lighthouse lamp is unlit'),
      D(552, 225, 38, 'The clock tower shows a different hour'),
      D(297, 400, 36, 'The market stall flag has vanished')
    ]},
    { numeral: 'II', name: 'PINEFALL CABIN', sub: 'First Snow', time: 228, diffs: [
      D(520, 82, 40, 'The full moon becomes a crescent'),
      D(320, 335, 38, 'The cabin window goes dark'),
      D(130, 362, 36, 'The snowman scarf changes colour'),
      D(540, 318, 38, 'The deer loses an antler'),
      D(350, 468, 38, 'The sled is painted blue'),
      D(212, 435, 36, 'A log is missing from the woodpile'),
      D(255, 492, 36, 'One footprint in the snow is gone'),
      D(70, 205, 36, 'The star on the tall pine is missing'),
      D(405, 172, 38, 'A puff of chimney smoke has vanished')
    ]},
    { numeral: 'III', name: 'MARIGOLD PARK', sub: 'Late October', time: 216, diffs: [
      D(470, 95, 38, 'The kite changes colour'),
      D(180, 458, 38, 'A duck is missing from the pond'),
      D(535, 205, 38, 'One balloon has floated away'),
      D(140, 375, 38, 'The park bench is repainted'),
      D(350, 310, 36, 'One fountain arc has stopped'),
      D(70, 255, 36, 'The park lamp is unlit'),
      D(430, 302, 36, 'The bird on the statue is gone'),
      D(560, 428, 40, 'The bicycle basket flowers change colour'),
      D(150, 185, 40, 'The fruit cluster on the tree is gone')
    ]},
    { numeral: 'IV', name: 'CAFÉ LUMIÈRE', sub: 'Morning Service', time: 204, diffs: [
      D(365, 137, 36, 'The croissant price changes on the menu'),
      D(380, 72, 36, 'The middle pendant lamp is off'),
      D(90, 428, 38, 'The cat collar changes colour'),
      D(505, 128, 36, 'A jar is missing from the shelf'),
      D(300, 425, 38, 'A croissant is missing from the case'),
      D(520, 245, 38, 'The wall clock shows a different time'),
      D(150, 285, 36, 'The window plant flowers change colour'),
      D(105, 215, 38, 'The window sign reads differently'),
      D(475, 348, 36, 'The cup on the counter changes colour')
    ]},
    { numeral: 'V', name: "THE CLOCKMAKER'S BENCH", sub: 'After Hours', time: 192, diffs: [
      D(306, 155, 44, 'The great clock shows a different minute'),
      D(535, 115, 40, 'One clock face turns burgundy'),
      D(225, 300, 38, 'A brass gear is missing from the wall'),
      D(140, 322, 38, 'A circle is missing from the blueprint'),
      D(486, 370, 38, 'The bench lamp is switched off'),
      D(552, 284, 38, 'The owl has closed its eyes'),
      D(420, 305, 36, 'The hanging key is gone'),
      D(240, 394, 36, 'The red screwdriver is missing'),
      D(385, 458, 36, 'The pocket watch turns silver')
    ]},
    { numeral: 'VI', name: 'CORALGLASS REEF', sub: 'Below the Light', time: 180, diffs: [
      D(305, 215, 42, 'A spot on the turtle shell is gone'),
      D(150, 150, 36, 'One fish in the school changes colour'),
      D(445, 438, 38, 'The red gem is missing from the chest'),
      D(105, 468, 38, 'The pearl is missing from the clam'),
      D(545, 482, 36, 'The starfish changes colour'),
      D(482, 175, 36, 'A large bubble has vanished'),
      D(205, 440, 38, 'The anemone changes colour'),
      D(62, 345, 38, 'A strand of seaweed is shorter'),
      D(365, 355, 36, 'The seahorse changes colour')
    ]}
  ];

  /* ================= PLATE I — Kestrel Harbor ================= */
  function paintHarbor(c, v) {
    var r = rng(1101), i, x, y;
    var stars = [], spark = [], clouds = [];
    for (i = 0; i < 60; i++) stars.push([r() * PW, r() * 130, 0.6 + r() * 1.4]);
    for (i = 0; i < 90; i++) spark.push([r() * PW, 345 + r() * 120, 6 + r() * 26]);
    for (i = 0; i < 7; i++) clouds.push([40 + r() * 540, 46 + r() * 120, 0.7 + r() * 0.9]);
    vgrad(c, 0, 0, PW, 350, [[0, '#1d2a52'], [0.45, '#6e3d5e'], [0.78, '#c65f4a'], [1, '#f2a65a']]);
    for (i = 0; i < stars.length; i++) circ(c, stars[i][0], stars[i][1], stars[i][2], 'rgba(255,244,214,0.75)');
    glow(c, 470, 150, 120, 'rgba(255,190,90,0.55)');
    circ(c, 470, 150, 38, '#ffd98a'); circ(c, 470, 150, 31, '#ffe9b0');
    for (i = 0; i < clouds.length; i++) {
      var cl = clouds[i];
      ell(c, cl[0], cl[1], 52 * cl[2], 13 * cl[2], 'rgba(70,44,84,0.75)');
      ell(c, cl[0] + 26 * cl[2], cl[1] - 8 * cl[2], 34 * cl[2], 11 * cl[2], 'rgba(96,54,92,0.7)');
      ell(c, cl[0] - 6 * cl[2], cl[1] + 7 * cl[2], 44 * cl[2], 8 * cl[2], 'rgba(240,150,110,0.5)');
    }
    poly(c, [[0, 318], [90, 272], [190, 306], [300, 282], [420, 312], [612, 288], [612, 350], [0, 350]], '#3c3358');
    /* gulls */
    gull(c, 150, 96, 1, '#2b2340'); gull(c, 196, 128, 0.8, '#2b2340'); gull(c, 330, 160, 0.9, '#3a2c4a');
    if (v === 0) gull(c, 405, 105, 1.15, '#241c38'); /* diff 5 */
    gull(c, 548, 84, 0.85, '#2b2340');
    /* lighthouse */
    poly(c, [[38, 352], [118, 352], [100, 322], [56, 322]], '#2e2a44');
    var bands = ['#e8e0cc', '#c1443c', '#e8e0cc', '#c1443c', '#e8e0cc'];
    for (i = 0; i < 5; i++) {
      var bw = 30 - i * 2.4, by = 330 - i * 33;
      poly(c, [[78 - bw, by], [78 + bw, by], [78 + bw - 2.4, by - 33], [78 - bw + 2.4, by - 33]], bands[i]);
    }
    rect(c, 58, 158, 40, 8, '#2b2340');
    if (v === 0) { /* diff 7: lamp lit + beam */
      poly(c, [[86, 142], [300, 104], [300, 168], [86, 156]], 'rgba(255,220,140,0.20)');
      glow(c, 78, 148, 44, 'rgba(255,214,110,0.8)');
      rect(c, 64, 132, 28, 27, '#ffd76e');
    } else {
      rect(c, 64, 132, 28, 27, '#39415a');
    }
    line(c, 71, 132, 71, 159, '#2b2340', 3); line(c, 85, 132, 85, 159, '#2b2340', 3);
    rect(c, 62, 130, 32, 4, '#2b2340');
    poly(c, [[58, 130], [98, 130], [78, 108]], '#8e3230');
    circ(c, 78, 106, 4, '#2b2340');
    rect(c, 71, 268, 14, 24, '#3a2c22');
    /* clock tower */
    rect(c, 524, 196, 56, 148, '#57406b'); rect(c, 524, 196, 56, 10, '#46345a');
    for (i = 0; i < 3; i++) rect(c, 536 + (i % 2) * 20, 282 + i * 20, 11, 15, '#ffd98a');
    poly(c, [[516, 196], [588, 196], [552, 158]], '#33284e');
    line(c, 552, 158, 552, 140, '#33284e', 3); circ(c, 552, 137, 4, GOLD);
    clockFace(c, 552, 225, 21, v === 0 ? 6 : 7, 47, '#f3e9d2', '#2b2340'); /* diff 8 */
    /* sea */
    vgrad(c, 0, 338, PW, 182, [[0, '#7a4a63'], [0.25, '#33506e'], [1, '#16283f']]);
    for (i = 0; i < spark.length; i++) {
      var sp = spark[i], near = Math.max(0, 1 - Math.abs(sp[0] - 470) / 220);
      line(c, sp[0], sp[1], sp[0] + sp[2], sp[1], near > 0.45 ? 'rgba(255,205,120,0.75)' : 'rgba(190,220,235,0.4)', 2.4);
    }
    /* festoon string lights */
    line(c, 120, 58, 120, 250, '#241c38', 4); line(c, 492, 58, 492, 250, '#241c38', 4);
    c.strokeStyle = 'rgba(20,16,34,0.9)'; c.lineWidth = 2; c.beginPath();
    for (i = 0; i <= 40; i++) {
      var t = i / 40, qx = (1 - t) * (1 - t) * 120 + 2 * t * (1 - t) * 306 + t * t * 492;
      var qy = (1 - t) * (1 - t) * 58 + 2 * t * (1 - t) * 128 + t * t * 58;
      if (i === 0) c.moveTo(qx, qy); else c.lineTo(qx, qy);
    }
    c.stroke();
    var bulbCols = ['#ffd76e', '#ff9d6e', '#ffe9b0', '#ff7d6e'];
    var ts = [0.06, 0.16, 0.26, 0.36, 0.46, 0.57, 0.66, 0.76, 0.86, 0.95];
    for (i = 0; i < ts.length; i++) {
      t = ts[i];
      qx = (1 - t) * (1 - t) * 120 + 2 * t * (1 - t) * 306 + t * t * 492;
      qy = (1 - t) * (1 - t) * 58 + 2 * t * (1 - t) * 128 + t * t * 58;
      line(c, qx, qy, qx, qy + 7, '#241c38', 2);
      if (i === 5 && v === 1) { circ(c, qx, qy + 13, 6, '#3d4356'); } /* diff 3 */
      else { glow(c, qx, qy + 13, 20, 'rgba(255,205,110,0.55)'); circ(c, qx, qy + 13, 6, bulbCols[i % 4]); }
    }
    /* sailboat */
    shadow(c, 218, 422, 78, 9);
    line(c, 215, 238, 215, 392, '#3a2a1c', 4);
    poly(c, [[221, 248], [221, 378], [278, 378]], '#f3e9d2');
    poly(c, [[209, 262], [209, 378], [158, 378]], '#e4d3ae');
    poly(c, [[221, 248], [278, 378], [221, 378]], 'rgba(190,150,90,0.25)');
    txt(c, v === 0 ? '7' : '9', 238, 318, '700 36px ' + SERIF, '#27405e'); /* diff 1 */
    poly(c, [[146, 386], [290, 386], [268, 416], [168, 416]], '#6e4526');
    rect(c, 146, 380, 144, 8, '#8a5a33');
    circ(c, 196, 400, 6, '#ffd76e'); circ(c, 226, 400, 6, '#ffd76e'); circ(c, 256, 400, 6, '#ffd76e');
    poly(c, [[215, 238], [243, 246], [215, 254]], '#c1443c');
    /* fishing boat */
    shadow(c, 447, 440, 72, 8);
    line(c, 447, 316, 447, 402, '#3a2a1c', 4);
    poly(c, [[453, 326], [453, 396], [496, 396]], '#e8ddc2');
    rect(c, 402, 368, 52, 34, '#e8e0cc'); rect(c, 412, 376, 14, 14, '#ffd76e'); rect(c, 432, 376, 14, 14, '#33506e');
    poly(c, [[398, 402], [506, 402], [488, 430], [416, 430]], v === 0 ? '#1f7a72' : '#b03040'); /* diff 2 */
    rect(c, 398, 396, 108, 8, '#5a3d24');
    glow(c, 500, 392, 18, 'rgba(255,205,110,0.6)'); circ(c, 500, 392, 5, '#ffd76e');
    /* small rowboat far left */
    poly(c, [[16, 392], [84, 392], [72, 408], [28, 408]], '#4a5a7a');
    line(c, 50, 392, 50, 366, '#3a2a1c', 3); poly(c, [[53, 368], [53, 390], [76, 390]], '#d8c9a4');
    /* dock */
    rect(c, 0, 452, PW, 68, '#4a3421');
    for (i = 0; i < 16; i++) line(c, i * 40, 452, i * 40, 520, 'rgba(20,12,6,0.55)', 3);
    rect(c, 0, 452, PW, 7, '#6e4e2e');
    for (i = 0; i < 6; i++) rect(c, 26 + i * 108, 440, 12, 30, '#3a2817');
    /* market stall */
    rect(c, 240, 448, 118, 58, '#7a4a2a');
    for (i = 0; i < 5; i++) line(c, 240, 460 + i * 11, 358, 460 + i * 11, 'rgba(30,18,8,0.4)', 2);
    line(c, 248, 448, 248, 404, '#3a2817', 5); line(c, 350, 448, 350, 404, '#3a2817', 5);
    for (i = 0; i < 7; i++) {
      poly(c, [[232 + i * 19, 428], [251 + i * 19, 428], [244 + i * 19, 402], [239 + i * 19, 402]],
        i % 2 ? '#f3e9d2' : '#c1443c');
    }
    if (v === 0) { line(c, 297, 402, 297, 380, '#3a2817', 3); poly(c, [[297, 380], [326, 388], [297, 397]], GOLD); } /* diff 9 */
    for (i = 0; i < 6; i++) { ell(c, 262 + i * 16, 442, 8, 5, pick(r, ['#e8873a', '#d9a441', '#b03040', '#7a9a4a'])); }
    person(c, 322, 448, 0.62, '#c98a5e', '#27405e', '#33284e', '#241c14');
    /* price board */
    poly(c, [[66, 502], [92, 428], [150, 428], [176, 502]], '#2e4a44');
    poly(c, [[76, 494], [98, 436], [144, 436], [166, 494]], '#f3e9d2');
    txt(c, 'FRESH FISH', 121, 452, '700 10.5px ' + SANS, '#2e4a44');
    txt(c, v === 0 ? '12' : '15', 121, 478, '700 30px ' + SERIF, '#b03040'); /* diff 4 */
    /* crates + barrels */
    function crate(cx, cy, s) {
      rect(c, cx, cy, s, s, '#9a6c3a'); rect(c, cx, cy, s, 6, '#7a5228');
      line(c, cx, cy, cx + s, cy + s, 'rgba(60,38,16,0.6)', 3);
      line(c, cx + s, cy, cx, cy + s, 'rgba(60,38,16,0.6)', 3);
      ring(c, cx + s / 2, cy + s / 2, s * 0.3, 'rgba(60,38,16,0.35)', 2);
    }
    crate(492, 462, 44); crate(538, 462, 44);
    if (v === 0) crate(515, 420, 42); /* diff 6 */
    ell(c, 452, 486, 17, 24, '#6e4e2e'); ell(c, 452, 464, 17, 6, '#8a6238');
    line(c, 436, 476, 468, 476, '#3a2817', 3); line(c, 436, 494, 468, 494, '#3a2817', 3);
    ell(c, 196, 492, 20, 8, 'rgba(216,201,164,0.8)'); ell(c, 196, 492, 12, 5, 'rgba(160,140,100,0.8)');
    glow(c, 386, 446, 26, 'rgba(255,205,110,0.5)');
    rect(c, 379, 432, 14, 20, '#2b2340'); rect(c, 382, 436, 8, 12, '#ffd76e');
    x = 30; y = 500;
    txt(c, 'KESTREL FISH MARKET', 448, 505, '700 11px ' + SANS, 'rgba(243,233,210,0.55)', 'left');
  }

  /* ================= PLATE II — Pinefall Cabin ================= */
  function paintCabin(c, v) {
    var r = rng(2202), i;
    var stars = [], trees = [], spark = [];
    for (i = 0; i < 110; i++) stars.push([r() * PW, r() * 240, 0.6 + r() * 1.6]);
    for (i = 0; i < 14; i++) trees.push([16 + r() * 580, 330 + r() * 60, 0.55 + r() * 0.75]);
    for (i = 0; i < 70; i++) spark.push([r() * PW, 400 + r() * 112]);
    vgrad(c, 0, 0, PW, 380, [[0, '#101c3d'], [0.6, '#27406e'], [1, '#5a7aa8']]);
    for (i = 0; i < stars.length; i++) circ(c, stars[i][0], stars[i][1], stars[i][2], 'rgba(240,246,255,0.9)');
    glow(c, 520, 82, 84, 'rgba(220,232,255,0.5)');
    if (v === 0) { /* diff 1: full moon */
      circ(c, 520, 82, 34, '#eef2fa');
      circ(c, 508, 72, 6, '#ccd6e8'); circ(c, 532, 94, 8, '#ccd6e8'); circ(c, 526, 66, 4, '#d8e0f0');
    } else { /* crescent */
      c.fillStyle = '#eef2fa'; c.beginPath();
      c.arc(520, 82, 34, 0, TAU); c.arc(538, 74, 30, 0, TAU);
      c.fill('evenodd');
    }
    poly(c, [[0, 330], [110, 196], [210, 318], [320, 210], [440, 322], [540, 232], [612, 320], [612, 400], [0, 400]], '#33507e');
    poly(c, [[86, 232], [110, 196], [136, 234], [120, 226], [110, 240], [98, 224]], '#e8f0fa');
    poly(c, [[294, 244], [320, 210], [348, 246], [330, 236], [318, 252], [306, 234]], '#e8f0fa');
    poly(c, [[516, 262], [540, 232], [566, 264], [548, 254], [538, 268], [528, 252]], '#dfeaf8');
    for (i = 0; i < trees.length; i++) {
      if (trees[i][0] > 225 && trees[i][0] < 455) continue;
      pine(c, trees[i][0], trees[i][1], trees[i][2], '#1e4038', true);
    }
    vgrad(c, 0, 372, PW, 148, [[0, '#eef4fc'], [1, '#c9d9ee']]);
    ell(c, 120, 440, 170, 34, 'rgba(255,255,255,0.65)');
    ell(c, 500, 468, 180, 40, 'rgba(255,255,255,0.55)');
    for (i = 0; i < spark.length; i++) circ(c, spark[i][0], spark[i][1], 1.6, 'rgba(255,255,255,0.95)');
    /* tall hero pine + star */
    pine(c, 70, 392, 1.55, '#17382f', true);
    if (v === 0) { /* diff 8 */
      glow(c, 70, 205, 30, 'rgba(255,214,110,0.75)');
      c.fillStyle = GOLD; c.beginPath();
      for (i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 6 : 14;
        var sx = 70 + Math.cos(a) * rad, sy = 205 + Math.sin(a) * rad;
        if (i === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
      }
      c.closePath(); c.fill();
      var orn = ['#c1443c', '#d9a441', '#7ab8d9', '#c1443c', '#d9a441'];
      for (i = 0; i < 5; i++) circ(c, 70 + (i - 2) * 17, 262 + Math.abs(i - 2) * -14 + (i % 2) * 26, 5, orn[i]);
    }
    pine(c, 150, 398, 1.05, '#1e4038', true);
    pine(c, 566, 402, 1.25, '#17382f', true);
    /* fence */
    for (i = 0; i < 9; i++) {
      var fx = 452 + i * 19;
      rect(c, fx, 392 - (i % 2) * 3, 7, 34, '#6e4e2e');
      poly(c, [[fx, 392 - (i % 2) * 3], [fx + 7, 392 - (i % 2) * 3], [fx + 3.5, 384 - (i % 2) * 3]], '#8a6238');
    }
    line(c, 450, 404, 612, 400, '#6e4e2e', 5); line(c, 450, 418, 612, 414, '#6e4e2e', 5);
    /* cabin */
    shadow(c, 340, 452, 128, 13);
    rect(c, 252, 318, 176, 128, '#7a5230');
    for (i = 0; i < 8; i++) line(c, 252, 334 + i * 15, 428, 334 + i * 15, 'rgba(40,24,10,0.5)', 3);
    for (i = 0; i < 7; i++) circ(c, 268 + (i % 3) * 64, 342 + i * 15, 3, 'rgba(40,24,10,0.55)');
    poly(c, [[232, 322], [448, 322], [340, 238]], '#5a3a20');
    poly(c, [[232, 322], [448, 322], [428, 306], [340, 244], [252, 306]], '#eef4fc');
    poly(c, [[306, 280], [340, 252], [376, 280], [340, 268]], 'rgba(201,217,238,0.8)');
    rect(c, 374, 206, 24, 52, '#8a4a3a');
    for (i = 0; i < 4; i++) line(c, 374, 218 + i * 11, 398, 218 + i * 11, 'rgba(40,20,14,0.5)', 2);
    rect(c, 370, 200, 32, 9, '#eef4fc');
    /* chimney smoke */
    ell(c, 388, 192, 11, 8, 'rgba(230,238,248,0.85)');
    if (v === 0) { /* diff 9 */
      ell(c, 402, 174, 16, 12, 'rgba(230,238,248,0.8)');
      ell(c, 420, 152, 21, 15, 'rgba(230,238,248,0.65)');
      ell(c, 442, 132, 26, 18, 'rgba(230,238,248,0.45)');
    } else {
      ell(c, 430, 146, 18, 13, 'rgba(230,238,248,0.5)');
    }
    /* window + door */
    if (v === 0) glow(c, 320, 360, 58, 'rgba(255,196,92,0.65)'); /* diff 2 */
    rect(c, 292, 330, 56, 56, '#4a3220');
    rect(c, 297, 335, 46, 46, v === 0 ? '#ffd76e' : '#22345a');
    if (v === 0) { poly(c, [[297, 381], [320, 352], [343, 381]], 'rgba(180,110,40,0.45)'); }
    line(c, 320, 335, 320, 381, '#4a3220', 4); line(c, 297, 358, 343, 358, '#4a3220', 4);
    rect(c, 288, 386, 64, 7, '#eef4fc');
    rect(c, 376, 342, 42, 104, '#5a3a20');
    line(c, 397, 342, 397, 446, 'rgba(30,18,8,0.6)', 3);
    ring(c, 397, 372, 15, '#2e5a3a', 7);
    for (i = 0; i < 6; i++) circ(c, 397 + Math.cos(i) * 15, 372 + Math.sin(i * 2.4) * 15, 3.4, '#c1443c');
    circ(c, 410, 398, 4, GOLD);
    rect(c, 368, 446, 58, 8, '#8a6238');
    glow(c, 262, 330, 26, 'rgba(255,205,110,0.55)');
    rect(c, 256, 318, 12, 18, '#2b2340'); rect(c, 259, 322, 6, 10, '#ffd76e');
    /* woodpile */
    for (var row = 0; row < 3; row++) {
      for (var colI = 0; colI < 4; colI++) {
        if (v === 1 && row === 0 && colI === 2) continue; /* diff 6 */
        var lx = 188 + colI * 17 + (row % 2) * 6, ly = 432 + row * 16;
        circ(c, lx, ly, 8.5, '#a87a48'); ring(c, lx, ly, 5, '#7a5228', 2); circ(c, lx, ly, 1.8, '#5a3a20');
      }
    }
    poly(c, [[176, 424], [252, 424], [238, 410], [190, 410]], '#eef4fc');
    /* snowman */
    shadow(c, 130, 466, 46, 8);
    circ(c, 130, 432, 34, '#f6f9fd'); circ(c, 130, 386, 25, '#f6f9fd'); circ(c, 130, 348, 18, '#f6f9fd');
    ell(c, 118, 424, 14, 20, 'rgba(180,200,228,0.5)');
    line(c, 108, 388, 76, 366, '#5a3a20', 4); line(c, 84, 372, 74, 356, '#5a3a20', 3);
    line(c, 152, 388, 184, 364, '#5a3a20', 4); line(c, 176, 370, 188, 354, '#5a3a20', 3);
    rect(c, 112, 330, 36, 7, '#23272f'); rect(c, 118, 306, 24, 26, '#23272f');
    rect(c, 118, 326, 24, 6, '#c1443c');
    circ(c, 124, 346, 2.6, '#23272f'); circ(c, 137, 346, 2.6, '#23272f');
    poly(c, [[130, 350], [152, 355], [130, 358]], '#e8873a');
    circ(c, 130, 382, 3.4, '#23272f'); circ(c, 130, 398, 3.4, '#23272f'); circ(c, 130, 430, 3.8, '#23272f');
    var scarf = v === 0 ? '#c1443c' : '#1f7a72'; /* diff 3 */
    ell(c, 130, 364, 19, 7, scarf);
    rect(c, 140, 366, 11, 30, scarf);
    line(c, 140, 392, 151, 392, 'rgba(0,0,0,0.3)', 3);
    /* deer */
    shadow(c, 508, 452, 52, 8);
    ell(c, 500, 398, 42, 24, '#8a5f3a');
    ell(c, 486, 404, 30, 16, '#a87a4e');
    line(c, 472, 414, 466, 450, '#7a5230', 7); line(c, 492, 418, 490, 450, '#7a5230', 7);
    line(c, 522, 416, 528, 450, '#7a5230', 7); line(c, 538, 410, 546, 448, '#7a5230', 7);
    poly(c, [[528, 386], [548, 348], [562, 356], [544, 398]], '#8a5f3a');
    ell(c, 556, 348, 15, 10, '#9a6c42', 0.5);
    circ(c, 566, 354, 4, '#33241a'); circ(c, 552, 344, 3, '#1c1410');
    ell(c, 542, 336, 9, 4.5, '#7a5230', -0.6);
    circ(c, 458, 388, 9, '#eef4fc');
    for (i = 0; i < 5; i++) circ(c, 482 + i * 13, 392 + (i % 2) * 10, 3.6, 'rgba(246,249,253,0.8)');
    /* antlers: diff 4 — far antler missing in ALMOST */
    c.strokeStyle = '#5a4028'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(548, 338); c.quadraticCurveTo(540, 314, 526, 306); c.stroke();
    line(c, 540, 322, 528, 320, '#5a4028', 2.6); line(c, 534, 313, 524, 306, '#5a4028', 2.6);
    if (v === 0) {
      c.beginPath(); c.moveTo(556, 336); c.quadraticCurveTo(556, 310, 544, 300); c.stroke();
      line(c, 554, 320, 544, 314, '#5a4028', 2.6); line(c, 550, 308, 540, 300, '#5a4028', 2.6);
    }
    /* sled */
    shadow(c, 350, 492, 62, 7);
    var sledCol = v === 0 ? '#b03040' : '#2a5a9a'; /* diff 5 */
    for (i = 0; i < 4; i++) rect(c, 306 + i * 4, 456 + i * 7, 92, 6, sledCol);
    line(c, 302, 488, 402, 488, '#5a3a20', 5);
    c.strokeStyle = '#5a3a20'; c.lineWidth = 5; c.beginPath();
    c.arc(402, 480, 10, -0.4, Math.PI * 0.9); c.stroke();
    line(c, 318, 462, 314, 488, '#5a3a20', 4); line(c, 386, 462, 390, 488, '#5a3a20', 4);
    rect(c, 330, 436, 40, 22, '#d9a441'); rect(c, 346, 436, 8, 22, '#b03040');
    line(c, 306, 470, 282, 486, '#8a4a3a', 3);
    /* footprints from door */
    var prints = [[392, 462], [368, 472], [342, 480], [316, 488], [290, 496]];
    for (i = 0; i < prints.length; i++) {
      ell(c, prints[i][0], prints[i][1], 7, 4, 'rgba(150,175,210,0.75)', 0.5);
      ell(c, prints[i][0] - 12, prints[i][1] + 6, 7, 4, 'rgba(150,175,210,0.75)', 0.5);
    }
    if (v === 0) ell(c, 255, 492, 8, 4.5, 'rgba(150,175,210,0.85)', 0.5); /* diff 7 */
    /* rabbit + lantern post */
    ell(c, 452, 478, 15, 10, '#dfe8f4'); circ(c, 466, 470, 8, '#dfe8f4');
    ell(c, 462, 452, 4, 13, '#dfe8f4', -0.2); ell(c, 470, 452, 4, 13, '#eef4fc', 0.25);
    circ(c, 468, 469, 1.8, '#23272f');
    line(c, 36, 470, 36, 404, '#2b2340', 5);
    glow(c, 36, 396, 30, 'rgba(255,205,110,0.55)');
    rect(c, 27, 384, 18, 24, '#2b2340'); rect(c, 31, 388, 10, 15, '#ffd76e');
    poly(c, [[24, 384], [48, 384], [36, 372]], '#eef4fc');
  }

  /* ================= PLATE III — Marigold Park ================= */
  function paintPark(c, v) {
    var r = rng(3303), i;
    var leaves = [], flowers = [], grass = [];
    for (i = 0; i < 46; i++) leaves.push([r() * PW, 120 + r() * 360, r() * TAU]);
    for (i = 0; i < 60; i++) flowers.push([r() * PW, 380 + r() * 128]);
    for (i = 0; i < 70; i++) grass.push([r() * PW, 350 + r() * 160]);
    vgrad(c, 0, 0, PW, 340, [[0, '#7fb2d9'], [0.6, '#c8d9c8'], [1, '#f6d8a8']]);
    glow(c, 84, 66, 90, 'rgba(255,230,160,0.7)'); circ(c, 84, 66, 30, '#fff0bc');
    var cloudPos = [[210, 62], [360, 44], [520, 130], [130, 130]];
    for (i = 0; i < cloudPos.length; i++) {
      ell(c, cloudPos[i][0], cloudPos[i][1], 46, 14, 'rgba(255,252,244,0.92)');
      ell(c, cloudPos[i][0] + 28, cloudPos[i][1] - 9, 30, 12, 'rgba(255,252,244,0.92)');
      ell(c, cloudPos[i][0] - 30, cloudPos[i][1] + 4, 28, 10, 'rgba(255,244,224,0.9)');
    }
    /* distant rooftops */
    var roofs = [[0, 268, 70], [66, 248, 58], [470, 256, 66], [540, 240, 72]];
    for (i = 0; i < roofs.length; i++) {
      rect(c, roofs[i][0], roofs[i][1], roofs[i][2], 84, 'rgba(120,110,140,0.55)');
      poly(c, [[roofs[i][0] - 4, roofs[i][1]], [roofs[i][0] + roofs[i][2] + 4, roofs[i][1]],
               [roofs[i][0] + roofs[i][2] / 2, roofs[i][1] - 26]], 'rgba(90,76,110,0.6)');
      for (var wy = 0; wy < 3; wy++) for (var wx = 0; wx < 3; wx++)
        rect(c, roofs[i][0] + 10 + wx * 18, roofs[i][1] + 14 + wy * 22, 9, 12, 'rgba(255,230,170,0.65)');
    }
    vgrad(c, 0, 330, PW, 190, [[0, '#8aa84e'], [1, '#5e7a36']]);
    poly(c, [[252, 520], [330, 392], [386, 392], [452, 520]], '#d9c39a');
    poly(c, [[252, 520], [330, 392], [344, 392], [300, 520]], 'rgba(160,130,84,0.5)');
    for (i = 0; i < grass.length; i++) line(c, grass[i][0], grass[i][1], grass[i][0] + 3, grass[i][1] - 7, 'rgba(70,100,40,0.7)', 2);
    /* back trees */
    roundTree(c, 252, 352, 0.72, ['#d9762e', '#e8a13a', '#c65a2e'], r);
    roundTree(c, 392, 348, 0.66, ['#c65a2e', '#d9762e', '#e8c04a'], r);
    roundTree(c, 566, 356, 0.8, ['#e8a13a', '#c65a2e', '#d9762e'], r);
    /* hero tree + fruit */
    roundTree(c, 150, 392, 1.25, ['#d9762e', '#e8a13a', '#b84a2e', '#e8c04a'], r);
    if (v === 0) { /* diff 9 */
      var fruit = [[118, 168], [142, 150], [168, 166], [132, 192], [158, 196], [184, 188], [150, 176]];
      for (i = 0; i < fruit.length; i++) { circ(c, fruit[i][0], fruit[i][1], 7, '#b03040'); circ(c, fruit[i][0] - 2, fruit[i][1] - 2, 2.4, '#e88a8a'); }
    }
    shadow(c, 150, 402, 84, 11);
    /* kite */
    var kiteA = v === 0 ? '#1f7a72' : '#b03a8a', kiteB = v === 0 ? '#d9a441' : '#5a3a9a'; /* diff 1 */
    c.strokeStyle = 'rgba(60,50,40,0.65)'; c.lineWidth = 1.6; c.beginPath();
    c.moveTo(470, 128); c.quadraticCurveTo(430, 240, 452, 392); c.stroke();
    poly(c, [[470, 52], [502, 95], [470, 138], [438, 95]], kiteA);
    poly(c, [[470, 52], [502, 95], [470, 95]], kiteB);
    poly(c, [[470, 138], [438, 95], [470, 95]], kiteB);
    line(c, 470, 52, 470, 138, 'rgba(30,30,40,0.5)', 2); line(c, 438, 95, 502, 95, 'rgba(30,30,40,0.5)', 2);
    for (i = 0; i < 4; i++) {
      var kx = 470 - i * 7, ky = 146 + i * 17;
      poly(c, [[kx, ky], [kx - 10, ky - 5], [kx - 10, ky + 6]], i % 2 ? kiteB : kiteA);
      poly(c, [[kx, ky], [kx + 10, ky - 5], [kx + 10, ky + 6]], i % 2 ? kiteA : kiteB);
    }
    person(c, 452, 452, 0.78, '#8a5a3a', '#2a5a9a', '#3a3f4a', '#1c1410');
    /* lamp post */
    shadow(c, 70, 402, 26, 6);
    line(c, 70, 398, 70, 272, '#2e3a34', 6);
    poly(c, [[52, 398], [88, 398], [80, 380], [60, 380]], '#2e3a34');
    if (v === 0) glow(c, 70, 255, 42, 'rgba(255,214,110,0.75)'); /* diff 6 */
    poly(c, [[54, 272], [86, 272], [80, 240], [60, 240]], '#2e3a34');
    rect(c, 60, 244, 20, 24, v === 0 ? '#ffd76e' : '#46525e');
    poly(c, [[52, 240], [88, 240], [70, 224]], '#2e3a34'); circ(c, 70, 221, 4, GOLD);
    /* bench */
    shadow(c, 140, 414, 62, 7);
    var benchCol = v === 0 ? '#2e6a4a' : '#6a3a8a'; /* diff 4 */
    for (i = 0; i < 3; i++) rect(c, 88, 348 + i * 13, 104, 8, benchCol);
    rect(c, 84, 390, 112, 9, benchCol); rect(c, 84, 402, 112, 7, benchCol);
    line(c, 96, 348, 96, 414, '#2e3a34', 6); line(c, 184, 348, 184, 414, '#2e3a34', 6);
    line(c, 88, 384, 192, 384, '#2e3a34', 5);
    ell(c, 158, 384, 13, 8, '#d9a441'); rect(c, 150, 372, 17, 12, '#b03040');
    /* fountain */
    shadow(c, 306, 436, 104, 12);
    ell(c, 306, 420, 98, 26, '#8a94a4'); ell(c, 306, 414, 92, 22, '#aeb8c6');
    ell(c, 306, 413, 80, 17, '#5a9ab8');
    for (i = 0; i < 7; i++) line(c, 244 + i * 20, 410 + (i % 2) * 7, 262 + i * 20, 410 + (i % 2) * 7, 'rgba(230,246,255,0.8)', 2.4);
    poly(c, [[292, 414], [320, 414], [313, 344], [299, 344]], '#8a94a4');
    ell(c, 306, 342, 40, 11, '#aeb8c6'); ell(c, 306, 338, 34, 8, '#5a9ab8');
    poly(c, [[298, 338], [314, 338], [310, 300], [302, 300]], '#8a94a4');
    ell(c, 306, 298, 20, 6, '#aeb8c6');
    circ(c, 306, 286, 8, '#8a94a4'); poly(c, [[300, 282], [312, 282], [306, 266]], '#8a94a4');
    c.strokeStyle = 'rgba(150,205,235,0.9)'; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(300, 292); c.quadraticCurveTo(258, 322, 240, 406); c.stroke();
    c.beginPath(); c.moveTo(306, 268); c.quadraticCurveTo(292, 310, 282, 404); c.stroke();
    if (v === 0) { /* diff 5: right arc */
      c.beginPath(); c.moveTo(312, 292); c.quadraticCurveTo(354, 322, 372, 406); c.stroke();
    }
    c.beginPath(); c.moveTo(306, 268); c.quadraticCurveTo(322, 312, 330, 404); c.stroke();
    for (i = 0; i < 12; i++) circ(c, 252 + r() * 108, 398 + r() * 18, 2.2, 'rgba(240,250,255,0.9)');
    /* statue */
    shadow(c, 430, 430, 40, 7);
    rect(c, 402, 392, 56, 36, '#9aa2ae'); rect(c, 396, 384, 68, 10, '#7e8794');
    txt(c, 'EST. 1911', 430, 410, '700 10px ' + SANS, '#4a5260');
    poly(c, [[416, 384], [444, 384], [438, 330], [422, 330]], '#6e7a88');
    line(c, 424, 338, 402, 362, '#6e7a88', 9); line(c, 436, 338, 456, 316, '#6e7a88', 9);
    circ(c, 430, 318, 13, '#7e8a98');
    ell(c, 430, 306, 15, 6, '#6e7a88');
    if (v === 0) { /* diff 7: bird on statue */
      ell(c, 430, 296, 10, 7, '#3a6a9a'); circ(c, 439, 291, 5.5, '#3a6a9a');
      poly(c, [[444, 291], [452, 293], [444, 296]], '#d9a441');
      poly(c, [[421, 294], [410, 288], [420, 300]], '#2a4a72');
      circ(c, 441, 290, 1.6, '#10161f');
    }
    /* balloon seller */
    shadow(c, 535, 438, 36, 7);
    person(c, 535, 438, 0.95, '#c98a5e', '#b03040', '#27405e', '#33241a');
    line(c, 535, 372, 520, 262, 'rgba(60,50,40,0.7)', 1.6);
    line(c, 535, 372, 552, 268, 'rgba(60,50,40,0.7)', 1.6);
    line(c, 535, 372, 535, 248, 'rgba(60,50,40,0.7)', 1.6);
    var balloons = [[512, 246, '#b03040'], [556, 252, '#2a5a9a'], [528, 224, '#e8873a'], [552, 222, '#2e8a6a']];
    for (i = 0; i < balloons.length; i++) {
      ell(c, balloons[i][0], balloons[i][1], 19, 24, balloons[i][2]);
      ell(c, balloons[i][0] - 6, balloons[i][1] - 8, 6, 9, 'rgba(255,255,255,0.45)');
    }
    if (v === 0) { /* diff 3 */
      ell(c, 535, 196, 20, 25, '#d9a441');
      ell(c, 528, 187, 6, 9, 'rgba(255,255,255,0.5)');
    }
    /* pond + ducks */
    ell(c, 180, 470, 142, 44, '#4a8ab0'); ell(c, 180, 466, 132, 38, '#62a4c4');
    for (i = 0; i < 8; i++) line(c, 70 + i * 28, 452 + (i % 3) * 14, 92 + i * 28, 452 + (i % 3) * 14, 'rgba(235,248,255,0.75)', 2.4);
    for (i = 0; i < 10; i++) {
      var rx2 = 52 + i * 27;
      line(c, rx2, 438, rx2 - 3, 414 - (i % 3) * 6, '#4a7a3a', 3.4);
      ell(c, rx2 - 3, 410 - (i % 3) * 6, 4, 9, '#7a5a34');
    }
    function duck(x, y, s, flip) {
      c.save(); c.translate(x, y); c.scale(flip * s, s);
      ell(c, 0, 0, 20, 11, '#f2ead8');
      poly(c, [[-16, -4], [-28, -13], [-24, 2]], '#e0d2b2');
      ell(c, 2, -3, 12, 6, '#c9b896');
      circ(c, 17, -11, 8, '#2e7a5a');
      poly(c, [[24, -12], [34, -9], [24, -6]], '#e8a13a');
      circ(c, 19, -13, 1.8, '#10161f');
      ring(c, 0, 8, 22, 'rgba(235,248,255,0.55)', 2);
      c.restore();
    }
    duck(104, 462, 0.9, 1); duck(262, 478, 0.8, -1);
    if (v === 0) duck(180, 458, 1, 1); /* diff 2 */
    duck(214, 490, 0.55, 1); duck(196, 494, 0.45, 1);
    /* bicycle */
    shadow(c, 532, 492, 66, 7);
    ring(c, 492, 466, 26, '#2e343e', 4); ring(c, 572, 466, 26, '#2e343e', 4);
    for (i = 0; i < 6; i++) {
      var sa = i / 6 * TAU;
      line(c, 492, 466, 492 + Math.cos(sa) * 24, 466 + Math.sin(sa) * 24, 'rgba(90,100,115,0.8)', 1.6);
      line(c, 572, 466, 572 + Math.cos(sa) * 24, 466 + Math.sin(sa) * 24, 'rgba(90,100,115,0.8)', 1.6);
    }
    line(c, 492, 466, 524, 428, '#b03040', 5); line(c, 524, 428, 556, 432, '#b03040', 5);
    line(c, 556, 432, 572, 466, '#b03040', 5); line(c, 524, 428, 532, 466, '#b03040', 5);
    line(c, 532, 466, 492, 466, '#b03040', 4); line(c, 532, 466, 556, 432, '#b03040', 4);
    line(c, 516, 424, 534, 424, '#33241a', 6);
    line(c, 556, 432, 562, 414, '#2e343e', 4); line(c, 550, 412, 574, 412, '#2e343e', 4);
    poly(c, [[548, 420], [584, 420], [578, 444], [554, 444]], '#a87a48');
    for (i = 0; i < 4; i++) line(c, 552 + i * 8, 420, 556 + i * 8, 444, 'rgba(90,60,30,0.6)', 2);
    var flCol = v === 0 ? '#e87ab0' : '#f2ead8'; /* diff 8 */
    for (i = 0; i < 6; i++) circ(c, 554 + i * 5.4, 416 - (i % 2) * 5, 5.4, flCol);
    for (i = 0; i < 5; i++) circ(c, 557 + i * 5.4, 408 - (i % 2) * 4, 4.2, v === 0 ? '#f2b8d2' : '#d9a441');
    /* picnic + dog */
    poly(c, [[356, 478], [442, 462], [466, 496], [380, 514]], '#c1443c');
    poly(c, [[374, 476], [438, 464], [452, 490], [392, 504]], '#f3e9d2');
    rect(c, 402, 470, 30, 18, '#a87a48'); line(c, 402, 479, 432, 479, '#7a5228', 3);
    circ(c, 388, 488, 8, '#e8a13a'); circ(c, 444, 486, 7, '#b03040');
    ell(c, 330, 492, 20, 11, '#8a5f3a'); circ(c, 350, 484, 9, '#8a5f3a');
    ell(c, 344, 476, 5, 9, '#6e4a2c', 0.4);
    line(c, 312, 486, 298, 474, '#8a5f3a', 5);
    line(c, 322, 500, 320, 512, '#7a5230', 5); line(c, 342, 500, 344, 512, '#7a5230', 5);
    circ(c, 353, 482, 1.8, '#10161f');
    /* flowers + falling leaves */
    for (i = 0; i < flowers.length; i++)
      circ(c, flowers[i][0], flowers[i][1], 3, pick(r, ['#e8c04a', '#e87ab0', '#f2ead8', '#d9762e']));
    for (i = 0; i < leaves.length; i++) {
      c.save(); c.translate(leaves[i][0], leaves[i][1]); c.rotate(leaves[i][2]);
      ell(c, 0, 0, 6, 3.4, pick(r, ['rgba(217,118,46,0.85)', 'rgba(232,161,58,0.85)', 'rgba(184,74,46,0.85)']));
      c.restore();
    }
    gull(c, 300, 96, 0.7, 'rgba(60,70,90,0.8)'); gull(c, 344, 118, 0.6, 'rgba(60,70,90,0.8)');
  }

  /* ================= PLATE IV — Café Lumière ================= */
  function paintCafe(c, v) {
    var r = rng(4404), i;
    var tiles = [], motes = [];
    for (i = 0; i < 40; i++) motes.push([r() * PW, r() * 400]);
    vgrad(c, 0, 0, PW, 470, [[0, '#f0dcbc'], [0.7, '#e6c9a0'], [1, '#d9b284']]);
    for (i = 0; i < 12; i++) line(c, i * 56, 0, i * 56, 470, 'rgba(180,140,90,0.22)', 2);
    rect(c, 0, 448, PW, 72, '#8a6a4a');
    for (var ty = 0; ty < 3; ty++) for (var tx = 0; tx < 12; tx++)
      if ((tx + ty) % 2 === 0) poly(c, [[tx * 54, 448 + ty * 24], [tx * 54 + 54, 448 + ty * 24],
        [tx * 54 + 46, 472 + ty * 24], [tx * 54 - 8, 472 + ty * 24]], 'rgba(240,220,188,0.5)');
    rect(c, 0, 440, PW, 10, '#6e4e2e');
    /* window with street */
    rect(c, 24, 72, 162, 244, '#5a3d24');
    vgrad(c, 34, 82, 142, 224, [[0, '#a8cbe0'], [0.6, '#e8d9b0'], [1, '#c9b088']]);
    rect(c, 34, 150, 44, 110, 'rgba(140,120,130,0.8)'); rect(c, 126, 132, 50, 128, 'rgba(120,110,140,0.8)');
    for (var wy = 0; wy < 4; wy++) for (var wx = 0; wx < 2; wx++) {
      rect(c, 42 + wx * 20, 162 + wy * 24, 11, 14, '#f6e3ac');
      rect(c, 134 + wx * 20, 144 + wy * 24, 11, 14, '#f6e3ac');
    }
    poly(c, [[34, 262], [176, 262], [176, 306], [34, 306]], '#9a8a76');
    for (i = 0; i < 6; i++) poly(c, [[34 + i * 24, 238], [58 + i * 24, 238], [52 + i * 24, 218], [40 + i * 24, 218]],
      i % 2 ? '#f3e9d2' : '#2e6a5a');
    circ(c, 156, 104, 16, '#fff0bc');
    line(c, 105, 72, 105, 316, '#5a3d24', 6); line(c, 24, 194, 186, 194, '#5a3d24', 6);
    rect(c, 18, 316, 174, 10, '#6e4e2e');
    /* hanging sign: diff 8 */
    line(c, 72, 194, 72, 202, '#33241a', 2); line(c, 138, 194, 138, 202, '#33241a', 2);
    rrect(c, 62, 202, 86, 30, 6, '#2e4a44');
    txt(c, v === 0 ? 'OPEN' : 'CAFÉ', 105, 218, '700 17px ' + SANS, '#f3e9d2');
    /* window plant: diff 7 */
    poly(c, [[132, 316], [168, 316], [162, 290], [138, 290]], '#b05a3a');
    for (i = 0; i < 7; i++) {
      var pa = -Math.PI / 2 + (i - 3) * 0.42;
      ell(c, 150 + Math.cos(pa) * 20, 290 + Math.sin(pa) * 18, 12, 5, '#3a7a4a', pa);
    }
    var plantFl = v === 0 ? '#e87ab0' : '#e8c04a';
    circ(c, 136, 272, 6, plantFl); circ(c, 150, 264, 7, plantFl); circ(c, 164, 274, 6, plantFl);
    circ(c, 150, 264, 2.6, '#fff6e0');
    /* menu board */
    rect(c, 212, 64, 196, 140, '#5a3d24');
    rect(c, 220, 72, 180, 124, '#2e4a44');
    txt(c, '— MENU —', 310, 90, '700 17px ' + SERIF, '#f3e9d2');
    var items = [['Espresso', '3'], ['Croissant', v === 0 ? '4' : '6'], ['Café crème', '5'], ['Tarte citron', '6']];
    for (i = 0; i < 4; i++) {
      var iy = 116 + i * 21;
      txt(c, items[i][0], 234, iy, '15px ' + SERIF, '#e8ddc2', 'left');
      txt(c, '. . . . .', 322, iy, '13px ' + SERIF, 'rgba(232,221,194,0.6)');
      txt(c, items[i][1], 382, iy, '700 16px ' + SERIF, i === 1 ? '#ffd76e' : '#e8ddc2');
    }
    /* shelf of jars: diff 4 */
    rect(c, 430, 150, 158, 9, '#6e4e2e'); rect(c, 430, 212, 158, 9, '#6e4e2e');
    var jarCols = ['#c98a4a', '#8a4a5e', '#5e7a4a', '#b05a3a', '#7a5a8a'];
    for (i = 0; i < 5; i++) {
      if (v === 1 && i === 2) continue;
      var jx = 448 + i * 30;
      rrect(c, jx - 11, 112, 22, 38, 5, jarCols[i]);
      rect(c, jx - 8, 104, 16, 9, '#8a6238');
      ell(c, jx - 4, 126, 4, 12, 'rgba(255,255,255,0.4)');
    }
    for (i = 0; i < 4; i++) {
      var kx2 = 456 + i * 36;
      rrect(c, kx2 - 13, 178, 26, 34, 5, jarCols[(i + 2) % 5]);
      rect(c, kx2 - 9, 170, 18, 9, '#6e4e2e');
      ell(c, kx2 - 5, 192, 4, 10, 'rgba(255,255,255,0.4)');
    }
    /* wall clock: diff 6 */
    clockFace(c, 520, 245, 30, v === 0 ? 8 : 9, v === 0 ? 5 : 40, '#f6efdd', '#5a3d24');
    /* framed pictures + bunting */
    rect(c, 222, 222, 52, 64, '#5a3d24'); rect(c, 228, 228, 40, 52, '#a8cbe0');
    poly(c, [[228, 280], [248, 246], [268, 280]], '#5e7a4a'); circ(c, 258, 240, 7, '#fff0bc');
    rect(c, 292, 232, 44, 54, '#5a3d24'); rect(c, 298, 238, 32, 42, '#e8d9b0');
    ell(c, 314, 262, 10, 14, '#b05a3a'); circ(c, 314, 244, 7, '#c98a5e');
    c.strokeStyle = 'rgba(90,61,36,0.7)'; c.lineWidth = 2; c.beginPath();
    c.moveTo(196, 30); c.quadraticCurveTo(306, 66, 424, 30); c.stroke();
    for (i = 0; i < 9; i++) {
      var bt = 0.06 + i * 0.11;
      var bx = (1 - bt) * (1 - bt) * 196 + 2 * bt * (1 - bt) * 306 + bt * bt * 424;
      var by2 = (1 - bt) * (1 - bt) * 30 + 2 * bt * (1 - bt) * 66 + bt * bt * 30;
      poly(c, [[bx - 9, by2], [bx + 9, by2], [bx, by2 + 17]], pick(r, ['#c1443c', '#d9a441', '#2e6a5a', '#e87ab0']));
    }
    /* pendant lamps: diff 2 (middle) */
    var lampX = [120, 380, 545];
    for (i = 0; i < 3; i++) {
      var lit = !(i === 1 && v === 1);
      line(c, lampX[i], 0, lampX[i], 52, '#33241a', 3);
      if (lit) glow(c, lampX[i], 76, 52, 'rgba(255,205,110,0.55)');
      poly(c, [[lampX[i] - 26, 78], [lampX[i] + 26, 78], [lampX[i] + 11, 50], [lampX[i] - 11, 50]], '#2e4a44');
      circ(c, lampX[i], 82, 8, lit ? '#ffd76e' : '#5a6068');
    }
    /* barista behind counter */
    person(c, 448, 368, 1.05, '#8a5a3a', '#f3e9d2', '#2e4a44', '#1c1410');
    poly(c, [[434, 322], [462, 322], [466, 368], [430, 368]], '#2e6a5a');
    ell(c, 448, 288, 15, 7, '#1c1410');
    /* espresso machine */
    rect(c, 516, 302, 72, 58, '#8a94a4'); rect(c, 516, 302, 72, 12, '#6e7888');
    rect(c, 528, 326, 20, 16, '#4a5260'); circ(c, 570, 332, 7, '#c1443c');
    for (i = 0; i < 3; i++) circ(c, 530 + i * 16, 308, 4, '#ffd76e');
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(538, 322); c.quadraticCurveTo(530, 306, 540, 292); c.stroke();
    c.beginPath(); c.moveTo(556, 322); c.quadraticCurveTo(564, 308, 554, 294); c.stroke();
    /* counter */
    rect(c, 200, 362, 396, 14, '#6e4e2e');
    rect(c, 208, 376, 380, 128, '#4a5e52');
    for (i = 0; i < 5; i++) {
      rect(c, 222 + i * 74, 390, 60, 100, 'rgba(0,0,0,0.16)');
      rect(c, 228 + i * 74, 396, 48, 88, 'rgba(255,240,210,0.08)');
    }
    /* pastry case: diff 5 */
    rect(c, 228, 384, 196, 92, 'rgba(190,225,240,0.30)');
    rect(c, 228, 384, 196, 8, '#8a6238'); rect(c, 228, 468, 196, 8, '#8a6238');
    line(c, 228, 430, 424, 430, 'rgba(240,250,255,0.7)', 3);
    function croissant(x, y, s) {
      c.save(); c.translate(x, y); c.scale(s, s);
      ell(c, 0, 0, 17, 9, '#d99a4a');
      ell(c, -11, 1, 8, 6, '#c98a3a', 0.5); ell(c, 11, 1, 8, 6, '#c98a3a', -0.5);
      line(c, -6, -7, -4, 7, 'rgba(140,90,30,0.7)', 2.4);
      line(c, 5, -7, 4, 7, 'rgba(140,90,30,0.7)', 2.4);
      c.restore();
    }
    croissant(258, 418, 1); croissant(300, 418, 1);
    croissant(344, 418, 1); croissant(388, 418, 0.95);
    croissant(258, 452, 1.05);
    if (v === 0) croissant(300, 452, 1.05); /* diff 5 */
    croissant(344, 452, 1); croissant(388, 452, 0.95);
    /* cakes on stands */
    ell(c, 262, 396, 16, 5, '#f3e9d2'); rect(c, 248, 378, 28, 16, '#e87ab0'); circ(c, 262, 374, 5, '#b03040');
    ell(c, 398, 396, 16, 5, '#f3e9d2'); rect(c, 384, 378, 28, 16, '#7a4a2e'); circ(c, 398, 374, 5, '#e8c04a');
    /* cup on counter: diff 9 */
    ell(c, 475, 360, 17, 4.5, '#f3e9d2');
    poly(c, [[462, 338], [488, 338], [484, 358], [466, 358]], v === 0 ? '#b03040' : '#1f7a72');
    c.strokeStyle = v === 0 ? '#b03040' : '#1f7a72'; c.lineWidth = 3.4;
    c.beginPath(); c.arc(491, 348, 7, -1.2, 1.2); c.stroke();
    ell(c, 475, 339, 12, 3.4, '#5a3a20');
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(470, 332); c.quadraticCurveTo(464, 320, 472, 310); c.stroke();
    /* register + tip jar */
    rect(c, 508, 330, 44, 32, '#3a3f4a'); rect(c, 514, 318, 32, 14, '#f3e9d2');
    txt(c, '12.50', 530, 326, '700 10px ' + SANS, '#2e4a44');
    rrect(c, 440, 336, 18, 26, 4, 'rgba(200,230,245,0.55)');
    circ(c, 449, 354, 5, GOLD); circ(c, 444, 346, 4, '#c9ccd4');
    /* table, chairs, cat: diff 3 */
    shadow(c, 104, 500, 66, 9);
    ell(c, 104, 402, 52, 13, '#f3e9d2'); ell(c, 104, 398, 52, 13, '#fffaf0');
    line(c, 104, 410, 104, 486, '#5a3d24', 7);
    poly(c, [[78, 492], [130, 492], [116, 480], [92, 480]], '#5a3d24');
    ell(c, 82, 392, 13, 4, '#e8ddc2');
    poly(c, [[73, 378], [91, 378], [88, 392], [76, 392]], '#2a5a9a');
    rect(c, 112, 384, 30, 8, '#b03040'); rect(c, 116, 378, 24, 7, '#2e6a5a');
    /* chair with cat */
    rect(c, 36, 440, 56, 9, '#7a5230');
    line(c, 42, 449, 40, 496, '#5a3d24', 6); line(c, 86, 449, 88, 496, '#5a3d24', 6);
    line(c, 40, 440, 38, 388, '#5a3d24', 6); line(c, 38, 402, 66, 400, '#7a5230', 6);
    ell(c, 104, 428, 27, 17, '#e8873a');
    circ(c, 82, 412, 15, '#e8873a');
    poly(c, [[70, 404], [72, 388], [82, 400]], '#e8873a');
    poly(c, [[86, 400], [94, 387], [97, 402]], '#e8873a');
    poly(c, [[73, 402], [74, 393], [80, 400]], '#f2b8a0');
    for (i = 0; i < 3; i++) line(c, 96 + i * 12, 414, 94 + i * 12, 438, 'rgba(160,90,30,0.65)', 3.4);
    c.strokeStyle = '#e8873a'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(128, 434); c.quadraticCurveTo(152, 430, 150, 404); c.stroke();
    line(c, 146, 414, 154, 416, 'rgba(160,90,30,0.7)', 3);
    circ(c, 77, 411, 2.2, '#1c1410'); circ(c, 89, 411, 2.2, '#1c1410');
    poly(c, [[81, 416], [86, 416], [83.5, 420]], '#c96a7a');
    line(c, 66, 416, 54, 413, 'rgba(90,60,40,0.7)', 1.6); line(c, 100, 416, 112, 413, 'rgba(90,60,40,0.7)', 1.6);
    var collar = v === 0 ? '#b03040' : '#1f7a72';
    c.strokeStyle = collar; c.lineWidth = 5;
    c.beginPath(); c.arc(84, 424, 13, 0.25, Math.PI - 0.25); c.stroke();
    if (v === 0) circ(c, 84, 438, 4.6, GOLD);
    /* hanging plant + rug + motes */
    line(c, 576, 0, 576, 40, '#5a3d24', 2.4);
    poly(c, [[556, 40], [596, 40], [588, 66], [564, 66]], '#b05a3a');
    for (i = 0; i < 8; i++) {
      var ha = i / 8 * TAU;
      ell(c, 576 + Math.cos(ha) * 22, 58 + Math.abs(Math.sin(ha)) * 20, 11, 4.6, '#3a7a4a', ha);
    }
    ell(c, 306, 500, 150, 17, 'rgba(176,48,64,0.35)');
    ell(c, 306, 500, 112, 12, 'rgba(217,164,65,0.3)');
    for (i = 0; i < motes.length; i++) circ(c, motes[i][0], motes[i][1], 1.5, 'rgba(255,240,205,0.5)');
  }

  /* ================= PLATE V — The Clockmaker's Bench ================= */
  function paintClock(c, v) {
    var r = rng(5505), i;
    var dust = [];
    for (i = 0; i < 50; i++) dust.push([r() * PW, r() * 420]);
    vgrad(c, 0, 0, PW, 470, [[0, '#1d3338'], [0.7, '#24424a'], [1, '#1a2e33']]);
    for (i = 0; i < 10; i++) line(c, i * 68, 0, i * 68, 470, 'rgba(0,0,0,0.25)', 3);
    rect(c, 0, 462, PW, 58, '#3d2c1c');
    for (i = 0; i < 14; i++) line(c, i * 46, 462, i * 46 - 14, 520, 'rgba(0,0,0,0.4)', 3);
    ell(c, 306, 498, 210, 18, 'rgba(120,44,52,0.5)');
    ell(c, 306, 498, 164, 13, 'rgba(217,164,65,0.28)');
    /* top shelf with boxes + books */
    rect(c, 30, 44, 552, 9, '#4a3620');
    var bookCols = ['#8a3a3a', '#2e5a6a', '#c98a3a', '#4a6a3a', '#6a3a5e', '#a87a48'];
    for (i = 0; i < 9; i++) rect(c, 44 + i * 17, 14 + (i % 3) * 3, 13, 30 - (i % 3) * 3, bookCols[i % 6]);
    rect(c, 216, 18, 52, 26, '#7a5a34'); rect(c, 216, 28, 52, 5, '#5a4020');
    circ(c, 242, 36, 4, GOLD);
    for (i = 0; i < 7; i++) rect(c, 420 + i * 16, 16 + (i % 2) * 4, 12, 28 - (i % 2) * 4, bookCols[(i + 3) % 6]);
    rrect(c, 540, 12, 34, 32, 4, 'rgba(190,220,230,0.35)');
    gear(c, 557, 28, 11, 8, '#c98a3a', 0.4);
    /* great clock: diff 1 */
    glow(c, 306, 155, 110, 'rgba(255,214,140,0.22)');
    circ(c, 306, 155, 76, '#4a3620'); circ(c, 306, 155, 70, GOLD);
    clockFace(c, 306, 155, 64, 10, v === 0 ? 10 : 25, '#f6efdd', '#8a5a1d');
    poly(c, [[292, 226], [320, 226], [313, 258], [299, 258]], '#4a3620');
    line(c, 306, 230, 306, 252, '#c98a3a', 3); circ(c, 306, 256, 9, GOLD);
    /* wall clocks */
    clockFace(c, 82, 108, 38, 3, 20, '#efe6cf', '#5a4020');
    clockFace(c, 168, 92, 27, 7, 45, '#e8ddc2', '#3a3f4a');
    clockFace(c, 96, 208, 29, 11, 5, '#efe6cf', '#6a3a2e');
    clockFace(c, 186, 212, 40, 5, 55, '#e2d4b4', '#4a3620');
    clockFace(c, 452, 94, 28, 1, 30, '#efe6cf', '#3a3f4a');
    /* diff 2: burgundy face */
    clockFace(c, 535, 115, 41, 4, 15, v === 0 ? '#f6efdd' : '#7a2436', '#4a3620');
    clockFace(c, 466, 210, 35, 9, 40, '#e8ddc2', '#5a4020');
    clockFace(c, 552, 222, 26, 6, 50, '#efe6cf', '#3a3f4a');
    /* small gears scattered on wall */
    gear(c, 140, 282, 20, 9, '#a87a48', 0.3);
    gear(c, 352, 286, 16, 8, '#8a94a4', 0.9);
    gear(c, 96, 262, 13, 8, '#c98a3a', 1.4);
    /* diff 3: brass gear */
    if (v === 0) { gear(c, 225, 300, 30, 10, '#d9a441', 0.2); circ(c, 225, 300, 6, '#8a5a1d'); }
    else { ring(c, 225, 300, 26, 'rgba(230,220,190,0.18)', 2); circ(c, 225, 300, 4, '#8a94a4'); }
    /* blueprint: diff 4 */
    rect(c, 38, 292, 148, 104, '#274a72');
    rect(c, 38, 292, 148, 104, 'rgba(255,255,255,0.04)');
    ring(c, 84, 344, 30, 'rgba(220,238,255,0.9)', 2.4);
    ring(c, 84, 344, 19, 'rgba(220,238,255,0.7)', 1.8);
    line(c, 84, 344, 84, 320, 'rgba(220,238,255,0.9)', 2.4);
    line(c, 84, 344, 102, 356, 'rgba(220,238,255,0.9)', 2.4);
    for (i = 0; i < 12; i++) {
      var ba = i / 12 * TAU;
      line(c, 84 + Math.sin(ba) * 24, 344 - Math.cos(ba) * 24, 84 + Math.sin(ba) * 29, 344 - Math.cos(ba) * 29,
        'rgba(220,238,255,0.8)', 1.8);
    }
    if (v === 0) { ring(c, 140, 322, 17, 'rgba(220,238,255,0.9)', 2.2); ring(c, 140, 322, 8, 'rgba(220,238,255,0.7)', 1.8); }
    for (i = 0; i < 4; i++) line(c, 124, 356 + i * 9, 176, 356 + i * 9, 'rgba(220,238,255,0.65)', 2);
    txt(c, 'No. 47', 160, 306, '700 12px ' + SERIF, 'rgba(220,238,255,0.9)');
    circ(c, 46, 300, 4, '#c1443c'); circ(c, 178, 300, 4, '#c1443c');
    /* diff label position note: blueprint circle sits at 140,322; data point 110,340 covers board */
    /* hanging key: diff 7 */
    line(c, 420, 248, 420, 282, 'rgba(200,190,160,0.8)', 2.4);
    circ(c, 420, 252, 4, '#8a94a4');
    if (v === 0) {
      ring(c, 420, 294, 11, GOLD, 5);
      line(c, 420, 305, 420, 332, GOLD, 6);
      line(c, 420, 322, 433, 322, GOLD, 5);
      line(c, 420, 332, 430, 332, GOLD, 5);
    }
    /* owl on shelf: diff 6 */
    rect(c, 492, 332, 96, 9, '#4a3620');
    for (i = 0; i < 4; i++) rect(c, 500 + i * 15, 306, 11, 26, bookCols[(i + 1) % 6]);
    ell(c, 552, 306, 21, 27, '#7a5a3a');
    ell(c, 552, 316, 14, 18, '#c9a86e');
    for (i = 0; i < 4; i++) ell(c, 552, 306 + i * 8, 9 - i, 3.4, 'rgba(122,90,58,0.7)');
    circ(c, 552, 282, 17, '#8a6a44');
    poly(c, [[538, 272], [534, 258], [546, 266]], '#7a5a3a');
    poly(c, [[566, 272], [570, 258], [558, 266]], '#7a5a3a');
    ell(c, 552, 284, 13, 11, '#e8d9b8');
    if (v === 0) {
      circ(c, 545, 282, 4.6, '#e8a13a'); circ(c, 559, 282, 4.6, '#e8a13a');
      circ(c, 545, 282, 2.2, '#1c1410'); circ(c, 559, 282, 2.2, '#1c1410');
    } else {
      c.strokeStyle = '#4a3620'; c.lineWidth = 2.6; c.lineCap = 'round';
      c.beginPath(); c.arc(545, 280, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.beginPath(); c.arc(559, 280, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    }
    poly(c, [[548, 289], [556, 289], [552, 295]], '#d97a2e');
    ell(c, 532, 304, 7, 17, '#6e4e2e', 0.35); ell(c, 572, 304, 7, 17, '#6e4e2e', -0.35);
    line(c, 544, 332, 544, 338, '#d97a2e', 3); line(c, 560, 332, 560, 338, '#d97a2e', 3);
    /* workbench */
    shadow(c, 320, 508, 260, 12);
    rect(c, 64, 404, 484, 16, '#6e4e2e');
    rect(c, 64, 404, 484, 5, '#8a6238');
    rect(c, 76, 420, 460, 76, '#4a3620');
    for (i = 0; i < 4; i++) {
      rect(c, 90 + i * 114, 432, 100, 52, '#5a4028');
      rect(c, 98 + i * 114, 440, 84, 36, 'rgba(0,0,0,0.22)');
      ell(c, 140 + i * 114, 458, 13, 4.5, GOLD);
    }
    /* bench-top clutter */
    gear(c, 118, 392, 17, 9, '#c98a3a', 0.6);
    gear(c, 152, 398, 12, 8, '#8a94a4', 1.2);
    rect(c, 176, 382, 54, 22, '#e8ddc2');
    ring(c, 196, 393, 8, '#8a94a4', 2); line(c, 210, 388, 226, 388, '#8a94a4', 2); line(c, 210, 396, 222, 396, '#8a94a4', 2);
    /* magnifier on stand */
    line(c, 300, 404, 300, 366, '#3a3f4a', 5);
    ring(c, 300, 344, 24, '#8a5a1d', 5);
    circ(c, 300, 344, 21, 'rgba(190,225,240,0.28)');
    line(c, 288, 332, 300, 320, 'rgba(255,255,255,0.7)', 4);
    /* jars of screws */
    for (i = 0; i < 3; i++) {
      rrect(c, 338 + i * 30, 376, 24, 28, 4, 'rgba(190,220,230,0.4)');
      rect(c, 342 + i * 30, 370, 16, 7, '#6e4e2e');
      for (var j = 0; j < 4; j++) circ(c, 346 + i * 30 + (j % 2) * 9, 388 + Math.floor(j / 2) * 9, 2.6, GOLD);
    }
    /* diff 8: red screwdriver */
    if (v === 0) {
      c.save(); c.translate(240, 452 - 58); c.rotate(0.5);
      rrect(c, -26, -6, 30, 12, 6, '#b03040');
      rect(c, 4, -2.4, 30, 4.8, '#c9ccd4');
      poly(c, [[34, -2.4], [42, 0], [34, 2.4]], '#8a94a4');
      c.restore();
    }
    /* other tools */
    c.save(); c.translate(150, 396); c.rotate(-0.35);
    rect(c, -24, -3, 34, 6, '#8a94a4'); ring(c, 16, 0, 8, '#8a94a4', 5);
    c.restore();
    line(c, 262, 398, 292, 388, '#5a4028', 7); rect(c, 288, 378, 20, 13, '#6e7888');
    /* pocket watch: diff 9 */
    var watchCol = v === 0 ? GOLD : '#c9ccd4';
    ring(c, 385, 428, 8, watchCol, 4);
    circ(c, 385, 458, 25, watchCol);
    clockFace(c, 385, 458, 20, 11, 58, '#f6efdd', watchCol);
    c.strokeStyle = 'rgba(200,190,160,0.8)'; c.lineWidth = 2.4; c.beginPath();
    c.moveTo(385, 420); c.quadraticCurveTo(350, 402, 322, 408); c.stroke();
    /* desk lamp: diff 5 */
    line(c, 512, 404, 512, 382, '#2e343e', 6);
    ell(c, 512, 406, 20, 5, '#2e343e');
    line(c, 512, 384, 492, 356, '#2e343e', 5);
    if (v === 0) glow(c, 486, 372, 62, 'rgba(255,205,110,0.6)');
    poly(c, [[464, 378], [502, 392], [494, 352], [472, 344]], '#2e5a4a');
    circ(c, 482, 378, 8, v === 0 ? '#ffd76e' : '#5a6068');
    /* stool + cat silhouette + papers */
    ell(c, 96, 470, 30, 8, '#6e4e2e');
    line(c, 80, 476, 74, 508, '#4a3620', 6); line(c, 112, 476, 118, 508, '#4a3620', 6);
    ell(c, 560, 486, 24, 13, '#23272f'); circ(c, 582, 476, 10, '#23272f');
    poly(c, [[574, 470], [575, 458], [582, 468]], '#23272f');
    poly(c, [[586, 468], [592, 457], [594, 470]], '#23272f');
    circ(c, 578, 475, 1.8, '#e8c04a'); circ(c, 587, 475, 1.8, '#e8c04a');
    c.strokeStyle = '#23272f'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(538, 490); c.quadraticCurveTo(522, 486, 524, 468); c.stroke();
    for (i = 0; i < dust.length; i++) circ(c, dust[i][0], dust[i][1], 1.4, 'rgba(255,230,180,0.4)');
    txt(c, 'HOROLOGY · EST. 1887', 306, 66, '700 12px ' + SERIF, 'rgba(232,221,194,0.55)');
  }

  /* ================= PLATE VI — Coralglass Reef ================= */
  function paintReef(c, v) {
    var r = rng(6606), i;
    var plankton = [], pebbles = [], shells = [];
    for (i = 0; i < 90; i++) plankton.push([r() * PW, r() * 440, 0.8 + r() * 1.8]);
    for (i = 0; i < 40; i++) pebbles.push([r() * PW, 472 + r() * 42]);
    for (i = 0; i < 14; i++) shells.push([r() * PW, 478 + r() * 34]);
    vgrad(c, 0, 0, PW, PH, [[0, '#2a7a9a'], [0.45, '#1a5a80'], [1, '#0e3454']]);
    for (i = 0; i < 5; i++) {
      poly(c, [[60 + i * 118, 0], [110 + i * 118, 0], [60 + i * 118, 400], [6 + i * 118, 400]],
        'rgba(190,235,250,0.10)');
    }
    ell(c, 306, 6, 340, 26, 'rgba(220,248,255,0.35)');
    for (i = 0; i < plankton.length; i++) circ(c, plankton[i][0], plankton[i][1], plankton[i][2], 'rgba(220,245,255,0.5)');
    /* distant rocks */
    poly(c, [[0, 430], [70, 340], [140, 420], [200, 470], [0, 470]], 'rgba(16,58,84,0.8)');
    poly(c, [[612, 420], [540, 330], [470, 420], [430, 470], [612, 470]], 'rgba(16,58,84,0.8)');
    /* jellyfish */
    ell(c, 540, 78, 26, 18, 'rgba(232,150,200,0.75)');
    ell(c, 540, 72, 17, 12, 'rgba(246,190,220,0.8)');
    c.strokeStyle = 'rgba(232,150,200,0.75)'; c.lineWidth = 3; c.lineCap = 'round';
    for (i = 0; i < 5; i++) {
      c.beginPath(); c.moveTo(522 + i * 9, 92);
      c.quadraticCurveTo(518 + i * 9, 118, 524 + i * 9, 142); c.stroke();
    }
    ell(c, 84, 66, 18, 13, 'rgba(150,200,240,0.7)');
    for (i = 0; i < 4; i++) {
      c.strokeStyle = 'rgba(150,200,240,0.7)';
      c.beginPath(); c.moveTo(72 + i * 8, 76); c.quadraticCurveTo(68 + i * 8, 96, 74 + i * 8, 112); c.stroke();
    }
    /* fish school: diff 2 */
    var school = [[96, 120, 0.8], [128, 104, 0.7], [182, 118, 0.85], [214, 140, 0.7], [120, 176, 0.75],
                  [196, 178, 0.8], [84, 152, 0.65], [232, 106, 0.6], [158, 196, 0.65]];
    for (i = 0; i < school.length; i++)
      fishShape(c, school[i][0], school[i][1], school[i][2], i % 2 ? '#e8c04a' : '#5ab8d9', 1);
    fishShape(c, 150, 150, 1.05, v === 0 ? '#e87a2e' : '#8a4ad9', 1);
    var school2 = [[452, 96, 0.6], [486, 116, 0.7], [424, 124, 0.55]];
    for (i = 0; i < school2.length; i++) fishShape(c, school2[i][0], school2[i][1], school2[i][2], '#7ad9c4', -1);
    /* sand */
    poly(c, [[0, 470], [140, 452], [320, 466], [480, 450], [612, 464], [612, 520], [0, 520]], '#d9c49a');
    poly(c, [[0, 486], [200, 472], [420, 484], [612, 476], [612, 520], [0, 520]], 'rgba(190,160,110,0.55)');
    for (i = 0; i < pebbles.length; i++) ell(c, pebbles[i][0], pebbles[i][1], 6, 3.4, 'rgba(150,130,100,0.7)');
    for (i = 0; i < shells.length; i++) {
      ell(c, shells[i][0], shells[i][1], 8, 5.5, pick(r, ['#f2d9c9', '#e8b8c9', '#f6efdd']));
      line(c, shells[i][0] - 6, shells[i][1], shells[i][0] + 6, shells[i][1], 'rgba(160,120,100,0.6)', 1.6);
    }
    /* seaweed: diff 8 */
    function weed(x, hgt, col, sway) {
      c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, 486);
      c.quadraticCurveTo(x + sway, 486 - hgt * 0.55, x - sway * 0.6, 486 - hgt); c.stroke();
      c.strokeStyle = 'rgba(120,220,170,0.5)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - 2, 486);
      c.quadraticCurveTo(x + sway - 2, 486 - hgt * 0.55, x - sway * 0.6 - 2, 486 - hgt); c.stroke();
    }
    weed(34, 150, '#1e7a52', 16); weed(88, 128, '#2a8a5e', -14); weed(112, 96, '#1e7a52', 12);
    weed(62, v === 0 ? 216 : 138, '#2e9a62', 20);
    weed(566, 140, '#1e7a52', -16); weed(592, 108, '#2a8a5e', 12);
    /* corals */
    function branchCoral(x, y, s, col) {
      c.strokeStyle = col; c.lineCap = 'round';
      var limbs = [[0, 0, -6, -52, 11], [-4, -30, -30, -62, 8], [-2, -38, 22, -70, 8],
                   [-18, -48, -38, -82, 6], [12, -52, 34, -84, 6], [0, -52, 2, -92, 7]];
      for (var j = 0; j < limbs.length; j++) {
        c.lineWidth = limbs[j][4] * s;
        c.beginPath(); c.moveTo(x + limbs[j][0] * s, y + limbs[j][1] * s);
        c.quadraticCurveTo(x + (limbs[j][0] + limbs[j][2]) / 2 * s, y + (limbs[j][1] + limbs[j][3]) / 2 * s,
          x + limbs[j][2] * s, y + limbs[j][3] * s); c.stroke();
        circ(c, x + limbs[j][2] * s, y + limbs[j][3] * s, limbs[j][4] * 0.42 * s, col);
      }
    }
    branchCoral(150, 486, 1, '#e86a8a');
    branchCoral(520, 492, 0.85, '#e8873a');
    branchCoral(292, 496, 0.62, '#c95a9a');
    /* tube sponges + brain coral */
    var tubes = [[238, 470, 52], [258, 478, 38], [352, 482, 44]];
    for (i = 0; i < tubes.length; i++) {
      poly(c, [[tubes[i][0] - 11, tubes[i][1]], [tubes[i][0] + 11, tubes[i][1]],
               [tubes[i][0] + 8, tubes[i][1] - tubes[i][2]], [tubes[i][0] - 8, tubes[i][1] - tubes[i][2]]], '#d9a441');
      ell(c, tubes[i][0], tubes[i][1] - tubes[i][2], 8.5, 4, '#8a5a1d');
    }
    circ(c, 398, 486, 24, '#7ab86a');
    for (i = 0; i < 5; i++) {
      c.strokeStyle = 'rgba(60,110,60,0.7)'; c.lineWidth = 2.6;
      c.beginPath(); c.arc(398, 486, 6 + i * 4.4, 0.3, Math.PI * 1.7); c.stroke();
    }
    /* anemone: diff 7 */
    ell(c, 205, 468, 30, 14, '#8a4a72');
    var anemCol = v === 0 ? '#f28ab8' : '#3ac9b8';
    for (i = 0; i < 13; i++) {
      var aa = Math.PI + (i / 12) * Math.PI;
      var ax = 205 + Math.cos(aa) * 26, ay = 462 + Math.sin(aa) * 12;
      c.strokeStyle = anemCol; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(ax, ay);
      c.quadraticCurveTo(ax + Math.cos(aa) * 10, ay - 16, ax + Math.cos(aa) * 16, ay - 26); c.stroke();
      circ(c, ax + Math.cos(aa) * 16, ay - 26, 4, anemCol);
    }
    fishShape(c, 205, 424, 0.62, '#e8873a', 1);
    /* clam + pearl: diff 4 */
    ell(c, 105, 486, 38, 15, '#b89ac9');
    c.save(); c.translate(72, 478); c.rotate(-0.62);
    ell(c, 30, 0, 36, 14, '#cdb2dd'); c.restore();
    for (i = 0; i < 5; i++) line(c, 78 + i * 13, 492, 84 + i * 11, 476, 'rgba(120,90,150,0.6)', 2.4);
    ell(c, 105, 480, 26, 9, '#e8d9f2');
    if (v === 0) { glow(c, 105, 468, 30, 'rgba(255,246,230,0.8)'); circ(c, 105, 468, 11, '#fdf6ec'); circ(c, 101, 464, 3.6, '#ffffff'); }
    /* turtle: diff 1 */
    ell(c, 238, 268, 30, 12, '#4a8a6a', 0.7);
    ell(c, 352, 268, 30, 12, '#4a8a6a', -0.7);
    ell(c, 252, 182, 26, 10, '#5a9a76', -0.6);
    ell(c, 392, 222, 22, 14, '#6aaa84');
    circ(c, 408, 216, 3, '#10202e');
    ell(c, 305, 232, 74, 30, '#e8ddb8');
    ell(c, 305, 218, 78, 44, '#3a7a5e');
    ell(c, 305, 210, 66, 36, '#4a8a6a');
    var spots = [[262, 196, 15], [306, 188, 17], [348, 198, 15], [282, 228, 14], [330, 230, 14]];
    for (i = 0; i < spots.length; i++) {
      ell(c, spots[i][0], spots[i][1], spots[i][2], spots[i][2] * 0.78, '#2e5e46');
      ell(c, spots[i][0], spots[i][1], spots[i][2] * 0.62, spots[i][2] * 0.46, '#5a9a76');
    }
    if (v === 0) { ell(c, 305, 215, 17, 13, '#24503a'); ell(c, 305, 215, 10, 7.5, '#7ab894'); }
    c.strokeStyle = 'rgba(30,70,50,0.65)'; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(305, 214, 52, 30, 0, 0, TAU); c.stroke();
    /* seahorse: diff 9 */
    var seaCol = v === 0 ? '#e8b83a' : '#e87ab0';
    c.strokeStyle = seaCol; c.lineCap = 'round'; c.lineWidth = 13;
    c.beginPath(); c.moveTo(365, 330); c.quadraticCurveTo(388, 356, 372, 384);
    c.quadraticCurveTo(358, 404, 376, 410); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.arc(382, 404, 10, Math.PI * 0.6, Math.PI * 2.1); c.stroke();
    ell(c, 362, 322, 13, 11, seaCol, 0.4);
    poly(c, [[352, 326], [330, 334], [352, 338]], seaCol);
    circ(c, 366, 318, 2.6, '#10202e');
    poly(c, [[358, 310], [362, 296], [368, 310]], seaCol);
    ell(c, 384, 348, 12, 6, 'rgba(255,255,255,0.45)', -0.7);
    for (i = 0; i < 4; i++) line(c, 366 + i * 3, 342 + i * 13, 380 + i * 2, 346 + i * 13, 'rgba(140,100,30,0.55)', 2.4);
    /* treasure chest: diff 3 */
    shadow(c, 445, 500, 58, 9);
    poly(c, [[398, 452], [492, 452], [492, 500], [398, 500]], '#6e4a2a');
    for (i = 0; i < 3; i++) line(c, 398, 466 + i * 12, 492, 466 + i * 12, 'rgba(30,18,8,0.55)', 3);
    rect(c, 436, 452, 18, 48, '#3a3f4a');
    c.save(); c.translate(398, 452); c.rotate(-0.5);
    poly(c, [[0, 0], [94, 0], [94, -26], [0, -26]], '#7a5230');
    rect(c, 38, -26, 18, 26, '#3a3f4a');
    c.restore();
    ell(c, 445, 452, 44, 13, '#e8c04a');
    for (i = 0; i < 14; i++) circ(c, 412 + r() * 66, 440 + r() * 14, 5.5, pick(r, ['#f2d06e', '#d9a441', '#ffe9a0']));
    circ(c, 424, 442, 6, '#3ac9b8'); circ(c, 466, 440, 6, '#7a4ad9');
    if (v === 0) { poly(c, [[445, 424], [456, 438], [445, 450], [434, 438]], '#d92a4a'); circ(c, 441, 433, 2.6, '#ffb8c9'); }
    circ(c, 445, 472, 9, GOLD); rect(c, 442, 472, 6, 11, '#8a5a1d');
    for (i = 0; i < 8; i++) circ(c, 402 + r() * 88, 500 + r() * 12, 5, '#f2d06e');
    /* starfish: diff 5 */
    function starfish(x, y, s, col) {
      c.save(); c.translate(x, y); c.rotate(0.4);
      c.fillStyle = col; c.beginPath();
      for (var j = 0; j < 10; j++) {
        var a2 = -Math.PI / 2 + j * Math.PI / 5, rad = (j % 2 ? 11 : 26) * s;
        var px = Math.cos(a2) * rad, py = Math.sin(a2) * rad;
        if (j === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      for (var k = 0; k < 6; k++) circ(c, (r() - 0.5) * 26 * s, (r() - 0.5) * 26 * s, 2.2 * s, 'rgba(255,255,255,0.65)');
      c.restore();
    }
    starfish(545, 482, 1, v === 0 ? '#e8873a' : '#8a4ad9');
    starfish(322, 492, 0.62, '#e86a8a');
    /* octopus peeking */
    ell(c, 492, 404, 24, 20, '#c95a7a');
    circ(c, 484, 400, 3.4, '#2a1420'); circ(c, 500, 400, 3.4, '#2a1420');
    c.strokeStyle = '#c95a7a'; c.lineWidth = 7; c.lineCap = 'round';
    for (i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(474 + i * 12, 420);
      c.quadraticCurveTo(468 + i * 13, 438, 478 + i * 12, 446); c.stroke();
    }
    circ(c, 492, 388, 5, 'rgba(255,255,255,0.5)');
    /* bubbles: diff 6 */
    var bubbles = [[462, 300, 7], [474, 262, 9], [458, 222, 6], [496, 128, 8], [508, 92, 6], [138, 300, 6], [126, 262, 8]];
    for (i = 0; i < bubbles.length; i++) {
      ring(c, bubbles[i][0], bubbles[i][1], bubbles[i][2], 'rgba(220,245,255,0.85)', 2);
      circ(c, bubbles[i][0] - bubbles[i][2] * 0.35, bubbles[i][1] - bubbles[i][2] * 0.35, 2, 'rgba(255,255,255,0.9)');
    }
    if (v === 0) {
      ring(c, 482, 175, 17, 'rgba(220,245,255,0.95)', 2.6);
      circ(c, 476, 169, 4, 'rgba(255,255,255,0.95)');
      fishShape(c, 482, 175, 0.42, '#e8c04a', 1);
    }
    fishShape(c, 252, 96, 0.9, '#5ab8d9', 1);
    fishShape(c, 420, 300, 0.7, '#e87a2e', -1);
    fishShape(c, 180, 330, 0.66, '#7ad9c4', 1);
  }

  var PAINTERS = [paintHarbor, paintCabin, paintPark, paintCafe, paintClock, paintReef];

  /* ================= game state ================= */
  var panelCanvases = [document.createElement('canvas'), document.createElement('canvas')];
  panelCanvases[0].width = PW; panelCanvases[0].height = PH;
  panelCanvases[1].width = PW; panelCanvases[1].height = PH;

  var sceneIdx = 0, phase = 'playing';
  var found = [], foundNum = [], foundCount = 0;
  var score = 0, scoreAtStart = 0, streak = 0, bestStreak = 0;
  var timeLeft = 240, hintsLeft = 3, hintsUsed = 0, mistakes = 0;
  var hintIdx = -1, hintUntil = 0, hintReadyAt = 0;
  var gameTime = 0, frozen = false, stars = 0;
  var particles = [], wrongMarks = [], bursts = [];
  var shakePanel = -1, shakeUntil = 0;
  var mouse = { x: 0, y: 0, inside: false };
  var magnifierOn = false, zHeld = false;
  var cross = { panel: 0, x: PW / 2, y: PH / 2, visible: false };
  var transitionAt = -10, lastFindAt = -10, lastFindIdx = -1;
  var muted = false, audioCtx = null;

  var scatterPts = [];
  (function () {
    var r = rng(777);
    for (var i = 0; i < 90; i++) scatterPts.push({ x: r() * PW, y: r() * PH, s: 0.5 + r(), p: r() * TAU });
  })();

  function scene() { return SCENES[sceneIdx]; }
  function remaining() { return scene().diffs.length - foundCount; }

  function renderPanels() {
    for (var v = 0; v < 2; v++) {
      var c = panelCanvases[v].getContext('2d');
      c.clearRect(0, 0, PW, PH);
      PAINTERS[sceneIdx](c, v);
      /* plate vignette + inner keyline, identical on both panels */
      var g = c.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PH * 0.86);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,10,18,0.30)');
      c.fillStyle = g; c.fillRect(0, 0, PW, PH);
      c.strokeStyle = 'rgba(20,16,10,0.55)'; c.lineWidth = 2; c.strokeRect(1, 1, PW - 2, PH - 2);
    }
  }

  function startScene(idx, keepScore) {
    sceneIdx = Math.max(0, Math.min(SCENES.length - 1, idx));
    if (!keepScore) score = 0;
    scoreAtStart = score;
    found = scene().diffs.map(function () { return false; });
    foundNum = scene().diffs.map(function () { return 0; });
    foundCount = 0; streak = 0; bestStreak = 0;
    timeLeft = scene().time; hintsLeft = 3; hintsUsed = 0; mistakes = 0;
    hintIdx = -1; hintUntil = 0; hintReadyAt = 0;
    particles = []; wrongMarks = []; bursts = [];
    phase = 'playing'; transitionAt = gameTime;
    renderPanels();
  }

  /* ================= audio (procedural, autoplay-safe) ================= */
  function ensureAudio() {
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }
  function tone(freq, dur, type, gain, delay) {
    if (muted || !audioCtx) return;
    var t0 = audioCtx.currentTime + (delay || 0);
    var o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function sndCorrect() { tone(659, 0.14, 'sine', 0.14); tone(880, 0.2, 'sine', 0.14, 0.09); tone(1318, 0.24, 'triangle', 0.08, 0.18); }
  function sndWrong() { tone(196, 0.22, 'sawtooth', 0.07); tone(147, 0.3, 'sawtooth', 0.07, 0.1); }
  function sndHint() { tone(523, 0.16, 'triangle', 0.12); tone(784, 0.22, 'triangle', 0.12, 0.12); }
  function sndClick() { tone(440, 0.06, 'triangle', 0.06); }
  function sndWin() {
    var notes = [523, 659, 784, 1046, 784, 1046, 1318];
    for (var i = 0; i < notes.length; i++) tone(notes[i], 0.32, 'triangle', 0.13, i * 0.13);
  }
  function sndFail() { tone(392, 0.3, 'triangle', 0.12); tone(330, 0.3, 'triangle', 0.12, 0.22); tone(262, 0.5, 'triangle', 0.12, 0.44); }

  /* ================= actions ================= */
  function spawnBurst(x, y) {
    for (var i = 0; i < 22; i++) {
      var a = Math.random() * TAU, sp = 40 + Math.random() * 130;
      bursts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        born: gameTime, life: 0.7 + Math.random() * 0.4,
        col: ['#ffd76e', '#ffffff', '#e86a5a', '#7ad9c4'][i % 4], s: 2 + Math.random() * 3 });
    }
  }
  function spawnConfetti() {
    for (var i = 0; i < 160; i++) {
      particles.push({ x: Math.random() * W, y: -20 - Math.random() * 260,
        vx: (Math.random() - 0.5) * 70, vy: 90 + Math.random() * 150,
        rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 9,
        col: ['#d9a441', '#e86a5a', '#7ad9c4', '#f3e9d2', '#e87ab0'][i % 5],
        w: 6 + Math.random() * 7, h: 3 + Math.random() * 5 });
    }
  }
  function completeScene() {
    var timeBonus = Math.round(timeLeft) * 2;
    score += timeBonus;
    var quality = 100 - mistakes * 9 - hintsUsed * 7 + Math.min(20, timeLeft / scene().time * 20);
    stars = quality >= 82 ? 3 : (quality >= 58 ? 2 : 1);
    phase = sceneIdx === SCENES.length - 1 ? 'atlas' : 'complete';
    spawnConfetti();
    sndWin();
  }
  function failScene() {
    phase = 'failed'; timeLeft = 0; sndFail();
  }
  function clickPanel(panel, x, y) {
    if (phase !== 'playing') return stateObj(false);
    var diffs = scene().diffs, best = -1, bestDist = 1e9;
    for (var i = 0; i < diffs.length; i++) {
      if (found[i]) continue;
      var d = Math.hypot(x - diffs[i].x, y - diffs[i].y);
      if (d <= diffs[i].r && d < bestDist) { best = i; bestDist = d; }
    }
    if (best >= 0) {
      found[best] = true; foundCount++;
      foundNum[best] = foundCount;
      streak++; if (streak > bestStreak) bestStreak = streak;
      score += 100 + (streak - 1) * 25 + Math.floor(timeLeft / 10);
      lastFindAt = gameTime; lastFindIdx = best;
      if (hintIdx === best) { hintIdx = -1; hintUntil = 0; }
      spawnBurst(diffs[best].x, diffs[best].y);
      sndCorrect();
      if (foundCount >= diffs.length) completeScene();
      return stateObj(true);
    }
    mistakes++; streak = 0;
    score = Math.max(0, score - 50);
    timeLeft = Math.max(0, timeLeft - 5);
    wrongMarks.push({ panel: panel, x: x, y: y, until: gameTime + 0.9 });
    shakePanel = panel; shakeUntil = gameTime + 0.35;
    sndWrong();
    if (timeLeft <= 0) failScene();
    return stateObj(false);
  }
  function useHint() {
    if (phase !== 'playing' || hintsLeft <= 0 || gameTime < hintReadyAt) return stateObj(false);
    var open = [];
    for (var i = 0; i < scene().diffs.length; i++) if (!found[i]) open.push(i);
    if (!open.length) return stateObj(false);
    hintIdx = open[Math.floor(Math.random() * open.length)];
    hintUntil = gameTime + 2.5;
    hintReadyAt = gameTime + 8;
    hintsLeft--; hintsUsed++;
    sndHint();
    return stateObj(true);
  }
  function togglePause() {
    if (phase === 'playing') { phase = 'paused'; sndClick(); }
    else if (phase === 'paused') { phase = 'playing'; sndClick(); }
    return stateObj(true);
  }
  function restartScene() {
    score = scoreAtStart;
    startScene(sceneIdx, true);
    sndClick();
    return stateObj(true);
  }
  function nextScene() {
    if (sceneIdx < SCENES.length - 1) startScene(sceneIdx + 1, true);
    sndClick();
    return stateObj(true);
  }
  function stateObj(hit) {
    return {
      hit: !!hit,
      scene: sceneIdx + 1,
      found: foundCount,
      total: scene().diffs.length,
      remaining: remaining(),
      score: score,
      timeLeft: Math.round(timeLeft * 10) / 10,
      hints: hintsLeft,
      streak: streak,
      phase: phase,
      mistakes: mistakes,
      stars: stars
    };
  }

  /* ================= drawing the atlas frame ================= */
  function fmtTime(s) {
    s = Math.max(0, Math.ceil(s));
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }
  function fmtScore(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  var footerButtons = [
    { id: 'hint', x: 716, y: 620, w: 104, h: 46 },
    { id: 'zoom', x: 828, y: 620, w: 96, h: 46 },
    { id: 'pause', x: 932, y: 620, w: 96, h: 46 },
    { id: 'restart', x: 1036, y: 620, w: 104, h: 46 },
    { id: 'mute', x: 1148, y: 620, w: 100, h: 46 }
  ];
  function buttonLabel(id) {
    if (id === 'hint') return 'Hint · ' + hintsLeft;
    if (id === 'zoom') return magnifierOn ? 'Zoom ✓' : 'Zoom';
    if (id === 'pause') return phase === 'paused' ? 'Resume' : 'Pause';
    if (id === 'restart') return 'Restart';
    if (id === 'mute') return muted ? 'Sound' : 'Mute';
    return id;
  }
  function drawButton(b, label, active, dim) {
    var hover = mouse.inside && mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
    rrect(ctx, b.x, b.y, b.w, b.h, 9, active ? '#8a6420' : (hover ? '#2c3448' : '#1e2434'));
    ctx.strokeStyle = active ? GOLD : '#46506a'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    var r = 9;
    ctx.moveTo(b.x + r, b.y); ctx.arcTo(b.x + b.w, b.y, b.x + b.w, b.y + b.h, r);
    ctx.arcTo(b.x + b.w, b.y + b.h, b.x, b.y + b.h, r); ctx.arcTo(b.x, b.y + b.h, b.x, b.y, r);
    ctx.arcTo(b.x, b.y, b.x + b.w, b.y, r); ctx.closePath(); ctx.stroke();
    txt(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, '600 16px ' + SANS,
      dim ? '#6a748c' : CREAM);
  }

  function drawMarker(cx, cy, num, pop) {
    var r = 27 * pop;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 6;
    ring(ctx, cx, cy, r, '#ffffff', 5);
    ring(ctx, cx, cy, r - 5, '#d92a3a', 3.4);
    ring(ctx, cx, cy, r + 4.5, GOLD, 2);
    ctx.restore();
    circ(ctx, cx + r * 0.72, cy - r * 0.72, 11, '#d92a3a');
    ring(ctx, cx + r * 0.72, cy - r * 0.72, 11, '#ffffff', 2.4);
    txt(ctx, String(num), cx + r * 0.72, cy - r * 0.72 + 0.5, '700 13px ' + SANS, '#ffffff');
  }

  function drawLivingOverlay(panel) {
    var t = frozen ? 1.35 : gameTime;
    ctx.save();
    ctx.beginPath(); ctx.rect(PX[panel], PY, PW, PH); ctx.clip();
    var i, p;
    if (sceneIdx === 0) { /* harbour sparkle */
      for (i = 0; i < 26; i++) {
        p = scatterPts[i];
        var yy = 352 + (p.y % 108), tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + p.p));
        line(ctx, PX[panel] + p.x, PY + yy, PX[panel] + p.x + 14 * p.s, PY + yy,
          'rgba(255,220,150,' + (0.5 * tw).toFixed(3) + ')', 2.2);
      }
    } else if (sceneIdx === 1) { /* snowfall */
      for (i = 0; i < 55; i++) {
        p = scatterPts[i];
        var sy = (p.y + t * 34 * p.s) % PH;
        var sx = p.x + Math.sin(t * 0.9 + p.p) * 12;
        circ(ctx, PX[panel] + sx, PY + sy, 1.9 * p.s, 'rgba(255,255,255,0.75)');
      }
    } else if (sceneIdx === 2) { /* drifting leaves */
      for (i = 0; i < 26; i++) {
        p = scatterPts[i];
        var ly = (p.y * 0.7 + t * 26 * p.s) % PH;
        var lx = p.x + Math.sin(t * 1.3 + p.p) * 22;
        ctx.save(); ctx.translate(PX[panel] + lx, PY + ly); ctx.rotate(t * 1.4 + p.p);
        ell(ctx, 0, 0, 6.5, 3.6, i % 2 ? 'rgba(232,161,58,0.8)' : 'rgba(217,118,46,0.8)');
        ctx.restore();
      }
    } else if (sceneIdx === 3) { /* café dust motes */
      for (i = 0; i < 30; i++) {
        p = scatterPts[i];
        var my = (p.y + Math.sin(t * 0.4 + p.p) * 14 + PH) % PH;
        circ(ctx, PX[panel] + p.x + Math.sin(t * 0.3 + p.p) * 9, PY + my, 1.7,
          'rgba(255,240,205,0.55)');
      }
    } else if (sceneIdx === 4) { /* glints on brass */
      for (i = 0; i < 20; i++) {
        p = scatterPts[i];
        var tw2 = Math.max(0, Math.sin(t * 2.1 + p.p * 3));
        if (tw2 > 0.72) {
          var gx = PX[panel] + p.x, gy = PY + (p.y % 400);
          line(ctx, gx - 6, gy, gx + 6, gy, 'rgba(255,230,170,0.9)', 1.8);
          line(ctx, gx, gy - 6, gx, gy + 6, 'rgba(255,230,170,0.9)', 1.8);
        }
      }
    } else { /* rising bubbles */
      for (i = 0; i < 34; i++) {
        p = scatterPts[i];
        var by = PH - ((p.y + t * 42 * p.s) % PH);
        var bx = p.x + Math.sin(t * 1.6 + p.p) * 7;
        ring(ctx, PX[panel] + bx, PY + by, 3.4 * p.s, 'rgba(220,245,255,0.65)', 1.6);
      }
    }
    ctx.restore();
  }

  function overlayButtons() {
    if (phase === 'complete') return [{ id: 'next', x: 520, y: 470, w: 240, h: 54, label: 'Next Plate →' }];
    if (phase === 'atlas') return [{ id: 'again', x: 520, y: 492, w: 240, h: 54, label: 'Play Again' }];
    if (phase === 'failed') return [{ id: 'retry', x: 520, y: 452, w: 240, h: 54, label: 'Try This Plate Again' }];
    if (phase === 'paused') return [
      { id: 'resume', x: 520, y: 400, w: 240, h: 54, label: 'Resume' },
      { id: 'restart2', x: 520, y: 468, w: 240, h: 54, label: 'Restart Plate' }
    ];
    return [];
  }
  function drawStar(cx, cy, r, filled) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.46 : r;
      var x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = filled ? GOLD : 'rgba(243,233,210,0.18)';
    ctx.fill();
    ctx.strokeStyle = filled ? '#ffe9b0' : 'rgba(243,233,210,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  }
  function drawOverlay() {
    if (phase === 'playing') return;
    rect(ctx, 0, 0, W, H, 'rgba(8,10,16,0.62)');
    var bw = 560, bh = phase === 'atlas' ? 430 : 380, bx = (W - bw) / 2, by = (H - bh) / 2 - 12;
    rrect(ctx, bx, by, bw, bh, 16, '#171c29');
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + 16, by); ctx.arcTo(bx + bw, by, bx + bw, by + bh, 16);
    ctx.arcTo(bx + bw, by + bh, bx, by + bh, 16); ctx.arcTo(bx, by + bh, bx, by, 16);
    ctx.arcTo(bx, by, bx + bw, by, 16); ctx.closePath(); ctx.stroke();
    var cx = W / 2;
    if (phase === 'paused') {
      txt(ctx, 'PAUSED', cx, by + 84, '700 46px ' + SERIF, CREAM);
      txt(ctx, 'Plate ' + scene().numeral + ' · ' + scene().name, cx, by + 132, '20px ' + SERIF, '#b9c0d4');
      txt(ctx, remaining() + ' differences still hiding', cx, by + 168, '17px ' + SANS, '#8a94ac');
    } else if (phase === 'failed') {
      txt(ctx, 'TIME, GENTLY, RUNS OUT', cx, by + 76, '700 34px ' + SERIF, CREAM);
      txt(ctx, 'You found ' + foundCount + ' of ' + scene().diffs.length + ' on Plate ' + scene().numeral + '.', cx, by + 126, '19px ' + SANS, '#b9c0d4');
      txt(ctx, 'The plate keeps its secrets — for now.', cx, by + 158, 'italic 18px ' + SERIF, '#8a94ac');
    } else if (phase === 'complete' || phase === 'atlas') {
      if (phase === 'atlas') {
        txt(ctx, 'THE ATLAS IS COMPLETE', cx, by + 66, '700 36px ' + SERIF, CREAM);
        txt(ctx, 'Six plates · fifty-four differences · all found', cx, by + 108, 'italic 19px ' + SERIF, '#b9c0d4');
      } else {
        txt(ctx, 'PLATE ' + scene().numeral + ' COMPLETE', cx, by + 66, '700 38px ' + SERIF, CREAM);
        txt(ctx, scene().name + ' — every difference found', cx, by + 108, 'italic 19px ' + SERIF, '#b9c0d4');
      }
      for (var i = 0; i < 3; i++) drawStar(cx - 72 + i * 72, by + 168, 30, i < stars);
      var rows = [
        ['Score', fmtScore(score)],
        ['Time to spare', fmtTime(timeLeft)],
        ['Best streak', '×' + bestStreak],
        ['Mistakes · hints used', mistakes + ' · ' + hintsUsed]
      ];
      for (i = 0; i < rows.length; i++) {
        txt(ctx, rows[i][0], cx - 170, by + 226 + i * 34, '17px ' + SANS, '#8a94ac', 'left');
        txt(ctx, rows[i][1], cx + 170, by + 226 + i * 34, '700 19px ' + SANS, CREAM, 'right');
      }
    }
    var btns = overlayButtons();
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      /* overlay buttons are positioned absolutely; recentre within card */
      b = { id: b.id, x: cx - b.w / 2, y: by + bh - 84 - (btns.length - 1 - j) * 68, w: b.w, h: b.h, label: b.label };
      drawButton(b, b.label, true, false);
      btns[j]._drawn = b;
    }
    drawOverlay._btns = btns;
  }

  function drawMagnifier() {
    if (!magnifierOn && !zHeld) return;
    var panel = -1, lx = 0, ly = 0;
    for (var i = 0; i < 2; i++) {
      if (mouse.x >= PX[i] && mouse.x <= PX[i] + PW && mouse.y >= PY && mouse.y <= PY + PH) {
        panel = i; lx = mouse.x - PX[i]; ly = mouse.y - PY;
      }
    }
    if (panel < 0) return;
    var R = 82, zoom = 2;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 18;
    circ(ctx, mouse.x, mouse.y, R, '#10141f');
    ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, R - 3, 0, TAU); ctx.clip();
    ctx.drawImage(panelCanvases[panel],
      lx - R / zoom, ly - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      mouse.x - R, mouse.y - R, R * 2, R * 2);
    var diffs = scene().diffs;
    for (i = 0; i < diffs.length; i++) {
      if (!found[i]) continue;
      var mx = mouse.x + (diffs[i].x - lx) * zoom;
      var my = mouse.y + (diffs[i].y - ly) * zoom;
      if (Math.hypot(mx - mouse.x, my - mouse.y) < R + 30) drawMarker(mx, my, foundNum[i], 1.5);
    }
    ctx.restore();
    ring(ctx, mouse.x, mouse.y, R, GOLD, 5);
    ring(ctx, mouse.x, mouse.y, R + 4, '#3a2c14', 2.4);
    line(ctx, mouse.x + R * 0.68, mouse.y + R * 0.68, mouse.x + R * 0.68 + 44, mouse.y + R * 0.68 + 44, '#5a4020', 13);
    line(ctx, mouse.x + R * 0.68, mouse.y + R * 0.68, mouse.x + R * 0.68 + 44, mouse.y + R * 0.68 + 44, GOLD, 4);
    txt(ctx, '2×', mouse.x, mouse.y - R - 16, '700 15px ' + SANS, GOLD);
  }

  function draw() {
    var t = frozen ? 1.35 : gameTime;
    vgrad(ctx, 0, 0, W, H, [[0, '#141926'], [0.5, '#0d1017'], [1, '#0a0d13']]);
    /* header */
    txt(ctx, 'A L M O S T', 24, 34, '700 30px ' + SERIF, CREAM, 'left');
    txt(ctx, 'SIX PLATES · FIFTY-FOUR DIFFERENCES', 26, 60, '600 10.5px ' + SANS, '#7d869e', 'left');
    line(ctx, 252, 16, 252, 62, '#333c54', 2);
    var plateTitle = 'PLATE ' + scene().numeral + ' · ' + scene().name + ' — ' + scene().sub.toUpperCase();
    var titleSize = 21;
    ctx.font = '700 ' + titleSize + 'px ' + SERIF;
    while (ctx.measureText(plateTitle).width > 452 && titleSize > 12) {
      titleSize -= 0.5; ctx.font = '700 ' + titleSize + 'px ' + SERIF;
    }
    txt(ctx, plateTitle, 272, 32, '700 ' + titleSize + 'px ' + SERIF, '#e8ddc2', 'left');
    txt(ctx, 'Find the nine quiet changes', 274, 58, 'italic 14.5px ' + SERIF, '#8a94ac', 'left');
    txt(ctx, 'SCORE', 812, 22, '600 11px ' + SANS, '#7d869e', 'right');
    txt(ctx, fmtScore(score), 812, 48, '700 27px ' + SANS, CREAM, 'right');
    txt(ctx, 'STREAK', 936, 22, '600 11px ' + SANS, '#7d869e', 'right');
    txt(ctx, '×' + streak, 936, 48, '700 27px ' + SANS, streak >= 3 ? GOLD : CREAM, 'right');
    if (streak >= 3) txt(ctx, 'ON FIRE', 936, 68, '700 10px ' + SANS, '#e86a5a', 'right');
    var urgent = phase === 'playing' && timeLeft <= 30;
    txt(ctx, 'TIME', 1252, 20, '600 11px ' + SANS, '#7d869e', 'right');
    txt(ctx, fmtTime(timeLeft), 1252, 50, '700 40px ' + SANS,
      urgent && Math.floor(t * 2) % 2 === 0 ? '#e84a5a' : CREAM, 'right');

    /* panels */
    for (var panel = 0; panel < 2; panel++) {
      var shakeX = 0;
      if (!frozen && shakePanel === panel && gameTime < shakeUntil)
        shakeX = Math.sin(gameTime * 70) * 5 * (shakeUntil - gameTime) / 0.35;
      rrect(ctx, PX[panel] - 7, PY - 7, PW + 14, PH + 14, 8, '#232a3d');
      ctx.strokeStyle = '#4a5470'; ctx.lineWidth = 1.6;
      ctx.strokeRect(PX[panel] - 7, PY - 7, PW + 14, PH + 14);
      rrect(ctx, PX[panel] - 3, PY - 3, PW + 6, PH + 6, 5, '#e8ddc2');
      ctx.save();
      ctx.beginPath(); ctx.rect(PX[panel], PY, PW, PH); ctx.clip();
      ctx.drawImage(panelCanvases[panel], PX[panel] + shakeX, PY);
      ctx.restore();
      drawLivingOverlay(panel);
      /* corner label */
      var label = panel === 0 ? 'ORIGINAL' : 'ALMOST';
      rrect(ctx, PX[panel] + 10, PY + 10, 104, 24, 5, 'rgba(13,16,23,0.78)');
      txt(ctx, label, PX[panel] + 62, PY + 23, '700 12.5px ' + SANS, panel === 0 ? '#b9c0d4' : GOLD);
      txt(ctx, panel === 0 ? 'A' : 'B', PX[panel] + PW - 20, PY + 24, '700 15px ' + SERIF, 'rgba(255,255,255,0.75)');
      /* hint ring */
      if (hintIdx >= 0 && (frozen || gameTime < hintUntil)) {
        var hd = scene().diffs[hintIdx];
        var pulse = frozen ? 1 : 1 + Math.sin(gameTime * 7) * 0.13;
        glow(ctx, PX[panel] + hd.x, PY + hd.y, 78 * pulse, 'rgba(255,214,110,0.5)');
        ring(ctx, PX[panel] + hd.x, PY + hd.y, 52 * pulse, GOLD, 4.4);
        ring(ctx, PX[panel] + hd.x, PY + hd.y, 52 * pulse + 9, 'rgba(255,255,255,0.85)', 2.2);
        txt(ctx, '— HINT —', PX[panel] + hd.x, PY + hd.y - 72 * pulse, '700 14px ' + SANS, GOLD);
      }
      /* found markers */
      var diffs = scene().diffs;
      for (var i = 0; i < diffs.length; i++) {
        if (!found[i]) continue;
        var pop = 1;
        if (!frozen && i === lastFindIdx) {
          var age = gameTime - lastFindAt;
          if (age < 0.45) pop = 0.4 + (age / 0.45) * 0.85 - Math.sin(age / 0.45 * Math.PI) * 0.12;
          if (age < 0.8) {
            ring(ctx, PX[panel] + diffs[i].x, PY + diffs[i].y, 30 + age * 70,
              'rgba(255,214,110,' + (0.75 * (1 - age / 0.8)).toFixed(3) + ')', 3.4);
          }
        }
        drawMarker(PX[panel] + diffs[i].x + shakeX, PY + diffs[i].y, foundNum[i], pop);
      }
      /* wrong X */
      for (i = 0; i < wrongMarks.length; i++) {
        var wm = wrongMarks[i];
        if (wm.panel !== panel || gameTime > wm.until) continue;
        var wx = PX[panel] + wm.x, wy = PY + wm.y;
        circ(ctx, wx, wy, 17, 'rgba(20,10,12,0.55)');
        line(ctx, wx - 10, wy - 10, wx + 10, wy + 10, '#e84a5a', 5);
        line(ctx, wx + 10, wy - 10, wx - 10, wy + 10, '#e84a5a', 5);
      }
      /* keyboard crosshair */
      if (cross.visible && cross.panel === panel && phase === 'playing') {
        var cxp = PX[panel] + cross.x, cyp = PY + cross.y;
        ring(ctx, cxp, cyp, 21, '#ffffff', 2.6);
        ring(ctx, cxp, cyp, 25, GOLD, 1.8);
        line(ctx, cxp - 32, cyp, cxp - 12, cyp, '#ffffff', 2.6);
        line(ctx, cxp + 12, cyp, cxp + 32, cyp, '#ffffff', 2.6);
        line(ctx, cxp, cyp - 32, cxp, cyp - 12, '#ffffff', 2.6);
        line(ctx, cxp, cyp + 12, cxp, cyp + 32, '#ffffff', 2.6);
        circ(ctx, cxp, cyp, 2.6, GOLD);
      }
    }
    /* centre divider ornament */
    circ(ctx, 640, 344, 17, '#1e2434'); ring(ctx, 640, 344, 17, GOLD, 2);
    txt(ctx, 'vs', 640, 345, 'italic 700 14px ' + SERIF, GOLD);

    /* bursts */
    for (var bI = 0; bI < bursts.length; bI++) {
      var bp = bursts[bI], bAge = gameTime - bp.born;
      if (bAge > bp.life) continue;
      var bAlpha = 1 - bAge / bp.life;
      for (panel = 0; panel < 2; panel++) {
        ctx.globalAlpha = bAlpha;
        circ(ctx, PX[panel] + bp.x + bp.vx * bAge, PY + bp.y + bp.vy * bAge + 130 * bAge * bAge, bp.s, bp.col);
      }
      ctx.globalAlpha = 1;
    }

    /* footer HUD */
    line(ctx, 16, 614, 1264, 614, '#2c3448', 2);
    txt(ctx, foundCount + ' of ' + scene().diffs.length + ' found · ' + remaining() + ' to go',
      24, 644, '700 35px ' + SANS, CREAM, 'left');
    for (i = 0; i < scene().diffs.length; i++) {
      var px = 38 + i * 30, py = 686;
      if (i < foundCount) { circ(ctx, px, py, 10, GOLD); ring(ctx, px, py, 10, '#ffe9b0', 2); }
      else ring(ctx, px, py, 10, '#5a647e', 2.6);
    }
    txt(ctx, 'Plate ' + (sceneIdx + 1) + ' of 6', 330, 687, '600 15px ' + SANS, '#8a94ac', 'left');
    for (i = 0; i < footerButtons.length; i++) {
      var fb = footerButtons[i];
      var dim = fb.id === 'hint' && (hintsLeft <= 0 || gameTime < hintReadyAt);
      drawButton(fb, buttonLabel(fb.id), fb.id === 'zoom' && magnifierOn, dim);
      if (fb.id === 'hint' && gameTime < hintReadyAt && !frozen) {
        var frac = 1 - (hintReadyAt - gameTime) / 8;
        rect(ctx, fb.x + 6, fb.y + fb.h - 8, (fb.w - 12) * frac, 4, GOLD);
      }
    }
    txt(ctx, '6 plates · 54 differences · 3 hints a plate', 1248, 690, '600 16px ' + SERIF, '#a8b0c4', 'right');
    txt(ctx, 'H hint · P pause · M mute · R restart · arrows + Enter', 1248, 710, '12.5px ' + SANS, '#5f6880', 'right');

    drawMagnifier();

    /* confetti */
    for (i = 0; i < particles.length; i++) {
      var cp = particles[i];
      ctx.save(); ctx.translate(cp.x, cp.y); ctx.rotate(cp.rot);
      rect(ctx, -cp.w / 2, -cp.h / 2, cp.w, cp.h, cp.col);
      ctx.restore();
    }

    drawOverlay();

    /* scene transition fade */
    if (!frozen) {
      var tAge = gameTime - transitionAt;
      if (tAge < 0.55) rect(ctx, 0, 0, W, H, 'rgba(8,10,16,' + (0.85 * (1 - tAge / 0.55)).toFixed(3) + ')');
    }
  }

  /* ================= update loop ================= */
  var lastTs = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    if (!frozen) {
      gameTime += dt;
      if (phase === 'playing') {
        timeLeft -= dt;
        if (timeLeft <= 0) failScene();
      }
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        p.vy = Math.min(p.vy + 60 * dt, 240);
        if (p.y > H + 30) particles.splice(i, 1);
      }
      bursts = bursts.filter(function (b) { return gameTime - b.born <= b.life; });
      wrongMarks = wrongMarks.filter(function (m) { return gameTime <= m.until; });
    }
    draw();
  }

  /* ================= input ================= */
  function toGame(ev) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) / r.width * W,
      y: (ev.clientY - r.top) / r.height * H
    };
  }
  function inRect(p, b) { return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
  function pressButton(id) {
    ensureAudio();
    if (id === 'hint') useHint();
    else if (id === 'zoom') { magnifierOn = !magnifierOn; sndClick(); }
    else if (id === 'pause' || id === 'resume') togglePause();
    else if (id === 'restart' || id === 'restart2' || id === 'retry') restartScene();
    else if (id === 'mute') { muted = !muted; if (!muted) sndClick(); }
    else if (id === 'next') nextScene();
    else if (id === 'again') { score = 0; startScene(0, false); sndClick(); }
  }
  canvas.addEventListener('pointermove', function (ev) {
    var p = toGame(ev);
    mouse.x = p.x; mouse.y = p.y; mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', function () { mouse.inside = false; });
  canvas.addEventListener('pointerdown', function (ev) {
    ensureAudio();
    var p = toGame(ev);
    mouse.x = p.x; mouse.y = p.y; mouse.inside = true;
    var btns = (drawOverlay._btns && phase !== 'playing') ? drawOverlay._btns : [];
    for (var i = 0; i < btns.length; i++) {
      if (btns[i]._drawn && inRect(p, btns[i]._drawn)) { pressButton(btns[i].id); return; }
    }
    for (i = 0; i < footerButtons.length; i++) {
      if (inRect(p, footerButtons[i])) { pressButton(footerButtons[i].id); return; }
    }
    if (phase !== 'playing') return;
    for (var panel = 0; panel < 2; panel++) {
      if (p.x >= PX[panel] && p.x <= PX[panel] + PW && p.y >= PY && p.y <= PY + PH) {
        cross.panel = panel; cross.x = p.x - PX[panel]; cross.y = p.y - PY;
        clickPanel(panel, cross.x, cross.y);
        return;
      }
    }
  });
  window.addEventListener('keydown', function (ev) {
    var k = ev.key;
    if (k === ' ' || k.indexOf('Arrow') === 0) ev.preventDefault();
    ensureAudio();
    var step = ev.shiftKey ? 48 : 18;
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
      cross.visible = true;
      if (k === 'ArrowLeft') {
        cross.x -= step;
        if (cross.x < 0 && cross.panel === 1) { cross.panel = 0; cross.x = PW - 8; }
        cross.x = Math.max(0, Math.min(PW, cross.x));
      } else if (k === 'ArrowRight') {
        cross.x += step;
        if (cross.x > PW && cross.panel === 0) { cross.panel = 1; cross.x = 8; }
        cross.x = Math.max(0, Math.min(PW, cross.x));
      } else if (k === 'ArrowUp') cross.y = Math.max(0, cross.y - step);
      else cross.y = Math.min(PH, cross.y + step);
      if (magnifierOn || zHeld) { mouse.x = PX[cross.panel] + cross.x; mouse.y = PY + cross.y; mouse.inside = true; }
    } else if (k === 'Enter' || k === ' ') {
      if (phase === 'playing' && cross.visible) clickPanel(cross.panel, cross.x, cross.y);
      else if (phase === 'complete') nextScene();
      else if (phase === 'atlas') pressButton('again');
      else if (phase === 'failed') restartScene();
      else if (phase === 'paused') togglePause();
    } else if (k === 'h' || k === 'H') useHint();
    else if (k === 'p' || k === 'P' || k === 'Escape') togglePause();
    else if (k === 'm' || k === 'M') pressButton('mute');
    else if (k === 'r' || k === 'R') restartScene();
    else if (k === 'z' || k === 'Z') {
      if (!zHeld) {
        zHeld = true; mouse.inside = true;
        var inPanel = (mouse.x >= PX[0] && mouse.x <= PX[1] + PW && mouse.y >= PY && mouse.y <= PY + PH);
        if (!inPanel) { mouse.x = PX[cross.panel] + cross.x; mouse.y = PY + cross.y; }
      }
    }
  });
  window.addEventListener('keyup', function (ev) {
    if (ev.key === 'z' || ev.key === 'Z') zHeld = false;
  });

  /* ================= screenshot + test hooks ================= */
  function presetFound(k) {
    for (var i = 0; i < scene().diffs.length && i < k; i++) {
      found[i] = true; foundNum[i] = i + 1;
    }
    foundCount = Math.min(k, scene().diffs.length);
  }
  function init() {
    var params = new URLSearchParams(window.location.search);
    var shot = parseInt(params.get('shot') || '0', 10);
    startScene(0, false);
    if (shot >= 1 && shot <= 4) {
      frozen = true;
      if (shot === 1) {
        startScene(0, false); presetFound(3);
        score = 1240; streak = 3; bestStreak = 3; timeLeft = 192; hintsLeft = 3;
      } else if (shot === 2) {
        startScene(3, false); presetFound(4);
        score = 1680; streak = 2; bestStreak = 4; timeLeft = 164; hintsLeft = 2; hintsUsed = 1;
        hintIdx = 4; hintUntil = Infinity; hintReadyAt = 0;
      } else if (shot === 3) {
        startScene(5, false); presetFound(2);
        score = 860; streak = 1; bestStreak = 2; timeLeft = 141; hintsLeft = 3;
        magnifierOn = true;
        mouse.x = PX[1] + 420; mouse.y = PY + 420; mouse.inside = true;
      } else if (shot === 4) {
        startScene(4, false); presetFound(4);
        score = 2140; streak = 6; bestStreak = 6; timeLeft = 118; hintsLeft = 2; hintsUsed = 1;
      }
      phase = 'playing';
      particles = []; bursts = []; wrongMarks = [];
    } else if (params.get('scene')) {
      var sn = parseInt(params.get('scene'), 10);
      var fk = parseInt(params.get('found') || '0', 10);
      if (sn >= 1 && sn <= SCENES.length) {
        startScene(sn - 1, false);
        if (fk > 0) presetFound(fk);
        if (foundCount >= scene().diffs.length) phase = sceneIdx === SCENES.length - 1 ? 'atlas' : 'complete';
      }
    }
    requestAnimationFrame(frame);
  }

  window.__almost = {
    state: function () { return stateObj(false); },
    clickPanel: function (panel, x, y) {
      var p = (panel === 1 || panel === 'right' || panel === 'B' || panel === 'b') ? 1 : 0;
      return clickPanel(p, x, y);
    },
    hint: function () { return useHint(); },
    diffs: function () {
      return scene().diffs.map(function (d, i) {
        return { x: d.x, y: d.y, r: d.r, label: d.label, found: found[i] };
      });
    },
    scenes: function () {
      return SCENES.map(function (s) {
        return { numeral: s.numeral, name: s.name, sub: s.sub, time: s.time,
          diffs: s.diffs.map(function (d) { return d.label; }) };
      });
    },
    startScene: function (n) { startScene((n || 1) - 1, false); return stateObj(true); },
    next: function () { return nextScene(); },
    restart: function () { return restartScene(); },
    pause: function () { return togglePause(); },
    setMagnifier: function (on, panel, x, y) {
      magnifierOn = !!on;
      if (typeof x === 'number') {
        mouse.x = PX[panel ? 1 : 0] + x; mouse.y = PY + y; mouse.inside = true;
      }
      return stateObj(true);
    },
    setMuted: function (m) { muted = !!m; return stateObj(true); }
  };

  init();
})();
