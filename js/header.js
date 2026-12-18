/* Injects the shared header into #site-header */
(function () {
  var base = 'https://footballdraft.github.io/';
  var el = document.getElementById('site-header');
  if (!el) return;
  el.innerHTML =
    '<header class="site-header"><div class="in">' +
    '<a class="logo" href="' + base + '">Football<span>Draft</span></a>' +
    '<nav aria-label="Main"><a href="' + base + '#games-grid">Games</a>' +
    '<a href="' + base + 'daily-draft.html">Daily</a>' +
    '<a href="' + base + '#faq">FAQ</a></nav></div></header>';
})();
