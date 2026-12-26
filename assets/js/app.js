/* ==========================================================================
   ONEOFF
   Every piece is one of one.
   Renders the quiet page from data/archive.json — no dates, no counters.
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var DATA_URL = 'data/archive.json';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function getByPath(obj, path) {
    return path.split('.').reduce(function (acc, key) { return acc == null ? acc : acc[key]; }, obj);
  }

  /* ── COPY ────────────────────────────────────────────────────────────── */
  function renderCopy(data) {
    $$('[data-brand]').forEach(function (el) {
      var val = data.brand && data.brand[el.getAttribute('data-brand')];
      if (val != null) el.textContent = '\u201C' + val + '\u201D';
    });

    $$('[data-sec]').forEach(function (el) {
      var val = getByPath(data, el.getAttribute('data-sec'));
      if (val != null) el.textContent = val;
    });

    $$('[data-footer]').forEach(function (el) {
      var val = data.footer && data.footer[el.getAttribute('data-footer')];
      if (val != null) el.textContent = val;
    });
  }

  /* ── TIER SYSTEM LEDGER ──────────────────────────────────────────────── */
  function renderTiers(data) {
    var ts = data.tierSystem;
    var head = $('#tierHead');
    var list = $('#tierList');
    if (!ts || !ts.items || !list) return;

    if (head) {
      head.innerHTML = (ts.columns || []).map(function (c) {
        return '<span>' + esc(c) + '</span>';
      }).join('');
    }

    list.innerHTML = ts.items.map(function (t) {
      var amber = t.tone === 'amber';
      return (
        '<article class="tier' + (amber ? ' tier--amber' : '') + '" role="listitem">' +
          '<p class="tier__id">' + esc(t.tier) + '</p>' +
          '<h3 class="tier__name">' + esc(t.name) + '</h3>' +
          '<p class="tier__scope">' + esc(t.scope) + '</p>' +
          '<p class="tier__desc">' + esc(t.desc) + '</p>' +
          '<span class="tier__status"><span class="badge badge--' + (amber ? 'amber' : 'quiet') + '">' + esc(t.status) + '</span></span>' +
        '</article>'
      );
    }).join('');
  }

  /* ── REVEAL ──────────────────────────────────────────────────────────── */
  function setupReveal() {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ── NAV ─────────────────────────────────────────────────────────────── */
  function setupNav() {
    var nav = $('#nav');
    if (!nav) return;

    var onScroll = function () {
      nav.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (!('IntersectionObserver' in window)) return;
    var links = {};
    $$('.nav__link').forEach(function (a) { links[a.getAttribute('data-nav')] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        Object.keys(links).forEach(function (key) {
          links[key].classList.toggle('is-active', key === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    ['tiers', 'archive'].forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  /* ── INIT ────────────────────────────────────────────────────────────── */
  function init(data) {
    renderCopy(data);
    renderTiers(data);
    setupReveal();
    setupNav();
  }

  fetch(DATA_URL, { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('archive.json ' + r.status);
      return r.json();
    })
    .then(init)
    .catch(function (err) {
      var list = document.getElementById('tierList');
      if (list) list.innerHTML = '<p class="noscript">ARCHIVE DATA UNAVAILABLE — data/archive.json</p>';
      if (window.console && console.error) console.error(err);
    });
})();
