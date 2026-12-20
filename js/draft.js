/* Shared football draft engine. Each game page sets window.DRAFT before loading this file. */
(function () {
  'use strict';
  var C = window.DRAFT, $ = function (s) { return document.querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Pitch coordinates per position group (4-3-3). GK = goalkeeper, DF/MF/FW = outfield lines */
  var XY = { GK: [[150, 322]], DF: [[48, 258], [118, 258], [182, 258], [252, 258]], MF: [[80, 180], [150, 180], [220, 180]], FW: [[66, 98], [150, 98], [234, 98]] };
  var CAP = { GK: 1, DF: 4, MF: 3, FW: 3 }, team = { GK: [], DF: [], MF: [], FW: [] };
  function parse(list) {
    return list.map(function (c) {
      return { n: c.n, c: c.c, p: c.p.split(';').map(function (s) { var a = s.split(','); return { n: a[0], g: a[1], r: +a[2], $: C.budget ? Math.round(Math.pow(+a[2] - 60, 2) / 32) : 0 }; }) };
    });
  }
  var clubs = parse(C.sides ? C.sides[0].clubs : C.clubs);
  if (C.sides) C.vs = C.sides[0].vs;
  var cur = null, busy = false, last = -1, full = false;

  function all() { return [].concat(team.GK, team.DF, team.MF, team.FW); }
  function avg() { var a = all(); return a.length ? a.reduce(function (s, p) { return s + p.r; }, 0) / a.length : 0; }
  /* Budget helpers: keep enough money back to fill every open slot with the cheapest player in that position */
  function spent() { return all().reduce(function (s, p) { return s + p.$; }, 0); }
  function minPrice(g) { var m = 1e9; clubs.forEach(function (c) { c.p.forEach(function (p) { if (p.g === g && p.$ < m) m = p.$; }); }); return m; }
  function reserve(skip) { var t = 0; Object.keys(CAP).forEach(function (g) { t += Math.max(0, CAP[g] - team[g].length - (skip === g ? 1 : 0)) * minPrice(g); }); return t; }
  function affordable(p) { return !C.budget || spent() + p.$ + reserve(p.g) <= C.budget; }
  function crest(c) { /* generated SVG shield, no image files */
    return '<svg viewBox="0 0 40 48" width="44" height="52" aria-hidden="true"><path d="M4 4h32v22c0 9-7 15-16 18C11 41 4 35 4 26z" fill="' + c.c + '"/><text x="20" y="29" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">' + c.n.slice(0, 3).toUpperCase() + '</text></svg>';
  }
  function pitch() {
    var s = '<rect x="6" y="6" width="288" height="348" rx="18" fill="#10B981"/><g fill="none" stroke="#fff" stroke-width="2.5" opacity=".6"><rect x="22" y="22" width="256" height="316" rx="6"/><line x1="22" y1="180" x2="278" y2="180"/><circle cx="150" cy="180" r="38"/><rect x="90" y="22" width="120" height="50"/><rect x="90" y="288" width="120" height="50"/></g>';
    Object.keys(XY).forEach(function (g) {
      XY[g].forEach(function (xy, i) {
        var p = team[g][i], x = xy[0], y = xy[1];
        s += p ? '<circle cx="' + x + '" cy="' + y + '" r="17" fill="#4F46E5" stroke="#fff" stroke-width="3"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">' + p.r + '</text><text x="' + x + '" y="' + (y + 32) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">' + p.n + '</text>'
          : '<circle cx="' + x + '" cy="' + y + '" r="17" fill="rgba(255,255,255,.15)" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">' + g + '</text>';
      });
    });
    $('#pitch').innerHTML = s;
    $('#rate').textContent = avg() ? avg().toFixed(1) : '0';
    $('#cnt').textContent = all().length + '/11';
    if (C.budget) { $('#left').textContent = '€' + (C.budget - spent()) + 'M'; $('#mf').setAttribute('width', 300 * spent() / C.budget); }
  }
  function showRoster() {
    var h = '';
    cur.p.forEach(function (p, i) {
      var ok = team[p.g].length < CAP[p.g] && affordable(p);
      h += '<button type="button" class="pick" data-i="' + i + '"' + (ok ? '' : ' disabled') + '><b>' + p.r + '</b><span>' + p.n + '</span><em>' + p.g + (C.budget ? ' · €' + p.$ + 'M' : '') + '</em></button>';
    });
    $('#roster').innerHTML = h;
  }
  function spin() {
    if (busy || full) return;
    busy = true; $('#roster').innerHTML = ''; $('#spin').disabled = true;
    var t; do { t = Math.floor(Math.random() * clubs.length); } while (t === last); last = t;
    var step = 0, total = reduce ? 1 : 16 + t, i = t;
    (function tick() {
      i = (i + 1) % clubs.length; step++;
      var c = step < total ? clubs[i] : clubs[t];
      $('#club').textContent = c.n; $('#crest').innerHTML = crest(c);
      if (step < total) return setTimeout(tick, 45 + step * step * 0.9);
      cur = clubs[t]; busy = false;
      var any = cur.p.some(function (p) { return team[p.g].length < CAP[p.g] && affordable(p); });
      if (!any) { $('#status').textContent = 'No fit for your open slots. Spinning again...'; return setTimeout(function () { $('#spin').disabled = false; spin(); }, 900); }
      $('#status').textContent = 'Pick one player for an open slot.'; showRoster();
    })();
  }
  function pick(i) {
    var p = cur.p[i]; if (!p || team[p.g].length >= CAP[p.g] || !affordable(p)) return;
    team[p.g].push(p); cur = null; $('#roster').innerHTML = ''; pitch();
    full = all().length === 11; $('#spin').disabled = false;
    $('#status').textContent = full ? 'Your XI is ready.' : 'Spin again for your next pick.';
    $('#spin').textContent = full ? 'Simulate ' + C.label : 'Spin a Club';
  }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return parseInt(localStorage.getItem(k), 10) || 0; } catch (e) { return 0; } }
  function sim() {
    var r = avg(), W = 0, D = 0, L = 0, run = 0, best = 0, strip = '';
    for (var m = 1; m <= C.matches; m++) {
      var o = C.vs ? C.vs.rating + (Math.random() - .5) * 4 : C.ramp ? C.ramp[0] + (C.ramp[1] - C.ramp[0]) * (m - 1) / (C.matches - 1) + (Math.random() - .5) * 3 : C.opp[0] + Math.random() * (C.opp[1] - C.opp[0]), df = r - o, x = Math.random();
      var pl = Math.min(.6, Math.max(.004, .32 - df * .028)), pd = Math.min(.25, Math.max(.02, .2 - df * .008));
      var res = x < pl ? 'L' : x < pl + pd ? 'D' : 'W';
      if (res === 'L') { L++; run = 0; } else { res === 'W' ? W++ : D++; run++; best = Math.max(best, run); }
      strip += '<i class="' + res + '" title="Match ' + m + (C.rounds ? ' (' + C.rounds[m - 1] + ')' : '') + ': ' + ({ W: 'Win', D: 'Draw', L: 'Loss' })[res] + '"></i>';
      if (C.ko && res === 'L') break;
    }
    var verdict = C.vs ? (W > L ? 'You beat ' + C.vs.name + ' ' + W + '-' + L + '!' : W === L ? 'A drawn series against ' + C.vs.name + '. Draft again.' : C.vs.name + ' win the series. Try a different XI.') : C.ko && L ? 'Knocked out in match ' + (W + D + L) + ' of ' + C.matches + (C.rounds ? ' by ' + C.rounds[W + D + L - 1] : '') + '. Strengthen your defence and try again.' : L === 0 ? 'Perfect run! Your XI went ' + C.label + ' unbeaten.' : L <= 3 ? 'So close. A title-winning side, but not perfect.' : L <= 8 ? 'A solid season. Upgrade your defence and try again.' : 'A tough campaign. Spin again and chase higher ratings.';
    store('fd_played', load('fd_played') + 1); store('fd_best', Math.max(load('fd_best'), best));
    var el = $('#result'); el.hidden = false;
    el.innerHTML = '<h3>' + W + 'W ' + D + 'D ' + L + 'L' + (C.ko || C.nopts ? '' : ' · ' + (W * 3 + D) + ' pts') + '</h3><p>' + verdict + ' Longest unbeaten run: ' + best + '.</p><div class="strip">' + strip + '</div><div class="acts"><button class="btn btn-primary" id="again" type="button">Play Again</button><button class="btn btn-ghost" id="share" type="button">Copy Result</button></div>';
    $('#again').onclick = reset;
    $('#share').onclick = function () {
      var t = 'My ' + C.title + ' XI (' + r.toFixed(1) + ' rating): ' + W + 'W ' + D + 'D ' + L + 'L. Try it: https://footballdraft.github.io/' + C.slug;
      navigator.clipboard ? navigator.clipboard.writeText(t).then(function () { $('#share').textContent = 'Copied!'; }) : prompt('Copy:', t);
    };
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  }
  function reset() {
    team = { GK: [], DF: [], MF: [], FW: [] }; cur = null; full = false; last = -1;
    $('#result').hidden = true; $('#spin').textContent = 'Spin a Club'; $('#spin').disabled = false;
    $('#club').textContent = 'Spin to reveal a club'; $('#crest').innerHTML = ''; $('#status').textContent = 'Pick one player each spin.'; $('#roster').innerHTML = ''; pitch();
  }
  $('#spin').addEventListener('click', function () { full ? sim() : spin(); });
  $('#roster').addEventListener('click', function (e) { var b = e.target.closest('.pick'); if (b && !b.disabled) pick(+b.dataset.i); });
  var sb = $('#sides'), vsEl = $('#vs');
  function vsNote() { if (vsEl && C.vs) vsEl.textContent = 'Opponent: ' + C.vs.name + ' (rating ' + C.vs.rating + '). Best of ' + C.matches + ' matches.'; }
  if (C.sides && sb) {
    sb.innerHTML = C.sides.map(function (s, i) { return '<button type="button" class="pill' + (i ? '' : ' active') + '" data-i="' + i + '" aria-pressed="' + !i + '">' + s.label + '</button>'; }).join('');
    sb.addEventListener('click', function (e) {
      var b = e.target.closest('.pill'); if (!b || busy) return;
      var i = +b.dataset.i; clubs = parse(C.sides[i].clubs); C.vs = C.sides[i].vs;
      sb.querySelectorAll('.pill').forEach(function (p) { var on = p === b; p.classList.toggle('active', on); p.setAttribute('aria-pressed', on); });
      reset(); vsNote();
    });
  }
  vsNote();
  pitch();

  /* Scroll reveal, skipped for reduced motion */
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
    document.querySelectorAll('.rv').forEach(function (el, n) { el.classList.add('reveal'); el.style.setProperty('--d', (n % 3) * .08 + 's'); io.observe(el); });
  }
})();
