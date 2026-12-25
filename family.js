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

  /* ---------- chart ---------- */
  var COL = 232, NODE_W = 196, ROW = 74, TOP = 26;
  var pos = {}, nextRow = 0, maxGen = 0;
  function place(id, gen) {
    var p = byId[id];
    if (!p) return null;
    maxGen = Math.max(maxGen, gen);
    var ys = [];
    [p.father, p.mother].forEach(function (pid) {
      if (pid && byId[pid]) ys.push(place(pid, gen + 1));
    });
    var y = ys.length ? (ys[0] + ys[ys.length - 1]) / 2 : nextRow++;
    pos[id] = { gen: gen, row: y };
    return y;
  }
  place('leibel', 0);

  var chart = document.getElementById('chartRoot');
  var W = maxGen * COL + NODE_W, H = TOP + nextRow * ROW;
  chart.style.width = W + 'px';
  chart.style.height = H + 'px';
  var lines = svg('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
  chart.appendChild(lines);

  var GEN = ['Leibel', 'Parents', 'Grandparents', 'Great-grandparents', '2nd great', '3rd great', '4th great'];
  for (var g = 0; g <= maxGen; g++) {
    var lab = el('span', { class: 'fam-gen' }, GEN[g] || '');
    lab.style.left = g * COL + 'px';
    chart.appendChild(lab);
  }

  function nodeY(id) { return TOP + pos[id].row * ROW + 4; }
  Object.keys(pos).forEach(function (id) {
    var p = byId[id], at = pos[id];
    var b = el('button', { type: 'button', class: 'fam-node' + (p.living ? ' is-living' : ' t-' + p.tier), 'data-id': id });
    b.style.left = at.gen * COL + 'px';
    b.style.top = nodeY(id) + 'px';
    b.appendChild(el('b', null, p.name));
    b.appendChild(el('small', null, p.living ? 'Living' : (p.years ? p.years + ' · ' : '') + TIER[p.tier]));
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { openPerson(id); });
    chart.appendChild(b);
    [p.father, p.mother].forEach(function (pid) {
      if (!pid || !pos[pid]) return;
      var x1 = at.gen * COL + NODE_W, y1 = nodeY(id) + 25;
      var x2 = pos[pid].gen * COL, y2 = nodeY(pid) + 25, mx = (x1 + x2) / 2;
      var t = byId[pid].living ? 'muted' : byId[pid].tier;
      lines.appendChild(svg('path', {
        d: 'M' + x1 + ' ' + y1 + ' H' + mx + ' V' + y2 + ' H' + x2,
        fill: 'none', stroke: cssVar('--' + t) || '#9b97b3', 'stroke-opacity': t === 'muted' ? 0.4 : 0.55,
        'stroke-width': 1.4, 'stroke-dasharray': t === 'lead' ? '4 4' : (t === 'muted' ? '1 4' : '')
      }));
    });
  });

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
    F.people.forEach(function (c) { if (c.father === id || c.mother === id) { var b = kinButton(c.id, 'Child'); if (b) kin.appendChild(b); } });
    if (kin.children.length) body.appendChild(kin);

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

  /* ---------- stories ---------- */
  var stories = document.getElementById('storiesRoot');
  F.stories.forEach(function (s) {
    var art = el('article', { class: 'fam-story' + (s.photo ? ' has-photo' : ''), id: 'story-' + s.id });
    var text = el('div');
    text.appendChild(el('span', { class: 'fam-tag ' + s.tier }, s.kicker + ' · ' + TIER[s.tier]));
    text.appendChild(el('h3', null, s.title));
    s.body.forEach(function (par) { text.appendChild(el('p', null, par)); });
    var more = el('button', { type: 'button', class: 'fam-more' }, 'See the evidence for ' + byId[s.person].name.split(/[ ,(]/)[0]);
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
