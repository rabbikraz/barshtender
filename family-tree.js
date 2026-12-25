/* Family tree app: ancestor fan, person panel, artifacts, timeline, places, book.
   All records come from family-data.js, family-ancestors.js and family-people.js. */
(function () {
  'use strict';
  var F = window.FAMILY, ANC = window.FAMILY_ANC || [], ALL = window.FAMILY_ALL || [], WORLD = window.FAMILY_WORLD || [];
  var SELF = 'leibel';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  var ICONS = {"doc": "<path d=\"M5 2.500h6.500L15 6v11.500H5z\"/><path d=\"M11.500 2.500V6H15M7.500 10h5M7.500 13h5\"/>", "tree": "<circle cx=\"5\" cy=\"5\" r=\"2.200\"/><circle cx=\"15\" cy=\"5\" r=\"2.200\"/><circle cx=\"10\" cy=\"15\" r=\"2.200\"/><path d=\"M5 7.200V10h10V7.200M10 10v2.800\"/>", "center": "<circle cx=\"10\" cy=\"10\" r=\"6.500\"/><circle cx=\"10\" cy=\"10\" r=\"1.600\"/><path d=\"M10 1.500v3M10 15.500v3M1.500 10h3M15.500 10h3\"/>", "paths": "<path d=\"M3 6h9a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h9\"/><circle cx=\"3\" cy=\"6\" r=\"1.300\"/><circle cx=\"17\" cy=\"18\" r=\"1.300\" transform=\"translate(0 -4)\"/>", "chev": "<path d=\"M7.500 5 12.500 10l-5 5\"/>", "dots": "<circle cx=\"4.500\" cy=\"10\" r=\"1\" fill=\"currentColor\"/><circle cx=\"10\" cy=\"10\" r=\"1\" fill=\"currentColor\"/><circle cx=\"15.500\" cy=\"10\" r=\"1\" fill=\"currentColor\"/>", "x": "<path d=\"M5 5l10 10M15 5 5 15\"/>", "back": "<path d=\"M12.500 5 7.500 10l5 5\"/>", "search": "<circle cx=\"9\" cy=\"9\" r=\"5.500\"/><path d=\"M13.200 13.200 17 17\"/>", "compare": "<rect x=\"3\" y=\"4\" width=\"6\" height=\"12\" rx=\"1\"/><rect x=\"11\" y=\"4\" width=\"6\" height=\"12\" rx=\"1\"/>"};
  function icon(k) { var sp = document.createElement('span'); sp.className = 'ic'; sp.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true">' + ICONS[k] + '</svg>'; return sp; }
  var TIER = { record: 'Record', memory: 'Family memory', lead: 'Lead', search: 'Searched' };

  /* ================= records ================= */
  var P = {};
  F.people.forEach(function (p) { P[p.id] = p; });
  // line codes for the curated ancestors, then attach the deeper ones from the relative's tree
  var byCode = {};
  (function code(id, c) {
    var p = P[id]; if (!p || byCode[c]) return;
    byCode[c] = id;
    if (p.father) code(p.father, c + 'F');
    if (p.mother) code(p.mother, c + 'M');
  })(SELF, '');
  ANC.forEach(function (a) {
    var id = 'x' + a.c;
    P[id] = { id: id, name: a.n.replace(/ Unknown$/, '').replace(/^Unknown ?/, '') || 'Name unknown', tier: 'lead', anc: a,
      years: a.b && a.d ? a.b + ' to ' + a.d : a.b ? 'born ' + a.b : a.d ? 'died ' + a.d : '',
      summary: "Named in a relative's online family tree, which cites no records. Nothing here has been checked yet.",
      facts: [{ t: 'Listed as Leibel\'s ' + a.r.charAt(0).toLowerCase() + a.r.slice(1) + (a.p ? ', of ' + a.p : '') + '.', tier: 'lead', src: ['tree'] }] };
    byCode[a.c] = id;
  });
  Object.keys(byCode).forEach(function (c) {
    var p = P[byCode[c]];
    if (!p.father && byCode[c + 'F']) p.father = byCode[c + 'F'];
    if (!p.mother && byCode[c + 'M']) p.mother = byCode[c + 'M'];
  });
  var kids = {}, mates = {};
  function link(m, a, b) { (m[a] = m[a] || []).indexOf(b) < 0 && m[a].push(b); }
  Object.keys(P).forEach(function (id) {
    var p = P[id];
    if (p.father && P[p.father]) link(kids, p.father, id);
    if (p.mother && P[p.mother]) link(kids, p.mother, id);
    if (p.father && p.mother && P[p.father] && P[p.mother]) { link(mates, p.father, p.mother); link(mates, p.mother, p.father); }
    (p.spouse || []).forEach(function (s) { if (P[s]) { link(mates, id, s); link(mates, s, id); } });
  });
  function siblings(id) {
    var p = P[id], out = [];
    Object.keys(P).forEach(function (o) { var q = P[o]; if (o !== id && ((p.father && q.father === p.father) || (p.mother && q.mother === p.mother))) out.push(o); });
    return out;
  }
  function given(p) { return p.short || p.name.replace(/\(.*?\)/g, '').trim().split(/[ ,]/)[0]; }
  function initials(p) { var w = (p.short ? p.short + ' ' + p.name.split(' ').pop() : p.name).replace(/\(.*?\)|,.*$/g, '').trim().split(/\s+/); return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); }
  function lifespan(p) {
    if (p.living || !p.years) return '';
    var y = p.years.replace(/about /g, 'c. ');
    if (/ to /.test(y)) return y.replace(' to ', ' – ');
    return y.charAt(0).toUpperCase() + y.slice(1);
  }
  function ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function kinWord(depth, slot) {
    var m = slot === 0;
    if (depth === 1) return m ? 'Father' : 'Mother';
    if (depth === 2) return m ? 'Grandfather' : 'Grandmother';
    if (depth === 3) return m ? 'Great-grandfather' : 'Great-grandmother';
    return ord(depth - 2) + ' great-' + (m ? 'grandfather' : 'grandmother');
  }

  /* ================= fan layout ================= */
  var D2R = Math.PI / 180, START = -194 * D2R, SWEEP = 208 * D2R, HUB = 46;
  function edge(d) { return HUB + 44 * Math.min(d, 2) + 21 * Math.max(d - 2, 0); }
  var PAPER = [248, 248, 242];
  var PARENT = [[208, 197, 175], [175, 197, 208]];
  var FAMILYC = [[212, 201, 183], [190, 218, 186], [183, 202, 212], [209, 188, 185]];
  function mix(c, t) { return 'rgb(' + c.map(function (v, i) { return Math.round(v + (PAPER[i] - v) * t); }).join(',') + ')'; }
  function colorOf(d, k) {
    if (d === 1) return mix(PARENT[k], 0);
    return mix(FAMILYC[Math.floor(k / Math.pow(2, d - 2))], Math.max(0, Math.min(0.49, (d - 2) * 0.031)));
  }
  var root = SELF, maxDepthData = 0, limit = 19, occ = [], slot = {};
  function buildFan() {
    occ = []; slot = {}; maxDepthData = 0;
    var seen = {};
    (function walk(id, d, k) {
      if (!id || !P[id] || seen[id]) return;
      if (d > maxDepthData) maxDepthData = d;
      if (d > limit - 1) return;
      if (d > 0) {
        var n = Math.pow(2, d), o = { id: id, d: d, k: k, a0: START + SWEEP * k / n, a1: START + SWEEP * (k + 1) / n, r0: edge(d - 1), r1: edge(d), fill: colorOf(d, k) };
        occ.push(o); slot[d + ':' + k] = o;
      }
      seen[id] = true;
      walk(P[id].father, d + 1, k * 2);
      walk(P[id].mother, d + 1, k * 2 + 1);
      delete seen[id];
    })(root, 0, 0);
  }
  function fullDepth() { // deepest generation in the data for this root, ignoring the limit
    var m = 0;
    (function w(id, d, g) { if (!id || !P[id] || g[id] || d > 40) return; if (d > m) m = d; g[id] = 1; w(P[id].father, d + 1, g); w(P[id].mother, d + 1, g); delete g[id]; })(root, 0, {});
    return m + 1;
  }
  function occOf(id) { for (var i = 0; i < occ.length; i++) if (occ[i].id === id) return occ[i]; return null; }
  function pathCount(id) { var n = 0; occ.forEach(function (o) { if (o.id === id) n++; }); return n; }

  /* ================= fan camera and drawing ================= */
  var cv = $('fan'), ctx = cv.getContext('2d'), tip = $('tip');
  var W = 0, H = 0, dpr = 1, cam = { x: 0, y: 0, s: 1 }, hover = null, picked = null, anim = null, dirty = true;
  var fontsReady = false;
  function resize() {
    var r = cv.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    dirty = true;
  }
  function fitCam() {
    var minX = -60, maxX = 60, minY = -HUB, maxY = 70;
    var per = {}; occ.forEach(function (o) { per[o.d] = (per[o.d] || 0) + 1; });
    occ.forEach(function (o) {
      if (o.d > 3 && per[o.d] < 5) return; // a single long line runs off the page instead of shrinking everything
      [[o.r1, o.a0], [o.r1, o.a1], [o.r1, (o.a0 + o.a1) / 2]].forEach(function (q) {
        var x = q[0] * Math.cos(q[1]), y = q[0] * Math.sin(q[1]);
        if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      });
    });
    var narrow = W < 820, top = narrow ? 76 : 108, side = narrow ? 14 : 70, bottom = narrow ? 150 : 110;
    var cx = W / 2, cy = Math.max(top + 120, H * (narrow ? 0.62 : 0.726));
    var s = Math.min((cy - top) / -minY, (cx - side) / Math.max(-minX, maxX), (H - cy - bottom) / maxY, 2.6);
    return { x: cx, y: cy, s: Math.max(s, 0.2) };
  }
  function setCam(c) { cam.x = c.x; cam.y = c.y; cam.s = c.s; dirty = true; $('zoomLbl').textContent = Math.round(cam.s * 15) + '%'; }
  function animateTo(c, ms) {
    var a = { x: cam.x, y: cam.y, s: cam.s }, t0 = performance.now();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); return; }
    anim = function (now) {
      var t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3);
      var s = a.s * Math.pow(c.s / a.s, e);
      setCam({ x: a.x + (c.x - a.x) * e, y: a.y + (c.y - a.y) * e, s: s });
      if (t >= 1) anim = null;
    };
  }
  function zoomAt(px, py, s) {
    s = Math.max(0.25, Math.min(40, s));
    var wx = (px - cam.x) / cam.s, wy = (py - cam.y) / cam.s;
    setCam({ x: px - wx * s, y: py - wy * s, s: s });
  }
  function wedgePath(c, o) {
    c.beginPath();
    c.arc(0, 0, o.r1, o.a0, o.a1);
    c.arc(0, 0, o.r0, o.a1, o.a0, true);
    c.closePath();
  }
  var mcache = {};
  function tw(font, str) { var k = font + '|' + str; if (mcache[k] == null) { ctx.font = font; mcache[k] = ctx.measureText(str).width; } return mcache[k]; }
  var SERIF = 'Newsreader, "Times New Roman", Times, serif', SANS = 'Inter, system-ui, sans-serif';
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * cam.x, dpr * cam.y);
    var i, o;
    for (i = 0; i < occ.length; i++) { o = occ[i]; wedgePath(ctx, o); ctx.fillStyle = o.fill; ctx.fill(); }
    // pale seams, only where a cell is wide enough to carry one
    ctx.strokeStyle = 'rgba(248,248,242,0.95)';
    for (i = 0; i < occ.length; i++) {
      o = occ[i];
      var wpx = (o.a1 - o.a0) * o.r0 * cam.s;
      if (wpx < 2.2) continue;
      ctx.lineWidth = Math.min(0.9, wpx / 5) / cam.s;
      wedgePath(ctx, o); ctx.stroke();
    }
    [hover, picked].forEach(function (h) {
      if (!h) return;
      wedgePath(ctx, h); ctx.fillStyle = 'rgba(34,35,31,0.09)'; ctx.fill();
      ctx.strokeStyle = '#33342f'; ctx.lineWidth = 1 / cam.s; ctx.stroke();
    });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawLabels(); drawRoot();
  }
  function drawLabels() {
    var detail = cam.s * 15 >= 53;
    ctx.fillStyle = '#22231F'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var i = 0; i < occ.length; i++) {
      var o = occ[i], p = P[o.id];
      var a = (o.a0 + o.a1) / 2, R = (o.r0 + o.r1) / 2, sx = cam.x + cam.s * R * Math.cos(a), sy = cam.y + cam.s * R * Math.sin(a);
      if (sx < -200 || sx > W + 200 || sy < -200 || sy > H + 200) continue;
      var T = (o.r1 - o.r0) * cam.s, arc = Math.min(R, o.r0 + 6) * (o.a1 - o.a0) * cam.s;
      if (!detail) {
        if (o.d > 2) continue;
        var fs = Math.min(42, 14 * cam.s), f = fs + 'px ' + SERIF, name = given(p);
        if (tw(f, name) > arc - 8 || fs > T - 6) continue;
        var rot = a + Math.PI / 2; rot = Math.atan2(Math.sin(rot), Math.cos(rot)); if (rot > Math.PI / 2) rot -= Math.PI; if (rot < -Math.PI / 2) rot += Math.PI;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot); ctx.font = f; ctx.fillText(name, 0, 0); ctx.restore();
        continue;
      }
      // detail: read along the radius, name over dates, shrinking through shorter forms
      var along = T - 12, across = arc - 5, dates = lifespan(p) || (p.living ? '' : ''), done = false;
      var full = p.name.replace(/\s*\(.*?\)/g, '').replace(/,.*$/, ''), pw = full.split(' '), abbr = pw.length > 1 ? pw[0].charAt(0) + '. ' + pw[pw.length - 1] : full;
      var forms = [[full, dates], [abbr, dates], [full, ''], [abbr, ''], [given(p), '']];
      var top = o.d <= 2 ? 17 : o.d <= 4 ? 15 : 13;
      for (var fi = 0; fi < forms.length && !done; fi++) {
        for (var size = top; size >= 8 && !done; size -= 1) {
          var nf = size + 'px ' + SERIF, df = Math.max(8.5, size - 2.5) + 'px ' + SANS, nm = forms[fi][0], dt = forms[fi][1];
          var need = dt ? size * 1.2 + (size - 2.5) * 1.25 : size * 1.2;
          if (need > across || tw(nf, nm) > along || (dt && tw(df, dt) > along)) continue;
          var r2 = Math.atan2(Math.sin(a), Math.cos(a)); if (r2 > Math.PI / 2) r2 -= Math.PI; if (r2 < -Math.PI / 2) r2 += Math.PI;
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(r2);
          ctx.font = nf; ctx.fillStyle = '#22231F'; ctx.fillText(nm, 0, dt ? -size * 0.5 : 0);
          if (dt) { ctx.font = df; ctx.fillStyle = '#6c6b64'; ctx.fillText(dt, 0, size * 0.62); }
          ctx.restore(); done = true;
        }
      }
    }
  }
  function drawRoot() {
    var p = P[root], f = Math.max(0.85, Math.min(2.4, cam.s)), w = 32 * f, h = 36 * f, x = cam.x, y = cam.y - 6 * f;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.045);
    ctx.shadowColor = 'rgba(48,41,27,0.22)'; ctx.shadowBlur = 8 * f; ctx.shadowOffsetY = 2 * f;
    ctx.fillStyle = '#FDFCF8'; roundRect(-w / 2, -h / 2, w, h, 3 * f); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#E4E1D6'; roundRect(-w / 2 + 2.5 * f, -h / 2 + 2.5 * f, w - 5 * f, h - 5 * f, 2 * f); ctx.fill();
    ctx.fillStyle = '#5a5a52'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'italic ' + 13 * f + 'px ' + SERIF; ctx.fillText(initials(p), 0, 1);
    ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = '#22231F';
    var fs = 12.5 * f; ctx.font = fs + 'px ' + SERIF;
    var words = (root === SELF ? given(p) : p.name.replace(/\s*\(.*?\)/g, '')).split(' '), lines = [], cur = '';
    words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (ctx.measureText(t).width > 150 * f && cur) { lines.push(cur); cur = wd; } else cur = t; });
    lines.push(cur);
    var ty = cam.y + 17 * f;
    lines.forEach(function (ln) { ctx.fillText(ln, x, ty); ty += fs * 1.15; });
    if (root === SELF) { ctx.font = 10.5 * f + 'px ' + SANS; ctx.fillStyle = '#706F69'; ctx.fillText('You', x, ty + 2); }
    else if (p.living) { ctx.font = 10.5 * f + 'px ' + SANS; ctx.fillStyle = '#706F69'; ctx.fillText('At the center', x, ty + 2); }
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function hit(px, py) {
    var x = (px - cam.x) / cam.s, y = (py - cam.y) / cam.s, r = Math.hypot(x, y);
    if (r < HUB) return Math.abs(x) < 26 && y > -30 && y < 44 ? 'root' : null;
    var off = Math.atan2(y, x) - START; off = ((off % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (off >= SWEEP) return null;
    var d = r < edge(1) ? 1 : r < edge(2) ? 2 : 3 + Math.floor((r - edge(2)) / 21);
    if (d > 40) return null;
    return slot[d + ':' + Math.floor(off / SWEEP * Math.pow(2, d))] || null;
  }
  function showTip(o, px, py) {
    if (!o || o === 'root') { tip.hidden = true; return; }
    tip.textContent = P[o.id].name; tip.hidden = false;
    var half = tip.offsetWidth / 2, x = Math.max(half + 6, Math.min(W - half - 6, px)), y = py - 14;
    if (y < 44) y = py + 52;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }

  // pointers: drag to pan, two fingers to pinch, tap to open
  var ptrs = {}, drag = null, pinch = null;
  cv.addEventListener('pointerdown', function (e) {
    cv.setPointerCapture(e.pointerId); anim = null;
    ptrs[e.pointerId] = { x: e.offsetX, y: e.offsetY };
    var ids = Object.keys(ptrs);
    if (ids.length === 1) drag = { x: e.offsetX, y: e.offsetY, cx: cam.x, cy: cam.y, moved: false };
    else if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s }; drag = null; tip.hidden = true; }
  });
  cv.addEventListener('pointermove', function (e) {
    if (ptrs[e.pointerId]) { ptrs[e.pointerId].x = e.offsetX; ptrs[e.pointerId].y = e.offsetY; }
    var ids = Object.keys(ptrs);
    if (pinch && ids.length >= 2) {
      var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, pinch.s * d / pinch.d); pinch.s = cam.s; pinch.d = d; return;
    }
    if (drag) {
      var dx = e.offsetX - drag.x, dy = e.offsetY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; tip.hidden = true; cv.style.cursor = 'grabbing'; }
      if (drag.moved) { setCam({ x: drag.cx + dx, y: drag.cy + dy, s: cam.s }); return; }
    }
    if (e.pointerType === 'mouse') {
      var o = hit(e.offsetX, e.offsetY), h = o && o !== 'root' ? o : null;
      if (h !== hover) { hover = h; dirty = true; }
      cv.style.cursor = o ? 'pointer' : 'default';
      showTip(o, e.offsetX, e.offsetY);
    }
  });
  function up(e) {
    var was = drag; delete ptrs[e.pointerId];
    if (Object.keys(ptrs).length < 2) pinch = null;
    if (Object.keys(ptrs).length === 0) drag = null;
    cv.style.cursor = 'default';
    if (e.type === 'pointerup' && was && !was.moved) {
      var o = hit(e.offsetX, e.offsetY);
      if (o === 'root') openPerson(root, null);
      else if (o) {
        if ((o.a1 - o.a0) * o.r0 * cam.s < 5) { animateTo(zoomTarget(e.offsetX, e.offsetY, cam.s * 2.6), 300); return; }
        openPerson(o.id, o);
      } else if (!panel.hidden) closePanel();
    }
  }
  function zoomTarget(px, py, s) { var wx = (px - cam.x) / cam.s, wy = (py - cam.y) / cam.s; return { x: px - wx * s, y: py - wy * s, s: s }; }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', function () { if (hover) { hover = null; dirty = true; } tip.hidden = true; });
  cv.addEventListener('wheel', function (e) {
    e.preventDefault(); anim = null;
    if (e.ctrlKey || Math.abs(e.deltaY) >= 40 || e.deltaMode) zoomAt(e.offsetX, e.offsetY, cam.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0022)));
    else setCam({ x: cam.x - e.deltaX, y: cam.y - e.deltaY, s: cam.s });
    tip.hidden = true;
  }, { passive: false });
  $('zoomIn').addEventListener('click', function () { animateTo(zoomTarget(W / 2, H / 2, Math.min(40, cam.s * 1.5)), 200); });
  $('zoomOut').addEventListener('click', function () { animateTo(zoomTarget(W / 2, H / 2, Math.max(0.25, cam.s / 1.5)), 200); });
  $('fitBtn').addEventListener('click', function () { animateTo(fitCam(), 340); });

  function setRoot(id, keepPanel) {
    root = P[id] ? id : SELF; picked = null; hover = null;
    limit = 19; buildFan(); refreshDepth();
    setCam(fitCam());
    try { history.replaceState(null, '', root === SELF ? location.pathname : '#' + root); } catch (e) { /* ignore */ }
    if (!keepPanel) closePanel();
  }
  function refreshDepth() {
    var full = fullDepth(), shown = Math.min(limit, full);
    $('depthLbl').textContent = shown + ' generations';
    var m = $('depthMenu'); m.textContent = '';
    for (var g = Math.min(full, 19); g >= 3; g--) {
      (function (g) {
        var b = el('button', { type: 'button', class: g === shown ? 'is-on' : '' }, g + ' generations' + (g === Math.min(full, 19) ? ' (all we have)' : ''));
        b.addEventListener('click', function () { limit = g; buildFan(); refreshDepth(); m.hidden = true; animateTo(fitCam(), 340); });
        m.appendChild(b);
      })(g);
    }
  }
  $('depthBtn').addEventListener('click', function (e) { e.stopPropagation(); $('popMenu').hidden = true; $('depthMenu').hidden = !$('depthMenu').hidden; });
  document.addEventListener('click', function (e) { if (!$('depthMenu').contains(e.target)) $('depthMenu').hidden = true; });

  /* ================= person panel ================= */
  var panel = $('panel'), pscroll = $('panelScroll'), pstack = [];
  function kinship(id, o) {
    if (id === root) return root === SELF ? 'You' : 'At the center';
    o = o || occOf(id);
    var who = root === SELF ? '' : ' of ' + given(P[root]);
    if (o) return kinWord(o.d, o.k % 2) + who;
    return P[id].role || '';
  }
  function srcLink(sid) {
    var s = F.sources[sid]; if (!s) return null;
    if (!s.url) { var nl = el('span', { class: 'nolink' }); nl.appendChild(icon('doc')); nl.appendChild(el('span', null, s.label)); return nl; }
    var a = el('a', { href: s.url, rel: 'noopener', target: '_blank' }); a.appendChild(icon('doc')); a.appendChild(el('span', null, s.label)); return a;
  }
  function personRow(id, label) {
    var p = P[id], li = el('li'), b = el('button', { type: 'button' });
    b.appendChild(el('i', null, initials(p)));
    var t = el('span'); t.appendChild(el('b', null, p.name)); t.appendChild(el('small', null, label + (p.living ? ' · Living' : lifespan(p) ? ' · ' + lifespan(p) : '')));
    b.appendChild(t); var go = icon('chev'); go.classList.add('go'); b.appendChild(go);
    b.addEventListener('click', function () { openPerson(id, null, true); });
    li.appendChild(b); return li;
  }
  function openPerson(id, o, push) {
    var p = P[id]; if (!p) return;
    if (!push) pstack = [];
    pstack.push(id);
    picked = o || occOf(id); dirty = true; tip.hidden = true;
    renderPanel(p, (p.facts || []).length || p.dir || o || id === SELF ? 'story' : ((mates[id] || []).length || (kids[id] || []).length) ? 'family' : 'story');
    panel.hidden = false;
  }
  function closePanel() { panel.hidden = true; picked = null; dirty = true; pstack = []; }
  function renderPanel(p, tab) {
    var id = p.id; pscroll.textContent = ''; pscroll.scrollTop = 0;
    var top = el('div', { class: 'p-top' }), mini = el('div', { class: 'mini' });
    if (pstack.length > 1) { var back = el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Back' }); back.appendChild(icon('back')); back.addEventListener('click', function () { pstack.pop(); var prev = pstack.pop(); openPerson(prev, null, true); }); top.appendChild(back); }
    mini.appendChild(el('i', null, initials(p))); mini.appendChild(el('b', null, p.name)); top.appendChild(mini);
    var more = el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Copy a link to ' + p.name, title: 'Copy a link to this person' }); more.appendChild(icon('dots'));
    more.addEventListener('click', function () {
      var url = location.origin + location.pathname + '#' + (p.dir ? '' : id);
      var done = function () { more.classList.add('ok'); more.title = 'Link copied'; setTimeout(function () { more.classList.remove('ok'); }, 1400); };
      if (navigator.share && W < 820) navigator.share({ title: p.name, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () {});
    });
    if (!p.dir) top.appendChild(more);
    var x = el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Close' }); x.appendChild(icon('x')); x.addEventListener('click', closePanel); top.appendChild(x);
    pscroll.appendChild(top);
    var idr = el('div', { class: 'p-id' }); idr.appendChild(el('div', { class: 'p-avatar' }, initials(p)));
    var idt = el('div'), h = el('h2', null, p.name);
    idt.appendChild(h);
    if (p.hebrew) idt.appendChild(el('span', { class: 'heb', lang: 'he', dir: 'rtl' }, p.hebrew));
    var bits = [kinship(id, picked && picked.id === id ? picked : null), p.living ? 'Living' : lifespan(p)].filter(Boolean);
    idt.appendChild(el('p', null, bits.join(' · ')));
    idr.appendChild(idt); pscroll.appendChild(idr);

    var act = el('div', { class: 'p-actions' });
    var inTree = occOf(id) || id === root;
    var b1 = el('button', { type: 'button', class: 'dark' }); b1.appendChild(icon('tree')); b1.appendChild(el('span', null, inTree ? 'Show in tree' : 'Put at the center'));
    b1.addEventListener('click', function () {
      show('tree');
      if (!inTree) { setRoot(id, true); renderPanel(p, 'story'); return; }
      var o = occOf(id); if (!o) { animateTo(fitCam(), 340); return; }
      var a = (o.a0 + o.a1) / 2, R = (o.r0 + o.r1) / 2, s = Math.max(cam.s, Math.min(8, 16 / ((o.a1 - o.a0) * o.r0)));
      var cx = W < 820 ? W / 2 : (W - 560) / 2, cy = W < 820 ? H * 0.09 : H / 2;
      animateTo({ x: cx - s * R * Math.cos(a), y: cy - s * R * Math.sin(a), s: s }, 340);
    });
    act.appendChild(b1);
    if (inTree && id !== root) { var b2 = el('button', { type: 'button' }); b2.appendChild(icon('center')); b2.appendChild(el('span', null, 'Center on ' + given(p))); b2.addEventListener('click', function () { show('tree'); setRoot(id, true); picked = null; renderPanel(p, 'story'); }); act.appendChild(b2); }
    else if (id === root && root !== SELF) { var b3 = el('button', { type: 'button' }, 'Back to Leibel'); b3.addEventListener('click', function () { setRoot(SELF); }); act.appendChild(b3); }
    else if (!inTree && !p.father && !p.mother) {
      var sp = (mates[id] || []).filter(function (q) { return P[q].father || P[q].mother; })[0];
      if (sp) { b1.lastChild.textContent = 'Show ' + given(P[sp]) + "'s family tree"; var nb = b1.cloneNode(true); act.replaceChild(nb, b1); nb.addEventListener('click', function () { show('tree'); setRoot(sp, true); openPerson(id, null); }); }
      else if (p.dir) act.hidden = true;
      act.style.gridTemplateColumns = '1fr';
    }
    else act.style.gridTemplateColumns = '1fr';
    pscroll.appendChild(act);

    var tabs = el('div', { class: 'p-tabs' });
    [['story', 'Story'], ['family', 'Family'], ['sources', 'Sources'], ['notes', 'Notes']].forEach(function (t) {
      var b = el('button', { type: 'button', class: t[0] === tab ? 'is-on' : '' }, t[1]);
      b.addEventListener('click', function () { var keep = pscroll.scrollTop; renderPanel(p, t[0]); pscroll.scrollTop = Math.min(keep, 180); });
      tabs.appendChild(b);
    });
    pscroll.appendChild(tabs);
    pscroll.onscroll = function () { top.classList.toggle('is-stuck', pscroll.scrollTop > 120); };

    if (tab === 'story') {
      var n = pathCount(id);
      if (n > 1) { var pp = el('div', { class: 'p-paths' }); pp.appendChild(icon('paths')); pp.appendChild(el('span', null, n + ' family paths to ' + given(P[root]))); pscroll.appendChild(pp); }
      pscroll.appendChild(el('p', { class: 'p-story' }, p.summary || (p.living ? (p.role || 'Family') + '. Living, so dates and details are left off this page.' : 'Nothing has been written about ' + given(p) + ' yet.')));
      var arts = ARTS.filter(function (a) { return a.people.indexOf(id) >= 0; });
      if (arts.length) {
        var hd = el('h3', null, 'Artifacts'); var cnt = el('small', null, arts.length + (arts.length === 1 ? ' image' : ' images')); cnt.appendChild(icon('chev')); hd.appendChild(cnt); pscroll.appendChild(hd);
        var strip = el('div', { class: 'p-strip' });
        arts.forEach(function (a) { var b = el('button', { type: 'button', 'aria-label': a.title }); b.appendChild(el('img', { src: a.src, alt: a.alt })); b.addEventListener('click', function () { openReader(ARTS.indexOf(a)); }); strip.appendChild(b); });
        pscroll.appendChild(strip);
      }
      if ((p.facts || []).length) {
        pscroll.appendChild(el('h3', null, 'Life events'));
        var ul = el('ul', { class: 'events' });
        p.facts.forEach(function (f, fi) {
          var li = el('li');
          if (fi === 0 && arts.length) { var th = el('button', { type: 'button', class: 'ev-thumb', 'aria-label': arts[0].title }); th.appendChild(el('img', { src: arts[0].src, alt: '' })); th.addEventListener('click', function () { openReader(ARTS.indexOf(arts[0])); }); li.appendChild(th); }
          li.appendChild(el('span', { class: 'meta ' + f.tier }, TIER[f.tier])); li.appendChild(el('p', null, f.t));
          (f.src || []).forEach(function (s) { var a = srcLink(s); if (a) li.appendChild(a); });
          ul.appendChild(li);
        });
        pscroll.appendChild(ul);
      }
    } else if (tab === 'family') {
      var groups = [['Parents', [p.father, p.mother].filter(function (q) { return q && P[q]; }), function (q) { return q === p.father ? 'Father' : 'Mother'; }],
        ['Married to', mates[id] || [], function (q) { return /^Engaged/.test(P[q].role || '') || /^Engaged/.test(p.role || '') ? 'Engaged' : 'Husband or wife'; }],
        ['Brothers and sisters', siblings(id), function () { return 'Brother or sister'; }],
        ['Children', kids[id] || [], function () { return 'Child'; }]];
      var any = false;
      groups.forEach(function (g) {
        if (!g[1].length) return; any = true;
        pscroll.appendChild(el('h3', null, g[0]));
        var ul = el('ul', { class: 'rel-list' }); g[1].forEach(function (q) { ul.appendChild(personRow(q, g[2](q))); }); pscroll.appendChild(ul);
      });
      if (!any) pscroll.appendChild(el('p', { class: 'p-note' }, 'No family links are recorded for ' + given(p) + ' yet.'));
    } else if (tab === 'notes') {
      var c = { record: 0, memory: 0, lead: 0, search: 0 }; (p.facts || []).forEach(function (f) { c[f.tier]++; });
      pscroll.appendChild(el('h3', null, 'How sure are we'));
      pscroll.appendChild(el('p', { class: 'p-note' }, p.dir || p.anc ? "Everything here comes from a relative's online family tree that cites no records. Treat it as a lead until a document turns up."
        : !(p.facts || []).length ? 'Nothing about ' + given(p) + ' has been checked against a record yet.'
        : c.record + (c.record === 1 ? ' fact rests' : ' facts rest') + ' on a record, ' + c.memory + ' on family memory, and ' + (c.lead + c.search) + (c.lead + c.search === 1 ? ' is a lead' : ' are leads') + ' still to be checked.'));
      var keys = [given(p)].concat(p.line ? [p.line] : []), qs = (F.questions || []).filter(function (q) { return keys.some(function (k) { return k.length > 3 && q.indexOf(k) >= 0; }); });
      if (qs.length) { pscroll.appendChild(el('h3', null, 'Open questions')); var ql = el('ul', { class: 'events' }); qs.forEach(function (q) { var li = el('li'); li.appendChild(el('p', null, q)); ql.appendChild(li); }); pscroll.appendChild(ql); }
    } else {
      var ids = [];
      (p.facts || []).forEach(function (f) { (f.src || []).forEach(function (s) { if (ids.indexOf(s) < 0) ids.push(s); }); });
      if (!ids.length) pscroll.appendChild(el('p', { class: 'p-note' }, 'No sources are attached to ' + given(p) + ' yet.'));
      else { pscroll.appendChild(el('h3', null, 'Sources')); var sl = el('ul', { class: 'src-list' }); ids.forEach(function (s) { var li = el('li'), a = srcLink(s); if (a) { li.appendChild(a); sl.appendChild(li); } }); pscroll.appendChild(sl); }
    }
  }
  panel.addEventListener('wheel', function (e) { e.stopPropagation(); }, { passive: true });

  /* ================= search ================= */
  var index = [], seenId = {};
  ALL.forEach(function (e) { if (e.id) seenId[e.id] = e; });
  function relText(e) {
    if (e.u) return 'In the family tree, most likely by marriage';
    if (e.r === 'Self') return 'You';
    return "Leibel's " + e.r.charAt(0).toLowerCase() + e.r.slice(1) + (e.s === 'P' ? ", father's side" : e.s === 'M' ? ", mother's side" : '');
  }
  Object.keys(P).forEach(function (id) {
    var p = P[id];
    index.push({ key: (p.name + ' ' + (p.hebrew || '')).toLowerCase(), id: id, name: p.name, sub: id === SELF ? 'You' : seenId[id] ? relText(seenId[id]) : p.anc ? "Leibel's " + p.anc.r.toLowerCase() : (p.role || '') });
  });
  ALL.forEach(function (e, i) {
    if (e.id) return;
    var id = 'd' + i;
    P[id] = { id: id, name: e.n.replace(/"/g, ''), living: !!e.l || !!e.u, tier: 'lead', role: relText(e), dir: true,
      years: e.l ? '' : e.b && e.d ? e.b + ' to ' + e.d : e.b ? 'born ' + e.b : e.d ? 'died ' + e.d : '',
      summary: e.u ? "Named in a relative's online family tree. Our notes do not say yet whose husband, wife or relative this is. Tell Leibel and they will be put in their place."
        : relText(e) + ". Listed in a relative's online family tree. Their own parents are not in our notes yet, so the fan cannot be drawn around them. Send Leibel the names and it will be." };
    if (e.l && !e.u) P[id].living = true;
    index.push({ key: P[id].name.toLowerCase(), id: id, name: P[id].name, sub: relText(e) });
  });
  var sbox = $('search'), sin = $('searchInput'), slist = $('searchList'), sel = 0, hits = [];
  function openSearch() { sbox.hidden = false; sin.value = ''; slist.textContent = ''; sin.focus(); }
  function closeSearch() { sbox.hidden = true; }
  function runSearch() {
    var q = sin.value.trim().toLowerCase(); slist.textContent = ''; hits = []; sel = 0;
    if (q.length < 2) return;
    var words = q.split(/\s+/);
    hits = index.filter(function (it) { return words.every(function (w) { return it.key.indexOf(w) >= 0; }); }).slice(0, 30);
    hits.forEach(function (it, i) {
      var li = el('li'), b = el('button', { type: 'button', class: i === 0 ? 'is-on' : '' });
      b.appendChild(el('b', null, it.name)); b.appendChild(el('small', null, it.sub));
      b.addEventListener('click', function () { pick(it); }); li.appendChild(b); slist.appendChild(li);
    });
    if (!hits.length) slist.appendChild(el('li', { class: 'none' }, 'Nobody by that name yet. Try another spelling.'));
  }
  function pick(it) {
    closeSearch(); show('tree');
    var o = occOf(it.id);
    if (o || it.id === root) { openPerson(it.id, o); return; }
    var p = P[it.id];
    if (!p.dir && (p.father || p.mother)) setRoot(it.id, true);
    openPerson(it.id, null);
  }
  sin.addEventListener('input', runSearch);
  sin.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(hits.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); Array.prototype.forEach.call(slist.querySelectorAll('button'), function (b, i) { b.classList.toggle('is-on', i === sel); if (i === sel) b.scrollIntoView({ block: 'nearest' }); }); }
    if (e.key === 'Enter' && hits[sel]) pick(hits[sel]);
  });
  sbox.addEventListener('pointerdown', function (e) { if (e.target === sbox) closeSearch(); });
  $('searchBtn').addEventListener('click', openSearch);
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    if (e.key === 'Escape') { if (!$('reader').hidden) closeReader(); else if (!sbox.hidden) closeSearch(); else if (!panel.hidden) closePanel(); }
    if (!$('reader').hidden) { if (e.key === 'ArrowRight') stepReader(1); if (e.key === 'ArrowLeft') stepReader(-1); if (e.key === 'i') setInfo(!rd.classList.contains('has-info')); }
  });

  /* ================= artifacts and reader ================= */
  var ARTS = (F.artifacts || []).map(function (a) { var ph = F.photos[a.photo]; return { id: a.id, key: a.photo, src: ph.src, alt: ph.alt, title: a.title, kind: a.kind, date: a.date, desc: a.desc, prov: a.prov, people: a.people || [], targets: a.targets || [], text: a.text || [], textNote: a.textNote }; });
  var gal = $('gallery'), artMode = 'gallery';
  function drawArts() {
    gal.textContent = ''; gal.className = artMode === 'gallery' ? 'gallery' : 'art-index';
    if (!ARTS.length) { gal.appendChild(el('p', { class: 'empty' }, 'No photographs or documents have been added yet.')); return; }
    ARTS.forEach(function (a, i) {
      var b = el('button', { type: 'button' }); b.appendChild(el('img', { src: a.src, alt: a.alt, loading: 'lazy' }));
      var c = el('span', null, a.title); c.appendChild(el('small', null, artMode === 'gallery' ? a.date : a.kind + ' · ' + a.date + ' · ' + a.people.map(function (q) { return P[q].name.replace(/\s*\(.*?\)/g, ''); }).join(', '))); b.appendChild(c);
      b.addEventListener('click', function () { openReader(i); }); gal.appendChild(b);
    });
  }
  drawArts();
  var rd = $('reader'), rstage = $('readerStage'), rwrap = $('readerWrap'), rimg = $('readerImg'), rhl = $('readerHl'), rinfo = $('readerInfo');
  var rIdx = 0, rc = { x: 0, y: 0, s: 1 }, rbase = { w: 1, h: 1 }, rTarget = -1, rText = false, rptr = {}, rdrag = null, rpinch = null;
  function rfit() { // base size of the image inside the stage at 100%
    var a = ARTS[rIdx], sw = rstage.clientWidth, sh = rstage.clientHeight, nw = rimg.naturalWidth || 3, nh = rimg.naturalHeight || 4;
    var k = Math.min(sw * 0.94 / nw, sh / nh); rbase = { w: nw * k, h: nh * k };
    rwrap.style.width = rbase.w + 'px'; rwrap.style.height = rbase.h + 'px'; return a;
  }
  function rset(c, smooth) {
    rc = c; rwrap.style.transition = smooth ? 'transform 0.42s cubic-bezier(.2,.7,.2,1)' : 'none';
    rwrap.style.transform = 'translate(' + (rstage.clientWidth / 2 + c.x - rbase.w * c.s / 2) + 'px,' + (rstage.clientHeight / 2 + c.y - rbase.h * c.s / 2) + 'px) scale(' + c.s + ')';
    $('readerZoom').textContent = Math.round(c.s * 100) + '%';
  }
  function rzoom(px, py, s, smooth) { // keep the point under (px,py) fixed; px,py are relative to the stage center
    s = Math.max(0.5, Math.min(12, s)); var k = s / rc.s; rset({ x: px - (px - rc.x) * k, y: py - (py - rc.y) * k, s: s }, smooth);
  }
  function rgo(ti) {
    rTarget = ti; var a = ARTS[rIdx];
    Array.prototype.forEach.call(rinfo.querySelectorAll('.target'), function (b, i) { b.classList.toggle('is-on', i === ti); });
    if (ti < 0) { rhl.hidden = true; rset({ x: 0, y: 0, s: 1 }, true); return; }
    var t = a.targets[ti]; rhl.hidden = false;
    rhl.style.left = t.x * 100 + '%'; rhl.style.top = t.y * 100 + '%'; rhl.style.width = t.w * 100 + '%'; rhl.style.height = t.h * 100 + '%';
    var s = Math.min(rstage.clientWidth * 0.86 / (t.w * rbase.w), rstage.clientHeight * 0.74 / (t.h * rbase.h), 12);
    rset({ x: -((t.x + t.w / 2) - 0.5) * rbase.w * s, y: -((t.y + t.h / 2) - 0.5) * rbase.h * s, s: s }, true);
  }
  function rinfoDraw() {
    var a = ARTS[rIdx]; rinfo.textContent = '';
    if (rText) {
      var bk = el('button', { type: 'button', class: 'r-back' }); bk.appendChild(icon('back')); bk.appendChild(el('span', null, 'Back to artifact')); bk.addEventListener('click', function () { rText = false; rinfoDraw(); }); rinfo.appendChild(bk);
      rinfo.appendChild(el('h2', null, 'What it says'));
      if (a.textNote) rinfo.appendChild(el('p', { class: 'r-note' }, a.textNote));
      a.text.forEach(function (t) { rinfo.appendChild(el('p', { class: 'r-text', dir: 'auto' }, t)); });
      return;
    }
    rinfo.appendChild(el('p', { class: 'r-kind' }, a.kind + ' · ' + a.date));
    rinfo.appendChild(el('h2', null, a.title));
    rinfo.appendChild(el('p', { class: 'r-desc' }, a.desc));
    a.targets.forEach(function (t, i) {
      var b = el('button', { type: 'button', class: 'target' + (i === rTarget ? ' is-on' : '') }); b.appendChild(icon('center')); b.appendChild(el('span', null, t.label));
      b.addEventListener('click', function () { rgo(rTarget === i ? -1 : i); if (window.innerWidth < 820 && rTarget >= 0) setInfo(false); }); rinfo.appendChild(b);
    });
    if (a.text.length) {
      rinfo.appendChild(el('p', { class: 'r-label' }, 'What it says'));
      rinfo.appendChild(el('p', { class: 'r-text clip', dir: 'auto' }, a.text[0]));
      var mb = el('button', { type: 'button', class: 'r-more' }, 'More'); mb.addEventListener('click', function () { rText = true; rinfoDraw(); }); rinfo.appendChild(mb);
    }
    rinfo.appendChild(el('p', { class: 'r-label' }, 'Source')); rinfo.appendChild(el('p', { class: 'r-src' }, a.prov));
    rinfo.appendChild(el('p', { class: 'r-label' }, 'Linked people'));
    a.people.forEach(function (q) {
      var b = el('button', { type: 'button', class: 'r-person' }); b.appendChild(el('i', null, initials(P[q]))); var t = el('span'); t.appendChild(el('b', null, P[q].name)); t.appendChild(el('small', null, kinship(q) || P[q].line || '')); b.appendChild(t);
      b.addEventListener('click', function () { closeReader(); show('tree'); openPerson(q, null); }); rinfo.appendChild(b);
    });
  }
  function setInfo(on) { rd.classList.toggle('has-info', on); $('readerInfoBtn').classList.toggle('is-on', on); requestAnimationFrame(function () { rfit(); if (rTarget >= 0) rgo(rTarget); else rset({ x: 0, y: 0, s: 1 }, false); }); }
  function openReader(i) {
    rIdx = i; var a = ARTS[i]; rTarget = -1; rText = false; rhl.hidden = true;
    rd.hidden = false;
    rimg.onload = function () { rfit(); rset({ x: 0, y: 0, s: 1 }, false); };
    rimg.src = a.src; rimg.alt = a.alt; if (rimg.complete) rimg.onload();
    $('readerTitle').textContent = a.title; $('readerProv').textContent = a.date + ' · ' + a.prov;
    $('readerCount').textContent = ('000' + (i + 1)).slice(-4) + '  /  ' + ('000' + ARTS.length).slice(-4);
    $('readerOpen').href = a.src; rinfoDraw();
  }
  function closeReader() { rd.hidden = true; }
  function stepReader(d) { openReader((rIdx + d + ARTS.length) % ARTS.length); }
  $('readerClose').addEventListener('click', closeReader);
  $('readerPrev').addEventListener('click', function () { stepReader(-1); });
  $('readerNext').addEventListener('click', function () { stepReader(1); });
  $('readerInfoBtn').addEventListener('click', function () { setInfo(!rd.classList.contains('has-info')); });
  $('readerIn').addEventListener('click', function () { rzoom(0, 0, rc.s * 1.5, true); });
  $('readerOut').addEventListener('click', function () { if (rc.s / 1.5 <= 1.02) { rgo(-1); } else rzoom(0, 0, rc.s / 1.5, true); });
  function rpt(e) { var r = rstage.getBoundingClientRect(); return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }; }
  rstage.addEventListener('wheel', function (e) { e.preventDefault(); var q = rpt(e); rzoom(q.x, q.y, rc.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0025)), false); }, { passive: false });
  rstage.addEventListener('pointerdown', function (e) { rstage.setPointerCapture(e.pointerId); rptr[e.pointerId] = rpt(e); var ids = Object.keys(rptr); if (ids.length === 1) rdrag = { p: rpt(e), x: rc.x, y: rc.y }; else { var a = rptr[ids[0]], b = rptr[ids[1]]; rpinch = Math.hypot(a.x - b.x, a.y - b.y); rdrag = null; } });
  rstage.addEventListener('pointermove', function (e) {
    if (!rptr[e.pointerId]) return; rptr[e.pointerId] = rpt(e); var ids = Object.keys(rptr);
    if (rpinch && ids.length >= 2) { var a = rptr[ids[0]], b = rptr[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y); rzoom((a.x + b.x) / 2, (a.y + b.y) / 2, rc.s * d / rpinch, false); rpinch = d; return; }
    if (rdrag) { var q = rpt(e); rset({ x: rdrag.x + q.x - rdrag.p.x, y: rdrag.y + q.y - rdrag.p.y, s: rc.s }, false); }
  });
  function rup(e) { delete rptr[e.pointerId]; if (Object.keys(rptr).length < 2) rpinch = null; if (!Object.keys(rptr).length) rdrag = null; }
  rstage.addEventListener('pointerup', rup); rstage.addEventListener('pointercancel', rup);

  /* ================= timeline ================= */
  var feed = $('feed'), timeMode = 'stories';
  function lifeEvents() {
    var out = [];
    Object.keys(P).forEach(function (id) {
      var p = P[id]; if (p.living || p.dir || !p.years) return;
      var m = p.years.match(/^(?:born )?(about )?(\d{4})/), d = p.years.match(/(?:to |died )(about )?(\d{4})/);
      if (m && !/^died/.test(p.years)) out.push({ y: +m[2], id: id, t: 'Born' + (m[1] ? ', about this year' : '') });
      if (d) out.push({ y: +d[2], id: id, t: 'Died' + (d[1] ? ', about this year' : '') });
    });
    return out.sort(function (a, b) { return a.y - b.y; });
  }
  function drawTime() {
    feed.textContent = ''; feed.className = timeMode === 'stories' ? 'feed' : 'feed all';
    if (timeMode === 'all') {
      feed.appendChild(el('p', { class: 'ev-note' }, "Births and deaths with a known year. Anything marked Lead comes from a relative's online tree and has not been checked, and the oldest dates there are the least certain."));
      lifeEvents().forEach(function (e) {
        var p = P[e.id], r = el('button', { type: 'button', class: 'ev-row' });
        r.appendChild(el('span', { class: 'yr' }, String(e.y))); var t = el('span'); t.appendChild(el('b', null, p.name.replace(/\s*\(.*?\)/g, ''))); t.appendChild(el('small', null, e.t + (kinship(e.id) ? ' · ' + kinship(e.id) : '') + ' · ' + TIER[p.tier || 'lead'])); r.appendChild(t);
        r.addEventListener('click', function () { show('tree'); openPerson(e.id, null); }); feed.appendChild(r);
      });
      return;
    }
    F.stories.slice().sort(function (a, b) { return a.year - b.year; }).forEach(function (s, i) {
      var e = el('div', { class: 'entry' });
      e.appendChild(el('div', { class: 'yr' }, s.when));
      var art = s.photo ? ARTS.filter(function (a) { return a.key === s.photo; })[0] : null, m;
      if (art) { m = el('button', { type: 'button', class: 'mount', 'aria-label': art.title }); m.appendChild(el('img', { src: art.src, alt: art.alt, loading: 'lazy' })); m.addEventListener('click', function () { openReader(ARTS.indexOf(art)); }); }
      else { m = el('div', { class: 'mount ph', 'aria-hidden': 'true' }); m.appendChild(icon('doc')); }
      m.style.transform = 'rotate(' + [-1.4, 1.1, -0.8, 1.6, -1.1][i % 5] + 'deg)';
      e.appendChild(m);
      var t = el('div', { class: 'txt' }); t.appendChild(el('h2', null, s.title));
      s.body.forEach(function (par) { t.appendChild(el('p', null, par)); });
      var who = el('button', { type: 'button', class: 'who' }), dots = el('span'), ppl = (s.people || []).filter(function (q) { return P[q]; });
      ppl.slice(0, 3).forEach(function (q) { dots.appendChild(el('i', null, initials(P[q]))); });
      who.appendChild(dots);
      var nm = ppl.slice(0, 3).map(function (q) { return P[q].name.replace(/\s*\(.*?\)/g, '').replace(/,.*$/, ''); });
      who.appendChild(el('span', null, (nm.length > 2 && ppl.length <= 3 ? nm.slice(0, -1).join(', ') + ', and ' + nm[nm.length - 1] : nm.join(nm.length === 2 && ppl.length === 2 ? ' and ' : ', ')) + (ppl.length > 3 ? ', and ' + (ppl.length - 3) + (ppl.length - 3 === 1 ? ' other' : ' others') : '')));
      who.addEventListener('click', function () { show('tree'); openPerson(s.person, null); });
      t.appendChild(who); e.appendChild(t); feed.appendChild(e);
    });
  }
  drawTime();

  /* ================= places ================= */
  var mcv = $('map'), mx = mcv.getContext('2d'), mtip = $('mapTip'), MW = 0, MH = 0, mcam = { x: 0, y: 0, s: 1 }, mbase = 1, mdirty = true, mhover = null, mdrag = null, mptr = {}, mpinch = null;
  var PLACES = F.places.concat(F.america || []);
  function mproj(lon, lat) { return [lon, -lat * 1.35]; }
  function mfit() {
    var pts = PLACES.map(function (p) { return mproj(p.lon, p.lat); });
    var x0 = Math.min.apply(null, pts.map(function (q) { return q[0]; })) - 12, x1 = Math.max.apply(null, pts.map(function (q) { return q[0]; })) + 12;
    var y0 = Math.min.apply(null, pts.map(function (q) { return q[1]; })) - 14, y1 = Math.max.apply(null, pts.map(function (q) { return q[1]; })) + 14;
    var s = Math.min(MW / (x1 - x0), (MH - 160) / (y1 - y0));
    mbase = MW / 360;
    return { s: s, x: MW / 2 - s * (x0 + x1) / 2, y: MH / 2 - s * (y0 + y1) / 2 };
  }
  function msize() { var r = mcv.getBoundingClientRect(); if (!r.width) return; MW = r.width; MH = r.height; mcv.width = Math.round(MW * dpr); mcv.height = Math.round(MH * dpr); mdirty = true; }
  function mset(c) { mcam = c; mdirty = true; $('mapLbl').textContent = Math.round(100 * mcam.s / mbase) + '%'; }
  function clusters() {
    var out = [];
    PLACES.forEach(function (p) {
      var q = mproj(p.lon, p.lat), x = mcam.x + mcam.s * q[0], y = mcam.y + mcam.s * q[1], c = null;
      out.forEach(function (o) { if (!c && Math.hypot(o.x - x, o.y - y) < 46) c = o; });
      if (c) { c.items.push(p); c.x = (c.x * (c.items.length - 1) + x) / c.items.length; c.y = (c.y * (c.items.length - 1) + y) / c.items.length; }
      else out.push({ x: x, y: y, items: [p] });
    });
    return out;
  }
  var mcl = [];
  function mdraw() {
    mx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mx.fillStyle = '#DCE7E9'; mx.fillRect(0, 0, MW, MH);
    mx.fillStyle = '#F8F7F1'; mx.strokeStyle = 'rgba(63,80,82,0.16)'; mx.lineWidth = 0.7; mx.lineJoin = 'round';
    WORLD.forEach(function (r) {
      var lo = 999, hi = -999, i; for (i = 0; i < r.length; i += 2) { if (r[i] < lo) lo = r[i]; if (r[i] > hi) hi = r[i]; }
      var wrap = hi - lo > 300; // a shape that crosses the date line is unwrapped and drawn on both sides
      for (var pass = 0; pass < (wrap ? 2 : 1); pass++) {
        mx.beginPath();
        for (i = 0; i < r.length; i += 2) { var lon = wrap && r[i] < 0 ? r[i] + 360 : r[i]; if (pass) lon -= 360; var q = mproj(lon, r[i + 1]), x = mcam.x + mcam.s * q[0], y = mcam.y + mcam.s * q[1]; if (i) mx.lineTo(x, y); else mx.moveTo(x, y); }
        mx.closePath(); mx.fill(); mx.stroke();
      }
    });
    mcl = clusters();
    mx.textAlign = 'center';
    mcl.forEach(function (c) {
      var n = {}, cnt = 0; c.items.forEach(function (p) { (p.people || []).forEach(function (q) { if (!n[q]) { n[q] = 1; cnt++; } }); });
      c.count = cnt; c.r = cnt >= 10 ? 17 : cnt > 1 ? 13 : 6;
      mx.shadowColor = 'rgba(40,50,52,0.25)'; mx.shadowBlur = 5; mx.shadowOffsetY = 1; mx.beginPath(); mx.arc(c.x, c.y, c.r + 2.5, 0, 6.3); mx.fillStyle = '#FBFAF6'; mx.fill(); mx.shadowColor = 'transparent';
      mx.beginPath(); mx.arc(c.x, c.y, c.r, 0, 6.3); mx.fillStyle = c === mhover || (mhover && c.items[0] === mhover.items[0]) ? '#805B3A' : '#3F5052'; mx.fill();
      if (cnt > 1) { mx.fillStyle = '#fff'; mx.font = '500 12px ' + SANS; mx.textBaseline = 'middle'; mx.fillText(String(cnt), c.x, c.y + 0.5); }
      var label = c.items.length > 1 ? c.items.length + ' places' : c.items[0].name;
      mx.font = '500 13px ' + SANS; mx.textBaseline = 'top'; mx.lineWidth = 3; mx.strokeStyle = 'rgba(246,244,236,0.9)'; mx.strokeText(label, c.x, c.y + c.r + 5); mx.fillStyle = '#22231F'; mx.fillText(label, c.x, c.y + c.r + 5);
    });
  }
  function mhit(px, py) { for (var i = 0; i < mcl.length; i++) if (Math.hypot(mcl[i].x - px, mcl[i].y - py) < mcl[i].r + 6) return mcl[i]; return null; }
  function mzoom(px, py, s) { s = Math.max(mbase * 0.8, Math.min(mbase * 400, s)); var wx = (px - mcam.x) / mcam.s, wy = (py - mcam.y) / mcam.s; mset({ x: px - wx * s, y: py - wy * s, s: s }); }
  mcv.addEventListener('pointerdown', function (e) { mcv.setPointerCapture(e.pointerId); mptr[e.pointerId] = { x: e.offsetX, y: e.offsetY }; var ids = Object.keys(mptr); if (ids.length === 1) mdrag = { x: e.offsetX, y: e.offsetY, cx: mcam.x, cy: mcam.y, moved: false }; else { var a = mptr[ids[0]], b = mptr[ids[1]]; mpinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; mdrag = null; } });
  mcv.addEventListener('pointermove', function (e) {
    if (mptr[e.pointerId]) { mptr[e.pointerId].x = e.offsetX; mptr[e.pointerId].y = e.offsetY; }
    var ids = Object.keys(mptr);
    if (mpinch && ids.length >= 2) { var a = mptr[ids[0]], b = mptr[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y); mzoom((a.x + b.x) / 2, (a.y + b.y) / 2, mcam.s * d / mpinch.d); mpinch.d = d; return; }
    if (mdrag) { var dx = e.offsetX - mdrag.x, dy = e.offsetY - mdrag.y; if (!mdrag.moved && Math.hypot(dx, dy) > 5) mdrag.moved = true; if (mdrag.moved) { mset({ x: mdrag.cx + dx, y: mdrag.cy + dy, s: mcam.s }); return; } }
    if (e.pointerType === 'mouse') { var h = mhit(e.offsetX, e.offsetY); if (h !== mhover) { mhover = h; mdirty = true; } mcv.style.cursor = h ? 'pointer' : 'grab'; }
  });
  function mup(e) {
    var was = mdrag; delete mptr[e.pointerId]; if (Object.keys(mptr).length < 2) mpinch = null; if (!Object.keys(mptr).length) mdrag = null;
    if (e.type !== 'pointerup' || !was || was.moved) return;
    var h = mhit(e.offsetX, e.offsetY); if (!h) { closePanel(); return; }
    if (h.items.length > 1) { var ns = Math.min(mbase * 400, mcam.s * 3.2), wx = (h.x - mcam.x) / mcam.s, wy = (h.y - mcam.y) / mcam.s; animMap({ x: MW / 2 - wx * ns, y: MH / 2 - wy * ns, s: ns }); return; }
    openPlace(h.items[0]);
  }
  mcv.addEventListener('pointerup', mup); mcv.addEventListener('pointercancel', mup);
  mcv.addEventListener('wheel', function (e) { e.preventDefault(); mzoom(e.offsetX, e.offsetY, mcam.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0022))); }, { passive: false });
  $('mapIn').addEventListener('click', function () { mzoom(MW / 2, MH / 2, mcam.s * 1.6); });
  $('mapOut').addEventListener('click', function () { mzoom(MW / 2, MH / 2, mcam.s / 1.6); });
  $('mapFit').addEventListener('click', function () { animMap(mfit()); });
  function openPlace(pl) {
    pstack = []; picked = null; pscroll.textContent = ''; pscroll.scrollTop = 0; pscroll.onscroll = null;
    var top = el('div', { class: 'p-top place' });
    var near = PLACES.filter(function (o) { return o !== pl && Math.hypot(o.lat - pl.lat, (o.lon - pl.lon) * 0.6) < 4; });
    var nb = el('div', { class: 'mini near' });
    if (near.length) { var sel = el('select', { 'aria-label': 'Nearby places' }); sel.appendChild(el('option', { value: '' }, near.length + (near.length === 1 ? ' nearby place' : ' nearby places'))); near.forEach(function (o, i) { sel.appendChild(el('option', { value: i }, o.name)); }); sel.addEventListener('change', function () { if (sel.value !== '') openPlace(near[+sel.value]); }); nb.appendChild(sel); }
    top.appendChild(nb);
    var x = el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Close' }); x.appendChild(icon('x')); x.addEventListener('click', closePanel); top.appendChild(x); pscroll.appendChild(top);
    var ppl = (pl.people || []).filter(function (q) { return P[q]; });
    var imgs = ARTS.filter(function (a) { return a.people.some(function (q) { return ppl.indexOf(q) >= 0; }); });
    pscroll.appendChild(el('h2', { class: 'place-name' }, pl.name));
    pscroll.appendChild(el('p', { class: 'place-sub' }, pl.who));
    pscroll.appendChild(el('p', { class: 'place-stats' }, ppl.length + (ppl.length === 1 ? ' person' : ' people') + (imgs.length ? ' · ' + imgs.length + (imgs.length === 1 ? ' image' : ' images') : '') + ' · ' + (pl.tier === 'record' ? 'Named in a record' : pl.tier === 'memory' ? 'From family memory' : 'A lead, not yet checked')));
    if (imgs.length) { var strip = el('div', { class: 'p-strip' }); imgs.forEach(function (a) { var b = el('button', { type: 'button', 'aria-label': a.title }); b.appendChild(el('img', { src: a.src, alt: a.alt })); b.addEventListener('click', function () { openReader(ARTS.indexOf(a)); }); strip.appendChild(b); }); pscroll.appendChild(strip); }
    pscroll.appendChild(el('h3', null, 'People & events'));
    var fl = el('label', { class: 'filter' }); fl.appendChild(icon('search')); var inp = el('input', { type: 'search', placeholder: 'Filter by name or event', 'aria-label': 'Filter by name or event' }); fl.appendChild(inp); pscroll.appendChild(fl);
    var ul = el('ul', { class: 'rel-list big' }); pscroll.appendChild(ul);
    var key = pl.name.split(/[ ,]/)[0].toLowerCase();
    function list() {
      ul.textContent = ''; var q = inp.value.trim().toLowerCase();
      ppl.forEach(function (id) {
        var p = P[id], facts = (p.facts || []).filter(function (f) { return f.t.toLowerCase().indexOf(key) >= 0; });
        if (q && (p.name + ' ' + facts.map(function (f) { return f.t; }).join(' ')).toLowerCase().indexOf(q) < 0) return;
        var li = personRow(id, kinship(id) || p.line || '');
        facts.forEach(function (f) { var d = el('div', { class: 'pl-ev' }); d.appendChild(el('span', { class: 'meta ' + f.tier }, TIER[f.tier])); d.appendChild(el('p', null, f.t)); li.appendChild(d); });
        ul.appendChild(li);
      });
      if (!ul.children.length) ul.appendChild(el('li', { class: 'none' }, 'Nobody matches that.'));
    }
    inp.addEventListener('input', list); list();
    panel.hidden = false; mhover = { items: [pl] }; mdirty = true;
    var q = mproj(pl.lon, pl.lat); if (MW >= 820) animMap({ x: (MW - 560) / 2 - mcam.s * q[0], y: MH / 2 - mcam.s * q[1], s: mcam.s }); else animMap({ x: MW / 2 - mcam.s * q[0], y: MH * 0.08 - mcam.s * q[1], s: mcam.s });
  }
  var manim = null;
  function animMap(c) { var a = { x: mcam.x, y: mcam.y, s: mcam.s }, t0 = performance.now(); manim = function (now) { var t = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - t, 3); mset({ x: a.x + (c.x - a.x) * e, y: a.y + (c.y - a.y) * e, s: a.s * Math.pow(c.s / a.s, e) }); if (t >= 1) manim = null; }; }

  /* ================= book ================= */
  var book = $('book'), ticks = $('ticks'), cites = [];
  function cite(sid) { var i = cites.indexOf(sid); if (i < 0) { cites.push(sid); i = cites.length - 1; } return i + 1; }
  book.appendChild(el('h1', null, F.bookTitle || 'Our Family'));
  var chapters = F.stories.slice().sort(function (a, b) { return a.year - b.year; });
  chapters.forEach(function (s, i) {
    var c = el('section', { class: 'chapter', id: 'ch-' + s.id });
    c.appendChild(el('div', { class: 'rule' }));
    c.appendChild(el('p', { class: 'kicker' }, s.kicker + ' · Chapter ' + (i + 1) + ' · ' + s.when));
    c.appendChild(el('h2', null, s.title));
    s.body.forEach(function (par, pi) {
      var p = el('p', null, par);
      if (pi === s.body.length - 1 || s.body.length === 1) (s.src || []).forEach(function (sid) { var n = cite(sid), sup = el('sup'); sup.appendChild(el('a', { href: '#note-' + n }, String(n))); p.appendChild(sup); });
      c.appendChild(p);
      if (pi === 0 && s.photo && F.photos[s.photo]) { var ph = F.photos[s.photo], fig = el('figure'); fig.appendChild(el('img', { src: ph.src, alt: ph.alt, loading: 'lazy' })); fig.appendChild(el('figcaption', null, ph.caption)); c.appendChild(fig); }
    });
    book.appendChild(c);
    var t = el('button', { type: 'button', 'aria-label': 'Chapter ' + (i + 1) + ': ' + s.title, title: s.title });
    t.addEventListener('click', function () { c.scrollIntoView({ behavior: 'smooth' }); }); ticks.appendChild(t);
  });
  var notes = el('section', { class: 'chapter' }); notes.appendChild(el('div', { class: 'rule' })); notes.appendChild(el('h2', null, 'Sources'));
  var ol = el('ol', { class: 'notes' });
  cites.forEach(function (sid, i) { var s = F.sources[sid], li = el('li', { id: 'note-' + (i + 1) }); if (s.url) li.appendChild(el('a', { href: s.url, rel: 'noopener', target: '_blank' }, s.label)); else li.textContent = s.label; ol.appendChild(li); });
  notes.appendChild(ol); book.appendChild(notes);
  $('view-book').addEventListener('scroll', function () {
    var mid = window.innerHeight * 0.4, on = 0;
    chapters.forEach(function (s, i) { if ($('ch-' + s.id).getBoundingClientRect().top < mid) on = i; });
    Array.prototype.forEach.call(ticks.children, function (b, i) { b.classList.toggle('is-on', i === on); });
  });
  if (ticks.firstChild) ticks.firstChild.classList.add('is-on');
  $('printBtn').addEventListener('click', function (e) { e.stopPropagation(); openMenu($('printBtn'), [['Print or save as PDF', function () { window.print(); }], ['Family list (CSV)', csv]]); });

  /* ================= views ================= */
  var view = 'tree', pageZoom = { art: 1, time: 1 };
  function drawSeg() {
    var seg = $('seg'), opts = view === 'art' ? [['gallery', 'Gallery'], ['index', 'Index']] : view === 'time' ? [['stories', 'Stories'], ['all', 'All events']] : null;
    seg.hidden = !opts; seg.textContent = ''; if (!opts) return;
    var cur = view === 'art' ? artMode : timeMode;
    opts.forEach(function (o) {
      var b = el('button', { type: 'button', class: o[0] === cur ? 'is-on' : '' }, o[1]);
      b.addEventListener('click', function () { if (view === 'art') { artMode = o[0]; drawArts(); } else { timeMode = o[0]; drawTime(); } $('view-' + view).scrollTop = 0; drawSeg(); });
      seg.appendChild(b);
    });
  }
  function setPageZoom(z) { z = Math.max(0.6, Math.min(1.6, z)); pageZoom[view] = z; (view === 'art' ? gal : feed).style.zoom = z; $('pageLbl').textContent = Math.round(z * 100) + '%'; }
  $('pageIn').addEventListener('click', function () { setPageZoom(pageZoom[view] + 0.1); });
  $('pageOut').addEventListener('click', function () { setPageZoom(pageZoom[view] - 0.1); });
  $('pageFit').addEventListener('click', function () { setPageZoom(1); });
  function show(v) {
    if (v === view) return;
    if (!panel.hidden) closePanel();
    view = v; $('stage').setAttribute('data-view', v);
    ['tree', 'art', 'time', 'places', 'book'].forEach(function (k) { $('view-' + k).classList.toggle('is-on', k === v); });
    Array.prototype.forEach.call($('nav').children, function (b) { b.classList.toggle('is-on', b.getAttribute('data-view') === v); });
    $('treeCtl').hidden = v !== 'tree'; $('mapCtl').hidden = v !== 'places'; $('bookCtl').hidden = v !== 'book'; $('pageCtl').hidden = v !== 'art' && v !== 'time';
    if (v === 'art' || v === 'time') $('pageLbl').textContent = Math.round(pageZoom[v] * 100) + '%';
    closeMenus(); drawSeg();
    if (v === 'places') { var first = !MW; msize(); if (first) mset(mfit()); }
    if (v === 'tree') { resize(); }
  }
  $('nav').addEventListener('click', function (e) { var v = e.target.getAttribute && e.target.getAttribute('data-view'); if (v) show(v); });
  $('stage').setAttribute('data-view', 'tree');
  // small menus on the title, the plus button and the chart-type pill
  var pop = $('popMenu');
  function closeMenus() { pop.hidden = true; $('depthMenu').hidden = true; }
  function openMenu(anchor, items) {
    pop.textContent = '';
    items.forEach(function (it) { var b = el('button', { type: 'button', class: it[2] ? 'is-on' : '' }, it[0]); b.addEventListener('click', function () { pop.hidden = true; it[1](); }); pop.appendChild(b); });
    pop.hidden = false; var r = anchor.getBoundingClientRect(), below = r.top < window.innerHeight / 2;
    pop.style.top = below ? r.bottom + 8 + 'px' : 'auto'; pop.style.bottom = below ? 'auto' : window.innerHeight - r.top + 8 + 'px';
    if (r.left < window.innerWidth / 2) { pop.style.left = r.left + 'px'; pop.style.right = 'auto'; } else { pop.style.right = window.innerWidth - r.right + 'px'; pop.style.left = 'auto'; }
  }
  function csv() {
    var rows = [['Name', 'Relationship', 'Years', 'Evidence']];
    Object.keys(P).forEach(function (id) { var p = P[id]; rows.push([p.name, id === SELF ? 'Self' : (p.dir ? p.role : (kinship(id) || p.role || '')), p.living ? 'Living' : (lifespan(p) || ''), p.dir || p.anc ? 'Family tree, unchecked' : TIER[p.tier || 'lead']]); });
    var txt = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'text/csv' })), download: 'khazanovich-family.csv' }); document.body.appendChild(a); a.click(); a.remove();
  }
  $('titleBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    var items = [["Leibel's tree", function () { show('tree'); if (root !== SELF) setRoot(SELF); else animateTo(fitCam(), 340); }, root === SELF]];
    if (root !== SELF) items.push([given(P[root]) + "'s tree", function () { show('tree'); animateTo(fitCam(), 340); }, true]);
    items.push(['Put someone else at the center…', openSearch]);
    openMenu($('titleBtn'), items);
  });
  $('plusBtn').addEventListener('click', function (e) { e.stopPropagation(); openMenu($('plusBtn'), [['Find yourself in the tree', openSearch], ['Download the family list (CSV)', csv], ['Print the family history', function () { show('book'); setTimeout(function () { window.print(); }, 150); }]]); });
  $('chartBtn').addEventListener('click', function (e) { e.stopPropagation(); openMenu($('chartBtn'), [['Fan chart', function () {}, true]]); });
  document.addEventListener('click', function (e) { if (!pop.contains(e.target)) pop.hidden = true; });

  /* ================= start ================= */
  function frame(now) {
    if (anim) anim(now);
    if (dirty && view === 'tree') { dirty = false; draw(); }
    if (manim) manim(now);
    if (mdirty && view === 'places' && MW) { mdirty = false; mdraw(); }
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize', function () { resize(); if (panel.hidden) setCam(fitCam()); if (view === 'places') { msize(); } if (!rd.hidden) { rfit(); rset(rc, false); } });
  if (/[?&]matte=1/.test(location.search)) document.documentElement.classList.add('matte');
  resize();
  var start = (location.hash || '').slice(1);
  root = P[start] && !P[start].dir ? start : SELF;
  buildFan(); refreshDepth(); setCam(fitCam());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { mcache = {}; fontsReady = true; dirty = true; });
  requestAnimationFrame(frame);
})();
