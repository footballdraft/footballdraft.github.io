/* =========================================================
   FootballDraft – Article page helpers
   js/article.js
   1. Reading progress bar
   2. Scroll-spy for the table of contents
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. Reading progress ---------- */
  var bar = document.getElementById('progress');
  var prose = document.querySelector('.prose');

  if (bar && prose) {
    var updateProgress = function () {
      var rect = prose.getBoundingClientRect();
      var total = prose.offsetHeight - window.innerHeight;
      var scrolled = -rect.top;
      var pct = total > 0 ? Math.min(1, Math.max(0, scrolled / total)) : 0;
      bar.style.width = (pct * 100) + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }

  /* ---------- 2. TOC scroll-spy ---------- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  if (tocLinks.length) {
    var targets = tocLinks
      .map(function (a) {
        var id = a.getAttribute('href').slice(1);
        var el = document.getElementById(id);
        return el ? { link: a, el: el } : null;
      })
      .filter(Boolean);

    var setActive = function () {
      var offset = 100; // header clearance
      var current = null;
      targets.forEach(function (t) {
        if (t.el.getBoundingClientRect().top <= offset) current = t;
      });
      targets.forEach(function (t) {
        t.link.classList.toggle('active', t === current);
      });
    };
    window.addEventListener('scroll', setActive, { passive: true });
    setActive();
  }
})();
