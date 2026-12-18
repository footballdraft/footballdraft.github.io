/* Injects the shared footer into #site-footer */
(function () {
  var base = 'https://footballdraft.github.io/';
  var el = document.getElementById('site-footer');
  if (!el) return;
  el.innerHTML =
    '<footer class="site-footer"><div class="in">' +
    '<p>&copy; ' + new Date().getFullYear() + ' FootballDraft. Free football draft simulators.<br>Not affiliated with any club, league or federation.</p>' +
    '<nav aria-label="Footer"><a href="' + base + '">Home</a>' +
    '<a href="' + base + '#games-grid">All Games</a>' +
    '<a href="' + base + 'daily-draft.html">Daily Draft</a></nav></div></footer>';
})();
