/* =========================================================
   FootballDraft – Blog
   js/blog.js
   1. Client-side post search filter (blog.html)
   2. Newsletter form handling
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. Post search ---------- */
  var input = document.getElementById('blog-search-input');
  var grid = document.getElementById('post-grid');
  var empty = document.getElementById('post-empty');

  if (input && grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.post-card'));

    // Cache searchable text once (title + description + category)
    cards.forEach(function (card) {
      var title = card.querySelector('h3');
      var desc = card.querySelector('p');
      var chip = card.querySelector('.chip');
      card._haystack = [
        title ? title.textContent : '',
        desc ? desc.textContent : '',
        chip ? chip.textContent : ''
      ].join(' ').toLowerCase();
    });

    var applyFilter = function () {
      var q = input.value.trim().toLowerCase();
      var visible = 0;

      cards.forEach(function (card) {
        var match = !q || card._haystack.indexOf(q) !== -1;
        card.classList.toggle('is-hidden', !match);
        if (match) visible++;
      });

      if (empty) empty.hidden = visible !== 0;
    };

    // Debounce so we don't thrash layout on every keystroke
    var t;
    input.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(applyFilter, 120);
    });

    // Support the native search "clear" (x) button
    input.addEventListener('search', applyFilter);

    // If the page is loaded with ?q=... (e.g. shared search link), prefill
    try {
      var params = new URLSearchParams(window.location.search);
      var initial = params.get('q');
      if (initial) {
        input.value = initial;
        applyFilter();
      }
    } catch (e) { /* URLSearchParams unsupported – ignore */ }
  }

  /* ---------- 2. Newsletter form ---------- */
  var form = document.getElementById('nl-form');
  if (form) {
    var button = form.querySelector('button[type="submit"]');
    var email = form.querySelector('input[type="email"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!email || !email.value.trim() || !email.checkValidity()) {
        if (email) {
          email.setAttribute('aria-invalid', 'true');
          email.focus();
        }
        return;
      }
      email.removeAttribute('aria-invalid');

      // No backend yet – show a friendly confirmation and reset.
      // Replace this block with your real signup request (fetch POST).
      var original = button ? button.textContent : '';
      if (button) {
        button.disabled = true;
        button.textContent = 'Subscribed ✓';
      }

      try {
        localStorage.setItem('fd_newsletter', email.value.trim());
      } catch (e) { /* storage blocked – fine */ }

      form.reset();

      setTimeout(function () {
        if (button) {
          button.disabled = false;
          button.textContent = original;
        }
      }, 2500);
    });

    // Clear the error state as soon as the user types
    if (email) {
      email.addEventListener('input', function () {
        email.removeAttribute('aria-invalid');
      });
    }
  }
})();
