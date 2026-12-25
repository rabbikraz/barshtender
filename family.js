/* Family history page: draws the chart, stories, map and person sheet from family-data.js. */
(function () {
  var F = window.FAMILY;
  if (!F) return;
  var byId = {};
  F.people.forEach(function (p) { byId[p.id] = p; });
  var TIER = { record: 'Record', memory: 'Family memory', lead: 'Lead', search: 'Searched' };
  var SVGNS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function svg(tag, attrs, text) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  /* ---------- counts ---------- */
  var counts = { record: 0, memory: 0, lead: 0 };
  F.people.forEach(function (p) { if (!p.living && counts[p.tier] != null) counts[p.tier]++; });
  document.getElementById('nRecord').textContent = counts.record + ' people so far.';
  document.getElementById('nMemory').textContent = counts.memory + ' people so far.';
  document.getElementById('nLead').textContent = counts.lead + ' people so far.';
  document.getElementById('updated').textContent = F.updated;

  /* ---------- family links ---------- */
  var kids = {}, spouses = {};
  function link(map, a, b) { (map[a] = map[a] || []).indexOf(b) < 0 && map[a].push(b); }
  F.people.forEach(function (p) {
    if (p.father && byId[p.father]) link(kids, p.father, p.id);
    if (p.mother && byId[p.mother]) link(kids, p.mother, p.id);
    if (p.father && p.mother && byId[p.father] && byId[p.mother]) { link(spouses, p.father, p.mother); link(spouses, p.mother, p.father); }
    (p.spouse || []).forEach(function (sid) { if (byId[sid]) { link(spouses, p.id, sid); link(spouses, sid, p.id); } });
  });
  function siblings(id) {
    var p = byId[id], out = [];
    F.people.forEach(function (c) {
      if (c.id !== id && ((p.father && c.father === p.father) || (p.mother && c.mother === p.mother))) out.push(c.id);
    });
    return out;
  }
  function shortName(p) { return p.short || p.name.split(/[ ,(]/)[0]; }
  function tierOf(p) { return p.living ? 'living' : p.tier; }
  function subline(p) { return p.living ? (p.role ? p.role + ' · Living' : 'Living') : (p.years ? p.years + ' · ' : '') + TIER[p.tier]; }

  /* ---------- chart: the chosen person in the middle, parents to the right, children to the left ---------- */
  var COL = 232, NODE_W = 196, ROW = 88, TOP = 26;
  var chart = document.getElementById('chartRoot');
  var center = 'leibel';

  function layout(id, next) {
    var rows = {}, n = 0, depth = 0;
    (function walk(pid, gen) {
      depth = Math.max(depth, gen);
      var ys = next(pid).map(function (q) { return walk(q, gen + 1); });
      var y = ys.length ? (ys[0] + ys[ys.length - 1]) / 2 : n++;
      rows[pid] = { gen: gen, row: y };
      return y;
    })(id, 0);
    return { rows: rows, count: n, depth: depth };
  }

  function drawChart() {
    var c = byId[center];
    var up = layout(center, function (pid) { var p = byId[pid]; return [p.father, p.mother].filter(function (x) { return x && byId[x]; }); });
    var down = layout(center, function (pid) { return kids[pid] || []; });
    var shiftUp = Math.max(0, down.rows[center].row - up.rows[center].row);
    var shiftDown = Math.max(0, up.rows[center].row - down.rows[center].row);
    var pos = {};
    Object.keys(up.rows).forEach(function (id) { pos[id] = { col: down.depth + up.rows[id].gen, row: up.rows[id].row + shiftUp }; });
    Object.keys(down.rows).forEach(function (id) { if (id !== center) pos[id] = { col: down.depth - down.rows[id].gen, row: down.rows[id].row + shiftDown }; });
    var rowsN = Math.max(up.count + shiftUp, down.count + shiftDown);
    var W = (down.depth + up.depth) * COL + NODE_W, H = TOP + rowsN * ROW;

    chart.textContent = '';
    chart.style.width = W + 'px';
    chart.style.height = H + 'px';
    var lines = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    chart.appendChild(lines);
    var UP = ['', 'Parents', 'Grandparents', 'Great-grandparents', '2nd great', '3rd great', '4th great'];
    var DOWN = ['', 'Children', 'Grandchildren', 'Great-grandchildren', '2nd great-grandchildren'];
    for (var col = 0; col <= down.depth + up.depth; col++) {
      var g = col - down.depth;
      var lab = el('span', { class: 'fam-gen' }, g === 0 ? 'At the center' : (g > 0 ? UP[g] : DOWN[-g]) || '');
      lab.style.left = col * COL + 'px';
      chart.appendChild(lab);
    }
    function ny(id) { return TOP + pos[id].row * ROW + 4; }
    function wire(a, b, t) { /* a is left of b */
      var x1 = pos[a].col * COL + NODE_W, y1 = ny(a) + 25, x2 = pos[b].col * COL, y2 = ny(b) + 25, mx = (x1 + x2) / 2;
      lines.appendChild(svg('path', {
        d: 'M' + x1 + ' ' + y1 + ' H' + mx + ' V' + y2 + ' H' + x2, fill: 'none',
        stroke: t === 'living' ? '#f2eee8' : cssVar('--' + t), 'stroke-opacity': t === 'living' ? 0.3 : 0.55,
        'stroke-width': 1.4, 'stroke-dasharray': t === 'lead' ? '4 4' : ''
      }));
    }
    Object.keys(pos).forEach(function (id) {
      var p = byId[id];
      var b = el('button', { type: 'button', class: 'fam-node ' + (p.living ? 'is-living' : 't-' + p.tier) + (id === center ? ' is-center' : ''), 'data-id': id, 'aria-pressed': 'false' });
      b.style.left = pos[id].col * COL + 'px';
      b.style.top = ny(id) + 'px';
      b.appendChild(el('b', null, p.name));
      b.appendChild(el('small', null, subline(p)));
      (spouses[id] || []).forEach(function (sid) {
        if (!pos[sid]) b.appendChild(el('small', { class: 'fam-with' }, (/^Engaged/.test(byId[sid].role || '') ? 'engaged to ' : 'with ') + byId[sid].name));
      });
      b.addEventListener('click', function () { openPerson(id); });
      chart.appendChild(b);
    });
    Object.keys(up.rows).forEach(function (id) {
      var p = byId[id];
      [p.father, p.mother].forEach(function (pid) { if (pid && pos[pid]) wire(id, pid, tierOf(byId[pid])); });
    });
    Object.keys(down.rows).forEach(function (id) {
      (kids[id] || []).forEach(function (kid) { wire(kid, id, tierOf(byId[kid])); });
    });

    document.getElementById('centerName').textContent = c.name;
    var hint = document.getElementById('centerHint');
    var alone = Object.keys(pos).length === 1;
    hint.textContent = 'Every generation we know for ' + shortName(c) + '. Parents run to the right, children to the left. Swipe sideways to see it all.';
    chart.parentNode.hidden = alone; hint.hidden = alone;
    document.getElementById('centerReset').hidden = center === 'leibel';
    var frame = chart.parentNode, node = chart.querySelector('.is-center');
    if (node) frame.scrollLeft = Math.max(0, node.offsetLeft - (frame.clientWidth - NODE_W) / 2 + 26);
  }

  /* ---------- family view: parents above, husband or wife beside, children below ---------- */
  var unit = document.getElementById('unitRoot');
  function parentsOf(id) { var p = byId[id]; return [p.father, p.mother].filter(function (x) { return x && byId[x]; }); }
  function pcard(id, label) {
    var p = byId[id];
    var b = el('button', { type: 'button', class: 'fam-card ' + (p.living ? 'is-living' : 't-' + p.tier) });
    if (label) b.appendChild(el('span', { class: 'fam-card-label' }, label));
    b.appendChild(el('b', null, p.name));
    b.appendChild(el('small', null, p.living ? 'Living' : (p.years ? p.years + ' · ' : '') + TIER[p.tier]));
    b.addEventListener('click', function () { setCenter(id); unit.scrollIntoView({ block: 'start' }); });
    return b;
  }
  function row(title, ids, labelFor, cls) {
    if (!ids.length) return;
    var sec = el('div', { class: 'fam-row' });
    sec.appendChild(el('p', { class: 'fam-row-title' }, title));
    var grid = el('div', { class: 'fam-cards ' + (cls || '') });
    ids.forEach(function (id) { grid.appendChild(pcard(id, labelFor ? labelFor(id) : '')); });
    sec.appendChild(grid);
    unit.appendChild(sec);
  }
  function partnerWord(a, b) { return /^Engaged/.test(byId[a].role || '') || /^Engaged/.test(byId[b].role || '') ? 'Engaged to' : 'Married to'; }
  function drawUnit() {
    var p = byId[center];
    unit.textContent = '';
    var par = parentsOf(center), gp = [];
    par.forEach(function (x) { parentsOf(x).forEach(function (g) { gp.push(g); }); });
    row('Grandparents', gp, function (g) { var via = par.filter(function (x) { return parentsOf(x).indexOf(g) >= 0; })[0]; return via === p.father ? "Father's side" : "Mother's side"; });
    row('Parents', par, function (x) { return x === p.father ? 'Father' : 'Mother'; });

    var mid = el('div', { class: 'fam-row' });
    var couple = el('div', { class: 'fam-couple' });
    var me = el('div', { class: 'fam-me ' + (p.living ? 'is-living' : 't-' + p.tier) });
    me.appendChild(el('span', { class: 'fam-card-label' }, 'At the center'));
    me.appendChild(el('b', null, p.name));
    if (p.hebrew) me.appendChild(el('span', { class: 'heb', lang: 'he', dir: 'rtl' }, p.hebrew));
    me.appendChild(el('small', null, subline(p)));
    var ev = el('button', { type: 'button', class: 'fam-me-btn' }, p.living ? 'More about ' + shortName(p) : 'Story and evidence');
    ev.addEventListener('click', function () { openPerson(center); });
    me.appendChild(ev);
    couple.appendChild(me);
    (spouses[center] || []).forEach(function (sid) { couple.appendChild(pcard(sid, partnerWord(center, sid))); });
    mid.appendChild(couple);
    unit.appendChild(mid);

    row('Brothers and sisters', siblings(center), function (c) { var sp = (spouses[c] || [])[0]; return sp ? 'with ' + byId[sp].name : ''; }, 'is-compact');
    var ch = kids[center] || [];
    row('Children', ch, function (c) { var sp = (spouses[c] || [])[0]; return sp ? 'with ' + byId[sp].name : ''; }, 'is-compact');
    var gk = [];
    ch.forEach(function (c) { (kids[c] || []).forEach(function (g) { if (gk.indexOf(g) < 0) gk.push(g); }); });
    row('Grandchildren', gk, function (g) { var via = ch.filter(function (c) { return (kids[c] || []).indexOf(g) >= 0; })[0]; return 'child of ' + shortName(byId[via]); }, 'is-compact');
    if (!par.length && !ch.length && !(spouses[center] || []).length) unit.appendChild(el('p', { class: 'fam-chart-note' }, 'We do not have family links recorded for ' + shortName(p) + ' yet.'));
  }

  function setCenter(id, quiet) {
    if (!byId[id]) return;
    center = id;
    drawUnit();
    drawChart();
    if (!quiet) { try { history.replaceState(null, '', '#' + id); } catch (e) { location.hash = id; } }
  }
  document.getElementById('centerReset').addEventListener('click', function () { setCenter('leibel'); });

  /* ---------- find yourself ---------- */
  var ALL = window.FAMILY_ALL || [];
  var index = [];
  var seen = {};
  ALL.forEach(function (e) { if (e.id) seen[e.id] = e; });
  F.people.forEach(function (p) {
    index.push({ key: (p.name + ' ' + (p.hebrew || '')).toLowerCase(), id: p.id, name: p.name, sub: p.id === 'leibel' ? 'This page starts with him' : (seen[p.id] ? relText(seen[p.id]) : (p.role || '')) });
  });
  ALL.forEach(function (e) {
    if (e.id) return;
    index.push({ key: e.n.toLowerCase().replace(/"/g, ''), entry: e, name: e.n, sub: relText(e) });
  });
  function relText(e) {
    if (e.u) return "In the family tree, most likely by marriage";
    var side = e.s === 'P' ? ", on his father's side" : e.s === 'M' ? ", on his mother's side" : '';
    return e.r === 'Self' ? 'Leibel himself' : "Leibel's " + e.r.charAt(0).toLowerCase() + e.r.slice(1) + side;
  }
  var input = document.getElementById('findInput'), results = document.getElementById('findResults'), card = document.getElementById('findCard');
  function search() {
    var q = input.value.trim().toLowerCase().replace(/"/g, '');
    results.textContent = ''; card.hidden = true;
    if (q.length < 2) return;
    var words = q.split(/\s+/);
    var hits = index.filter(function (it) { return words.every(function (w) { return it.key.indexOf(w) >= 0; }); });
    hits.slice(0, 14).forEach(function (it) {
      var li = el('li');
      var b = el('button', { type: 'button' });
      b.appendChild(el('b', null, it.name));
      b.appendChild(el('span', null, it.sub));
      b.addEventListener('click', function () { choose(it); });
      li.appendChild(b); results.appendChild(li);
    });
    if (!hits.length) results.appendChild(el('li', { class: 'fam-find-none' }, 'Nobody by that name yet. Try another spelling, or tell Leibel who is missing.'));
    else if (hits.length > 14) results.appendChild(el('li', { class: 'fam-find-none' }, (hits.length - 14) + ' more. Keep typing to narrow it down.'));
  }
  function choose(it) {
    results.textContent = '';
    if (it.id) {
      card.hidden = true;
      input.value = '';
      setCenter(it.id);
      unit.scrollIntoView({ block: 'start' });
      return;
    }
    var e = it.entry;
    card.textContent = '';
    card.appendChild(el('span', { class: 'fam-tag lead' }, "From a relative's tree"));
    card.appendChild(el('h3', null, e.n));
    card.appendChild(el('p', { class: 'rel' }, relText(e) + '.'));
    var bits = [];
    if (e.b || e.d) bits.push((e.b ? 'Born ' + e.b : '') + (e.b && e.d ? ', died ' : (e.d ? 'Died ' : '')) + (e.d || ''));
    if (e.p) bits.push(e.p);
    if (bits.length) card.appendChild(el('p', { class: 'yrs' }, bits.join(' · ')));
    card.appendChild(el('p', null, e.u
      ? 'You are in the family tree, but our notes do not say yet whose husband, wife or relative you are. Tell Leibel and you will be put in your place on the chart.'
      : 'You are in the family. We know how you are related to Leibel, but your own parents are not in our notes yet, so the chart cannot be drawn around you. Send Leibel your parents\' and grandparents\' names and it will be.'));
    card.hidden = false;
  }
  input.addEventListener('input', search);
  document.getElementById('findForm').addEventListener('submit', function (ev) { ev.preventDefault(); search(); });
  document.getElementById('nAll').textContent = String(index.length);

  /* ---------- person sheet ---------- */
  var sheet = document.getElementById('sheet'), scrim = document.getElementById('scrim'), body = document.getElementById('sheetBody');
  var lastFocus = null;

  function srcList(ids) {
    var ul = el('ul', { class: 'fam-src' });
    (ids || []).forEach(function (sid) {
      var s = F.sources[sid];
      if (!s) return;
      var li = el('li');
      if (s.url) li.appendChild(el('a', { href: s.url, rel: 'noopener' }, s.label)); else li.textContent = s.label;
      ul.appendChild(li);
    });
    return ul;
  }
  function figure(key) {
    var ph = F.photos[key];
    var f = el('figure');
    f.appendChild(el('img', { src: ph.src, alt: ph.alt, loading: 'lazy' }));
    f.appendChild(el('figcaption', null, ph.caption));
    return f;
  }
  function kinButton(id, label) {
    var p = byId[id];
    if (!p) return null;
    var b = el('button', { type: 'button' }, label + ': ' + p.name);
    b.addEventListener('click', function () { openPerson(id); });
    return b;
  }

  function openPerson(id) {
    var p = byId[id];
    if (!p) return;
    body.textContent = '';
    body.appendChild(el('span', { class: 'fam-tag ' + (p.living ? 'living' : p.tier) }, (p.living ? 'Living' : TIER[p.tier]) + (p.line ? ' · ' + p.line : '')));
    body.appendChild(el('h3', null, p.name));
    if (p.living && !p.summary) body.appendChild(el('p', { class: 'sum' }, (p.role || 'Family') + '. Living, so dates are left off this page.'));
    if (p.hebrew) { var h = el('p', { class: 'heb', lang: 'he', dir: 'rtl' }, p.hebrew); body.appendChild(h); }
    if (p.years) body.appendChild(el('p', { class: 'yrs' }, p.years));
    if (p.summary) body.appendChild(el('p', { class: 'sum' }, p.summary));
    if (p.photo) body.appendChild(figure(p.photo));
    var ul = el('ul', { class: 'fam-facts' });
    (p.facts || []).forEach(function (f) {
      var li = el('li', { class: 't-' + f.tier });
      li.appendChild(el('span', { class: 'fam-tag ' + f.tier }, TIER[f.tier]));
      li.appendChild(el('p', null, f.t));
      li.appendChild(srcList(f.src));
      ul.appendChild(li);
    });
    body.appendChild(ul);
    var kin = el('div', { class: 'fam-kin' });
    [[p.father, 'Father'], [p.mother, 'Mother']].forEach(function (k) { var b = k[0] && kinButton(k[0], k[1]); if (b) kin.appendChild(b); });
    (spouses[id] || []).forEach(function (sid) { var b = kinButton(sid, byId[sid].role && /^Engaged/.test(byId[sid].role) || p.role && /^Engaged/.test(p.role) ? 'Engaged to' : 'Married to'); if (b) kin.appendChild(b); });
    siblings(id).forEach(function (sid) { var b = kinButton(sid, 'Brother or sister'); if (b) kin.appendChild(b); });
    (kids[id] || []).forEach(function (cid) { var b = kinButton(cid, 'Child'); if (b) kin.appendChild(b); });
    if (kin.children.length) body.appendChild(kin);
    if (id !== center) {
      var cb = el('button', { type: 'button', class: 'fam-center-btn' }, 'Put ' + shortName(p) + ' at the center of the chart');
      cb.addEventListener('click', function () { closeSheet(); setCenter(id); unit.scrollIntoView({ block: 'start' }); });
      body.appendChild(cb);
    }

    document.querySelectorAll('.fam-node[aria-pressed]').forEach(function (n) { n.setAttribute('aria-pressed', n.getAttribute('data-id') === id ? 'true' : 'false'); });
    if (!sheet.classList.contains('is-open')) lastFocus = document.activeElement;
    sheet.classList.add('is-open'); scrim.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    sheet.scrollTop = 0;
    document.getElementById('sheetClose').focus({ preventScroll: true });
  }
  function closeSheet() {
    sheet.classList.remove('is-open'); scrim.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('.fam-node[aria-pressed="true"]').forEach(function (n) { n.setAttribute('aria-pressed', 'false'); });
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.getElementById('sheetClose').addEventListener('click', closeSheet);
  scrim.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  var start = (location.hash || '').slice(1);
  setCenter(byId[start] ? start : 'leibel', true);
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (byId[h] && h !== center) setCenter(h, true); });

  /* ---------- stories ---------- */
  var stories = document.getElementById('storiesRoot');
  F.stories.forEach(function (s) {
    var art = el('article', { class: 'fam-story' + (s.photo ? ' has-photo' : ''), id: 'story-' + s.id });
    var text = el('div');
    text.appendChild(el('span', { class: 'fam-tag ' + s.tier }, s.kicker + ' · ' + TIER[s.tier]));
    text.appendChild(el('h3', null, s.title));
    s.body.forEach(function (par) { text.appendChild(el('p', null, par)); });
    var more = el('button', { type: 'button', class: 'fam-more' }, 'See the evidence for ' + shortName(byId[s.person]));
    more.addEventListener('click', function () { openPerson(s.person); });
    text.appendChild(more);
    art.appendChild(text);
    if (s.photo) art.appendChild(figure(s.photo));
    stories.appendChild(art);
  });

  /* ---------- map ---------- */
  var map = document.getElementById('mapRoot');
  var LON0 = 22, LON1 = 76, LAT0 = 41, LAT1 = 61.5, MW = 900, MH = 470, PAD = 34;
  function px(lon) { return PAD + (lon - LON0) / (LON1 - LON0) * (MW - 2 * PAD); }
  function py(lat) { return MH - PAD - (lat - LAT0) / (LAT1 - LAT0) * (MH - 2 * PAD); }
  for (var lon = 30; lon <= 70; lon += 10) {
    map.appendChild(svg('line', { x1: px(lon), x2: px(lon), y1: 14, y2: MH - 22, stroke: '#f2eee8', 'stroke-opacity': 0.07 }));
    map.appendChild(svg('text', { x: px(lon), y: MH - 8, 'text-anchor': 'middle', 'font-size': 10, 'fill-opacity': 0.4 }, lon + '° E'));
  }
  for (var lat = 45; lat <= 60; lat += 5) {
    map.appendChild(svg('line', { x1: 30, x2: MW - 14, y1: py(lat), y2: py(lat), stroke: '#f2eee8', 'stroke-opacity': 0.07 }));
    map.appendChild(svg('text', { x: 8, y: py(lat) + 3, 'font-size': 10, 'fill-opacity': 0.4 }, lat + '° N'));
  }
  var placeById = {};
  F.places.forEach(function (p) { placeById[p.id] = p; });
  F.journeys.forEach(function (j) {
    var a = placeById[j.from], b = placeById[j.to];
    var x1 = px(a.lon), y1 = py(a.lat), x2 = px(b.lon), y2 = py(b.lat);
    var cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.16 - 14;
    var path = svg('path', { d: 'M' + x1 + ' ' + y1 + ' Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y2, fill: 'none', stroke: cssVar('--' + j.tier), 'stroke-width': 1.5, 'stroke-opacity': 0.7, 'stroke-dasharray': j.tier === 'lead' ? '5 5' : '' });
    path.appendChild(svg('title', null, j.label));
    map.appendChild(path);
    if (Math.abs(x2 - x1) > 120) {
      var t = 0.5, lx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, ly = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
      map.appendChild(svg('text', { x: lx, y: ly - 7, 'text-anchor': 'middle', 'font-size': 12, 'fill-opacity': 0.62 }, j.label));
    }
  });
  F.places.forEach(function (p) {
    var x = px(p.lon), y = py(p.lat), c = cssVar('--' + p.tier);
    map.appendChild(svg('circle', { cx: x, cy: y, r: 5, fill: p.tier === 'record' ? c : cssVar('--panel'), stroke: c, 'stroke-width': 2 }));
    var anchor = p.anchor || 'start';
    map.appendChild(svg('text', { x: x + p.dx, y: y + p.dy, 'text-anchor': anchor, 'font-size': 15, 'font-weight': 700 }, p.name));
    map.appendChild(svg('text', { x: x + p.dx, y: y + p.dy + 14, 'text-anchor': anchor, 'font-size': 11.5, 'fill-opacity': 0.6 }, p.who));
  });
  map.appendChild(svg('text', { x: 36, y: 30, 'font-size': 12.5, 'fill-opacity': 0.62 }, '← Boston and New York, about 7,000 km west'));

  var am = document.getElementById('americaRoot');
  F.america.forEach(function (a) {
    var li = el('li');
    li.appendChild(el('b', null, a.name));
    li.appendChild(el('span', null, a.who));
    am.appendChild(li);
  });

  /* ---------- the family today ---------- */
  var today = document.getElementById('todayRoot');
  (F.today || []).forEach(function (g) {
    var d = el('div', { class: 'fam-today-group' });
    d.appendChild(el('h3', null, g.title));
    var ul = el('ul');
    g.lines.forEach(function (t) { ul.appendChild(el('li', null, t)); });
    d.appendChild(ul);
    today.appendChild(d);
  });

  /* ---------- questions and sources ---------- */
  var q = document.getElementById('questionsRoot');
  F.questions.forEach(function (t) { q.appendChild(el('li', null, t)); });
  var sr = document.getElementById('sourcesRoot');
  Object.keys(F.sources).forEach(function (k) {
    var s = F.sources[k], li = el('li');
    if (s.url) li.appendChild(el('a', { href: s.url, rel: 'noopener' }, s.label)); else li.textContent = s.label;
    sr.appendChild(li);
  });
})();
