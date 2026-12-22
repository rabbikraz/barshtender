/* /elk: every frame is worked out from the scroll position alone, so scrolling
   back up rewinds it. Positions are in painting pixels (1600 x 903). */
(function () {
  'use strict';

  // Each bottle: [x, y, width, height, sheet x, sheet y]. The sprite sheet is 4x size.
  var SPRITES = [[377, 595, 43, 148, 0, 0], [414, 597, 42, 147, 208, 0], [453, 599, 46, 145, 416, 0], [494, 598, 46, 146, 624, 0], [536, 597, 43, 148, 832, 0], [572, 596, 42, 150, 1040, 0], [607, 597, 43, 149, 1248, 0], [643, 596, 41, 150, 1456, 0], [678, 597, 42, 149, 1664, 0], [713, 594, 42, 152, 1872, 0], [749, 597, 42, 149, 2080, 0], [791, 598, 41, 148, 2288, 0], [826, 597, 43, 149, 0, 688], [863, 575, 51, 171, 208, 688], [908, 598, 41, 148, 416, 688], [943, 599, 42, 146, 624, 688], [979, 597, 42, 148, 832, 688], [1014, 587, 39, 159, 1040, 688], [1047, 588, 40, 157, 1248, 688], [1080, 589, 36, 156, 1456, 688], [1110, 591, 37, 154, 1664, 688], [1140, 587, 46, 158, 1872, 688], [1179, 589, 35, 156, 2080, 688], [1207, 594, 45, 151, 2288, 688]];
  // Bottles half hidden in the second row: [centre x, top, sprite to use]
  var BACK = [[426, 599, 0], [460, 598, 1], [509, 598, 3], [531, 596, 2], [635, 599, 5], [710, 600, 8],
    [791, 586, 9], [862, 597, 10], [926, 590, 17], [953, 591, 18], [1139, 588, 20]];
  var BIG = 13, AMBER = 23, MIDDLE = 806;
  var IW = 1600, IH = 903, TAU = Math.PI * 2;

  var stage = document.getElementById('stage'), track = document.getElementById('track');
  var canvas = document.getElementById('scene'), ctx = canvas.getContext('2d');
  var cap = document.getElementById('cap'), hint = document.getElementById('hint'), msg = document.getElementById('msg');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var img = {}, W = 0, H = 0, dpr = 1, backdrop;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function span(v, a, b) { return clamp((v - a) / (b - a)); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function outBack(t) { t -= 1; return 1 + t * t * (2.7 * t + 1.7); }
  function rnd(n) { var s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }

  /* ---------- Timeline (in beats) ---------- */
  var order = [0, 23, 1, 22, 2, 21, 3, 20, 4, 19, 5, 18, 6, 17, 7, 16, 8, 15, 9, 14, 10, 12, 11];
  // How each one leaves: s = smash on screen, r = rocket, b = boomerang, d = drops off the table
  var STYLE = 'ssrsbsdssrsbssdsrsbssss';
  var LONG = { 6: 1, 12: 1.1, 19: 1.1 }; // extra beats of silence after these (the fake-outs)
  var throws = [], fakes = [], t = 1.2;
  order.forEach(function (s, k) {
    var o = SPRITES[s];
    throws.push({ s: s, x: o[0], y: o[1], t: t, d: 1.9, style: STYLE[k], side: k % 2 ? 1 : -1, n: k, front: true });
    if (LONG[k]) { fakes.push([t + 1, t + 1 + LONG[k] + 0.7]); t += LONG[k]; }
    t += k < 2 ? 1.5 : 1;
  });
  BACK.forEach(function (b, i) {
    var o = SPRITES[b[2]], near = null;
    throws.slice(0, order.length).forEach(function (f) {
      if (!near || Math.abs(f.x + 21 - b[0]) < Math.abs(near.x + 21 - b[0])) near = f;
    });
    throws.push({ s: b[2], x: b[0] - o[2] / 2, y: b[1], t: near.t + 0.55, d: 1.8, style: 's', side: -near.side, n: 40 + i });
  });
  var LAST = t + 1.1;               // everyone else has gone
  var SCOOT = LAST + 0.6, READY = SCOOT + 1.4, JUMP = READY + 2.4, DIVE = JUMP + 2.4, HIT = DIVE + 0.9, END = HIT + 4;
  var drawOrder = throws.filter(function (o) { return !o.front; }).concat(throws.filter(function (o) { return o.front; }));

  var CAPTIONS = [
    [2.3, 4, 'We asked nicely.'],
    [5, 7.4, 'Those were kosher.'],
    [fakes[0][0], fakes[0][1], 'Here comes the big one!'],
    [fakes[0][1] + 0.2, fakes[0][1] + 2, 'Just kidding.'],
    [fakes[1][0] - 2.6, fakes[1][0] - 0.6, 'There is a perfectly good menu page.'],
    [fakes[1][0], fakes[1][1], 'Okay, this time for real.'],
    [fakes[1][1] + 0.2, fakes[1][1] + 2, 'You fell for it again.'],
    [fakes[2][0] - 3, fakes[2][0] - 0.8, 'Your mother would be so proud.'],
    [fakes[2][0], fakes[2][1], 'Last chance to turn back.'],
    [LAST - 0.2, SCOOT + 0.2, 'One bottle left.'],
    [SCOOT + 0.5, READY + 0.4, 'It moved.'],
    [READY + 0.8, JUMP, 'Scroll at your own risk.']
  ];

  /* ---------- Splatters, drawn once and reused ---------- */
  function makeSplat(seed, amber) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), i, a, r;
    c.width = c.height = 512; g.translate(256, 256);
    function blob(x, y, size, points, rough, sd) {
      var pts = [];
      for (i = 0; i < points; i++) {
        a = i / points * TAU; r = size * (1 - rough / 2 + rough * rnd(sd + i * 3.1));
        if (rnd(sd + i * 7.7) > 0.8) r *= 1.22;
        pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
      g.beginPath();
      for (i = 0; i < points; i++) {
        var p = pts[i], q = pts[(i + 1) % points];
        g[i ? 'quadraticCurveTo' : 'moveTo'].apply(g, i ? [p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2] : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
      }
      g.quadraticCurveTo(pts[0][0], pts[0][1], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
      g.fill();
    }
    var tone = amber ? ['#8a4a08', '#c9801c', '#f0b654'] : ['#43050f', '#76102a', '#a62743'];
    function drops(k) {
      for (var j = 0; j < 46; j++) {
        var an = rnd(seed + j) * TAU, far = 112 + rnd(seed + j * 2.3) * 125, s = (2 + Math.pow(rnd(seed + j * 5.1), 3) * 13) * k;
        g.save(); g.rotate(an); g.beginPath(); g.ellipse(far, 0, s * (1.2 + rnd(seed + j * 8.3) * 3.2), s, 0, 0, TAU); g.fill(); g.restore();
      }
    }
    g.fillStyle = tone[0]; blob(0, 0, 116, 34, 0.42, seed); drops(1);
    g.fillStyle = tone[1]; blob(-2, -3, 110, 34, 0.42, seed); drops(0.8);
    g.fillStyle = tone[2]; g.globalAlpha = 0.5; blob(-34, -40, 26, 9, 0.6, seed + 9);
    g.globalAlpha = 0.35; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-52, -56, 17, 6, -0.7, 0, TAU); g.fill();
    return c;
  }
  var splats = [makeSplat(3), makeSplat(17), makeSplat(29), makeSplat(41)], amberSplat = makeSplat(53, true);

  /* ---------- Camera ---------- */
  function camera(u) {
    var cover = Math.max(W / IW, H / IH);
    var s0 = Math.min(cover, W / 960), s1 = Math.max(cover, s0 * 1.75);
    var z = smooth(span(u, 5, READY)), s = mix(s0, s1, z);
    function place(size, full, focus) {
      var v = size / 2 - focus * s;
      return full * s <= size ? (size - full * s) / 2 : Math.min(0, Math.max(size - full * s, v));
    }
    return { s: s, x: place(W, IW, 803), y: place(H, IH, mix(450, 610, z)) };
  }

  /* ---------- Pieces ---------- */
  function sprite(s, w, h) {
    var o = SPRITES[s];
    ctx.drawImage(img.bottles, o[4], o[5], o[2] * 4, o[3] * 4, -w / 2, -h / 2, w, h);
  }
  function rest(o, cam) {
    var d = SPRITES[o.s];
    return { x: cam.x + (o.x + d[2] / 2) * cam.s, y: cam.y + (o.y + d[3] / 2) * cam.s, w: d[2] * cam.s, h: d[3] * cam.s };
  }
  function target(o) {
    return { x: W * (o.side < 0 ? 0.04 + rnd(o.n) * 0.2 : 0.76 + rnd(o.n) * 0.2), y: H * (0.14 + rnd(o.n + 60) * 0.6) };
  }
  // Rock a bottle on its base
  function rock(r, angle, lift) {
    ctx.save(); ctx.translate(r.x, r.y + r.h / 2 - (lift || 0)); ctx.rotate(angle); ctx.translate(0, -r.h / 2);
  }
  function shadow(r) {
    ctx.fillStyle = 'rgba(20,10,4,.38)';
    ctx.beginPath(); ctx.ellipse(r.x, r.y + r.h / 2 - r.w * 0.03, r.w * 0.56, r.w * 0.1, 0, 0, TAU); ctx.fill();
  }

  function drawSitting(o, u, cam) {
    var q = (u - o.t) / o.d;
    if (q >= 0.2 || (calm.matches && q >= 0.5)) return;
    var r = rest(o, cam), wind = calm.matches ? 0 : span(q, 0, 0.2);
    shadow(r);
    rock(r, Math.sin(wind * TAU * 3) * 0.13 * wind, 0);
    if (calm.matches) ctx.globalAlpha = 1 - span(q, 0, 0.5);
    ctx.scale(1 + wind * 0.09, 1 - wind * 0.1); ctx.translate(0, r.h * wind * 0.05);
    sprite(o.s, r.w, r.h); ctx.restore();
  }

  function drawFlying(o, u, cam) {
    var q = (u - o.t) / o.d;
    if (calm.matches || q < 0.2 || q >= 1) return;
    var f = (q - 0.2) / 0.8, r = rest(o, cam), g = target(o), grow = Math.min(W * 1.15, H) * 0.8 / r.h;
    var x, y, k, a, spin = (1.2 + rnd(o.n + 5) * 1.6) * o.side;
    if (o.style === 'r') {              // rocket: shivers, then straight up on a jet of wine
      var up = f * f;
      x = r.x + Math.sin(f * 26) * r.w * 0.12 * (1 - f); y = r.y - up * (r.y + r.h * 3); k = 1 + f * 0.9; a = Math.PI * smooth(span(f, 0, 0.25)) ;
      ctx.fillStyle = '#8d1b36';
      for (var i = 0; i < 16; i++) {
        var age = i / 16, back = Math.max(0, f - age * 0.4), by = r.y - back * back * (r.y + r.h * 3);
        ctx.globalAlpha = (1 - age) * 0.8;
        ctx.beginPath(); ctx.arc(r.x + (rnd(o.n + i) - 0.5) * r.w * age * 3.5, by + r.h * 0.5 * k, r.w * (0.1 + age * 0.3), 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (o.style === 'd') {       // slips off the front of the table
      x = r.x + o.side * W * 0.1 * f; y = r.y - Math.sin(Math.min(1, f * 2) * Math.PI) * r.h * 0.5 + f * f * f * (H + r.h * 3 - r.y); k = 1 + f * 1.7; a = o.side * f * f * 7;
    } else if (o.style === 'b') {       // boomerang: loops round the room first
      var loop = Math.sin(f * Math.PI), e = f * f * f;
      x = mix(r.x, g.x, e) - o.side * loop * W * 0.34; y = mix(r.y, g.y, e) - Math.sin(Math.min(1, f * 1.4) * Math.PI) * H * 0.42; k = mix(1, grow, e); a = spin * 16 * f;
    } else {                            // straight at you
      var z = f * f * (0.35 + 0.65 * f);
      x = mix(r.x, g.x, z); y = mix(r.y, g.y, z) - Math.sin(f * Math.PI) * H * 0.2; k = mix(1, grow, z); a = spin * f * 5;
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); sprite(o.s, r.w * k, r.h * k); ctx.restore();
  }

  function smashes(o) { return o.style === 's' || o.style === 'b'; }

  function drawSplat(o, u) {
    var age = u - (o.t + o.d);
    if (!smashes(o) || age < 0 || age > 5.5 || calm.matches && age > 4) return;
    var g = target(o), size = Math.min(W, H) * (0.46 + rnd(o.n + 8) * 0.3), fade = 1 - span(age, 2.6, 5.5), amber = o.s === AMBER;
    var grow = 0.35 + 0.65 * outBack(span(age, 0, 0.3)), slide = age * age * H * 0.004;
    ctx.save(); ctx.globalAlpha = fade * (amber ? 0.88 : 0.95); ctx.translate(g.x, g.y + slide);
    ctx.fillStyle = amber ? '#c9801c' : '#76102a';
    for (var i = 0; i < 5; i++) {       // drips
      var dx = (rnd(o.n + i * 4) - 0.5) * size * 0.36, w = size * (0.012 + rnd(o.n + i) * 0.012), len = size * (0.15 + age * (0.04 + rnd(o.n + i * 9) * 0.1)) * span(age, 0, 0.6);
      ctx.beginPath(); ctx.moveTo(dx - w, 0); ctx.lineTo(dx - w * 0.7, len); ctx.arc(dx, len, w * 1.15, Math.PI, 0, true); ctx.lineTo(dx + w, 0); ctx.fill();
    }
    ctx.save(); ctx.rotate(rnd(o.n + 3) * TAU); ctx.scale(grow, grow);
    ctx.drawImage(amber ? amberSplat : splats[o.n % 4], -size / 2, -size / 2, size, size); ctx.restore();
    ctx.restore();
    shards(g.x, g.y, span(age, 0, 0.8), o.n, size, 14);
  }

  function shards(x, y, p, seed, size, count) {
    if (p <= 0 || p >= 1 || calm.matches) return;
    for (var i = 0; i < count; i++) {
      var a = rnd(seed + i * 2.7) * TAU, d = size * (0.15 + rnd(seed + i) * 0.75) * (1 - (1 - p) * (1 - p)), s = size * (0.02 + rnd(seed + i * 6) * 0.045);
      ctx.save(); ctx.globalAlpha = 1 - p * p; ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d + p * p * size * 0.5); ctx.rotate(a + p * 9 * (i % 2 ? 1 : -1));
      ctx.fillStyle = i % 3 ? '#2f5a2a' : '#a9cf9c';
      ctx.beginPath(); ctx.moveTo(-s, -s * 0.5); ctx.lineTo(s * 1.2, -s * 0.2); ctx.lineTo(s * 0.1, s); ctx.fill(); ctx.restore();
    }
  }

  // The big bottle: fakes a launch three times, shuffles to the middle, then goes
  function drawBig(u, now, cam) {
    if (u >= HIT) return;
    var d = SPRITES[BIG], o = { s: BIG, x: d[0], y: d[1] }, shift = 0, hop = 0, a = 0, still = calm.matches;
    if (!still) fakes.forEach(function (f) {
      var p = span(u, f[0], f[1]);
      if (p > 0 && p < 1) { a = Math.sin(p * TAU * 6) * 0.17 * Math.sin(p * Math.PI); hop = Math.abs(Math.sin(p * Math.PI * 3)) * 16 * p; }
    });
    var walk = span(u, SCOOT, READY);
    shift = smooth(walk) * (MIDDLE - (o.x + d[2] / 2));
    if (!still && walk > 0 && walk < 1) { a = Math.sin(walk * TAU * 4) * 0.12; hop = Math.abs(Math.sin(walk * TAU * 4)) * 5; }
    var tense = span(u, READY + 0.8, JUMP);
    if (!still && u < JUMP) a += Math.sin(now / 22) * 0.035 * tense;
    o.x += shift;
    var r = rest(o, cam), up = still ? 0 : outBack(span(u, JUMP, JUMP + 0.8));
    if (u < JUMP) { shadow(r); rock(r, a, hop * cam.s); sprite(BIG, r.w, r.h); ctx.restore(); return; }
    var dive = span(u, DIVE, HIT); dive = dive * dive * dive;
    if (still) { ctx.globalAlpha = 1 - span(u, JUMP, JUMP + 0.8); ctx.save(); ctx.translate(r.x, r.y); sprite(BIG, r.w, r.h); ctx.restore(); ctx.globalAlpha = 1; return; }
    // Floats off to the side so the apron can be read, then dives at the screen
    var x = r.x + up * r.w * 2.5, y = r.y - up * r.h * 0.55 + Math.sin(now / 260) * 5 * up, k = mix(1, Math.max(W, H) * 1.7 / r.h, dive);
    ctx.save(); ctx.translate(mix(x, W / 2, dive), mix(y, H / 2, dive)); ctx.rotate(up * 0.35 + dive * 9); sprite(BIG, r.w * k, r.h * k); ctx.restore();
  }

  /* ---------- Cartoon reactions, drawn over the face like stickers ---------- */
  function drawFace(u, now, cam) {
    if (u < 3.4) return;
    var wild = span(u, 6, LAST), cool = span(u, JUMP + 0.3, JUMP + 1.1), dizzy = u > fakes[2][1] && u < SCOOT;
    ctx.save(); ctx.translate(cam.x + 769 * cam.s, cam.y + 494 * cam.s); ctx.rotate(-0.41); ctx.scale(cam.s, cam.s);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var hit = 0;
    throws.forEach(function (o) { var p = span(u, o.t + o.d * 0.2, o.t + o.d * 0.7); if (p > 0 && p < 1) hit = Math.max(hit, Math.sin(p * Math.PI)); });
    if (cool < 1) {
      if (u > 6) [-14.4, 14.4].forEach(function (x, i) {
        var pop = outBack(span(u, 6, 6.6)), r = (8 + wild * 5 + hit * 2) * pop * (i ? 1 : 0.9);
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#17142e'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(x, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
        if (dizzy) {
          ctx.beginPath();
          for (var j = 0; j < 40; j++) { var a = j * 0.42 + u * 5 * (i ? 1 : -1), rr = r * 0.88 * j / 40; ctx.lineTo(x + Math.cos(a) * rr, Math.sin(a) * rr); }
          ctx.stroke();
        } else {
          var look = u * 2.1 + i * wild * 1.9;
          ctx.fillStyle = '#17142e'; ctx.beginPath(); ctx.arc(x + Math.cos(look) * r * 0.42, Math.sin(look) * r * 0.42, r * 0.44, 0, TAU); ctx.fill();
        }
      });
      // Eyebrows leave the head as things get worse
      ctx.strokeStyle = '#2b2320'; ctx.lineWidth = 3.4;
      var lift = 12 + wild * 15 + hit * 7;
      ctx.beginPath(); ctx.moveTo(-22, -lift + 2); ctx.quadraticCurveTo(-14, -lift - 7, -6, -lift); ctx.moveTo(7, -lift - 1); ctx.quadraticCurveTo(15, -lift - 9, 23, -lift); ctx.stroke();
      if (wild > 0.3) {                 // jaw
        var open = (4 + wild * 9) * (0.55 + hit * 0.6);
        ctx.save(); ctx.translate(-1, 27 + open * 0.4); ctx.fillStyle = '#4a0a16'; ctx.strokeStyle = '#17142e'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.ellipse(0, 0, 9, open, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e5707f'; ctx.beginPath(); ctx.ellipse(0, open * 0.5, 5.5, open * 0.38, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
      if (u > 8) for (var i = 0; i < 3; i++) { // sweat
        var p = (u * 0.8 + i / 3) % 1;
        ctx.globalAlpha = 1 - p; ctx.fillStyle = '#9fdcff';
        ctx.beginPath(); ctx.arc((i % 2 ? -1 : 1) * (28 + p * 16), -16 + p * 34 - i * 5, 2.8, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (cool > 0) {                     // composure regained
      ctx.translate(0, -90 * (1 - smooth(cool))); ctx.globalAlpha = clamp(cool * 3);
      ctx.fillStyle = '#0d0b18'; ctx.beginPath();
      ctx.moveTo(-28, -8); ctx.lineTo(29, -8); ctx.lineTo(27, 5); ctx.quadraticCurveTo(24, 11, 13, 10); ctx.quadraticCurveTo(4, 9, 2, -2); ctx.lineTo(-2, -2); ctx.quadraticCurveTo(-4, 9, -13, 10); ctx.quadraticCurveTo(-24, 11, -26, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-21, 3); ctx.lineTo(-14, -5); ctx.moveTo(8, 3); ctx.lineTo(15, -5); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- Frame ---------- */
  function draw(u, now) {
    var cam = camera(u), shake = 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (u < HIT + 0.9) {
      if (!calm.matches) throws.forEach(function (o) { var a = u - o.t - o.d; if (smashes(o) && a > 0 && a < 0.4) shake = Math.max(shake, 1 - a / 0.4); });
      ctx.save();
      ctx.translate(Math.sin(u * 90) * shake * 7, Math.cos(u * 70) * shake * 6);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(backdrop, -20, -20, W + 40, H + 40);
      ctx.fillStyle = 'rgba(10,9,19,.62)'; ctx.fillRect(-20, -20, W + 40, H + 40);
      ctx.drawImage(img.scene, cam.x, cam.y, IW * cam.s, IH * cam.s);
      if (cam.y > 1) { ctx.fillStyle = '#b08a3c'; ctx.fillRect(-20, cam.y - 5, W + 40, 5); ctx.fillRect(-20, cam.y + IH * cam.s, W + 40, 5); }
      ctx.save(); ctx.beginPath(); ctx.rect(cam.x, cam.y, IW * cam.s, 693 * cam.s); ctx.clip();
      ctx.drawImage(img.apron, cam.x + 690 * cam.s, cam.y + 520 * cam.s, 245 * cam.s, 180 * cam.s);
      if (u >= READY) {                   // stitched on once the last bottle is standing in front of it
        ctx.fillStyle = '#cfe8ca'; ctx.textAlign = 'center';
        ctx.font = '900 ' + 15 * cam.s + 'px Archivo, sans-serif';
        ctx.fillText('NICE', cam.x + MIDDLE * cam.s, cam.y + 660 * cam.s); ctx.fillText('TRY.', cam.x + MIDDLE * cam.s, cam.y + 675 * cam.s);
      }
      ctx.restore();
      drawFace(u, now, cam);
      drawOrder.forEach(function (o) { if (!o.front) drawSitting(o, u, cam); });
      drawOrder.forEach(function (o) { if (o.front) drawSitting(o, u, cam); });
      if (u < JUMP) drawBig(u, now, cam);
      throws.forEach(function (o) { drawSplat(o, u); });
      throws.forEach(function (o) { drawFlying(o, u, cam); });
      if (u >= JUMP) drawBig(u, now, cam);
      ctx.restore();
    }
    var flood = span(u, calm.matches ? JUMP + 2.4 : HIT, HIT + 0.8);
    if (flood > 0) {
      var big = Math.max(W, H) * (0.6 + flood * 4.4);
      if (!calm.matches && flood < 1) {
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(0.4); ctx.drawImage(splats[1], -big / 2, -big / 2, big, big); ctx.restore();
      }
      ctx.globalAlpha = smooth(span(flood, 0.35, 1)); ctx.fillStyle = '#5e0b1e'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha *= 0.4;   // leftover wine marks behind the message
      [[0.9, 0.16, 0.7, 0], [0.8, 0.88, 0.9, 2], [0.02, 0.95, 0.6, 3]].forEach(function (m) { var s = Math.min(W, H) * m[2]; ctx.drawImage(splats[m[3]], W * m[0] - s / 2, H * m[1] - s / 2, s, s); });
      ctx.restore(); ctx.globalAlpha = 1;
      shards(W / 2, H / 2, span(u, HIT, HIT + 1), 90, Math.max(W, H) * 0.9, 34);
    }
    overlay(u);
  }

  function overlay(u) {
    hint.style.opacity = 1 - span(u, 0.3, 1);
    var on = 0, text = '';
    CAPTIONS.forEach(function (c) { if (u > c[0] && u < c[1]) { on = Math.min(span(u, c[0], c[0] + 0.25), 1 - span(u, c[1] - 0.25, c[1])); text = c[2]; } });
    if (text && cap.textContent !== text) cap.textContent = text;
    cap.style.opacity = on;
    var m = smooth(span(u, HIT + 0.6, HIT + 1.3));
    msg.style.opacity = m; msg.style.transform = calm.matches ? '' : 'scale(' + (1.12 - 0.12 * m) + ')';
  }

  /* ---------- Loop ---------- */
  var u = -1, last = '';
  function goal() { var r = track.getBoundingClientRect(); return clamp(-r.top / (r.height - H)) * END; }
  function frame(now) {
    requestAnimationFrame(frame);
    if (track.getBoundingClientRect().bottom < -50) return;
    var g = goal();
    u = u < 0 || Math.abs(g - u) > 6 ? g : Math.abs(g - u) < 0.002 ? g : u + (g - u) * 0.16;
    var alive = !calm.matches && u > READY && u < HIT, key = u + '|' + W + '|' + H + '|' + calm.matches;
    if (key === last && !alive) return;   // nothing moved, so save the battery
    last = key; draw(u, now);
  }
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); last = '';
  }
  function load(name) {
    return new Promise(function (ok, fail) { var i = new Image(); i.onload = function () { img[name] = i; ok(); }; i.onerror = fail; i.src = 'assets/elk/' + name + '.webp'; });
  }

  Promise.all(['scene', 'bottles', 'apron'].map(load)).then(function () {
    backdrop = document.createElement('canvas'); backdrop.width = 24; backdrop.height = 14;
    backdrop.getContext('2d').drawImage(img.scene, 0, 0, 24, 14);
    resize(); addEventListener('resize', resize); requestAnimationFrame(frame);
  }).catch(function () { hint.textContent = 'The painting did not load. Refresh to try again.'; });

  var receipt = document.getElementById('receipt');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e, ob) { if (e[0].isIntersecting) { receipt.classList.add('printed'); ob.disconnect(); } }, { threshold: 0, rootMargin: '0px 0px -25% 0px' }).observe(document.querySelector('.elk-bill'));
  } else receipt.classList.add('printed');
  document.getElementById('again').addEventListener('click', function () { scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); });
})();
