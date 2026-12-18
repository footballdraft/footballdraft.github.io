/* FootballDraft homepage logic: stats, filters, slot spin, reveal. Vanilla JS. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Stats from localStorage (defaults to 0; storage can throw in private mode) */
  function read(key) {
    try { return parseInt(localStorage.getItem(key), 10) || 0; } catch (e) { return 0; }
  }
  document.getElementById('st-played').textContent = read('fd_played');
  document.getElementById('st-best').textContent = read('fd_best');
  document.getElementById('st-streak').textContent = read('fd_streak');

  /* 2. Filter pills */
  var pills = document.querySelectorAll('.pill');
  var cards = document.querySelectorAll('.game');
  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      var f = pill.dataset.filter;
      pills.forEach(function (p) {
        var on = p === pill;
        p.classList.toggle('active', on);
        p.setAttribute('aria-pressed', on);
      });
      cards.forEach(function (c) {
        var show = f === 'all' || c.dataset.cat.split(' ').indexOf(f) > -1;
        c.classList.toggle('is-hidden', !show);
        c.classList.remove('is-entering');
        if (show) { void c.offsetWidth; c.classList.add('is-entering'); }
      });
    });
  });

  /* 3. Slot-machine spin: ticks quickly, then slows down and lands */
  var clubs = [
    ['Real Madrid', 'La Liga · 15 Champions League titles'],
    ['FC Barcelona', 'La Liga · 2008–09 treble side'],
    ['Manchester United', 'Premier League · 1999 treble'],
    ['Liverpool', 'Premier League · 2019 Champions'],
    ['Bayern Munich', 'Bundesliga · 2013 treble'],
    ['AC Milan', 'Serie A · Sacchi-era giants'],
    ['Juventus', 'Serie A · nine straight titles'],
    ['Arsenal', 'Premier League · the 2004 Invincibles'],
    ['Manchester City', 'Premier League · 100-point season'],
    ['Inter Milan', 'Serie A · 2010 treble']
  ];
  var btn = document.getElementById('spin-btn');
  var reel = document.getElementById('reel');
  var txt = document.getElementById('reel-text');
  var meta = document.getElementById('reel-meta');
  var busy = false, last = -1;

  btn.addEventListener('click', function () {
    if (busy) return;
    busy = true; btn.disabled = true;
    var target; do { target = Math.floor(Math.random() * clubs.length); } while (target === last);
    last = target;
    if (reduce) { land(target); return; }
    reel.classList.add('spinning');
    meta.textContent = 'Spinning...';
    var i = Math.floor(Math.random() * clubs.length), step = 0, total = 18 + target;
    (function tick() {
      i = (i + 1) % clubs.length; step++;
      txt.textContent = clubs[i][0];
      if (step < total) setTimeout(tick, 50 + step * step * 0.9); /* decelerate */
      else land(target);
    })();
  });
  function land(t) {
    reel.classList.remove('spinning');
    txt.textContent = clubs[t][0];
    meta.textContent = clubs[t][1];
    busy = false; btn.disabled = false;
  }

  /* 4. Staggered scroll reveal (skipped when reduced motion is on) */
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.game, .steps li, .fig, .ftxt, .stats, .faq details, .hero-copy, .preview')
      .forEach(function (el, n) {
        el.classList.add('reveal');
        el.style.setProperty('--d', (n % 4) * 0.07 + 's');
        io.observe(el);
      });
  }
})();
