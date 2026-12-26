/* ==========================================================================
   ONEOFF — Archive
   Data-driven archive interface. Content lives in data/archive.json.
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var DATA_URL = 'data/archive.json';
  var ARROW_SVG =
    '<svg viewBox="0 0 16 10" fill="none" aria-hidden="true"><path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" stroke-width="1"/></svg>';

  var GAUGE_SVG =
    '<svg viewBox="0 0 240 156" fill="none" role="presentation" aria-hidden="true">' +
    '<path d="M28 128 A92 92 0 0 1 212 128" stroke="rgba(255,255,255,.14)" stroke-width="1"/>' +
    '<path d="M28 128 A92 92 0 0 1 159.2 44.8" stroke="rgba(212,160,86,.85)" stroke-width="1.2"/>' +
    '<line x1="28" y1="128" x2="37" y2="128" stroke="rgba(232,234,238,.55)" stroke-width="1"/>' +
    '<line x1="31.1" y1="104.2" x2="36" y2="105.5" stroke="rgba(138,144,156,.35)" stroke-width="1"/>' +
    '<line x1="40.3" y1="82" x2="44.7" y2="84.5" stroke="rgba(138,144,156,.35)" stroke-width="1"/>' +
    '<line x1="54.9" y1="62.9" x2="61.3" y2="69.3" stroke="rgba(232,234,238,.55)" stroke-width="1"/>' +
    '<line x1="74" y1="48.3" x2="76.5" y2="52.7" stroke="rgba(138,144,156,.35)" stroke-width="1"/>' +
    '<line x1="96.2" y1="39.1" x2="97.5" y2="44" stroke="rgba(138,144,156,.35)" stroke-width="1"/>' +
    '<line x1="120" y1="36" x2="120" y2="45" stroke="rgba(232,234,238,.55)" stroke-width="1"/>' +
    '<line x1="143.8" y1="39.1" x2="142.5" y2="44" stroke="rgba(138,144,156,.35)" stroke-width="1"/>' +
    '<line x1="166" y1="48.3" x2="163.5" y2="52.7" stroke="rgba(138,144,156,.35)" stroke-width="1"/>' +
    '<line x1="185.1" y1="62.9" x2="178.7" y2="69.3" stroke="rgba(232,234,238,.55)" stroke-width="1"/>' +
    '<line x1="199.7" y1="82" x2="195.3" y2="84.5" stroke="rgba(138,144,156,.35)" stroke-width="1"/>' +
    '<line x1="208.9" y1="104.2" x2="204" y2="105.5" stroke="rgba(138,144,156,.35)" stroke-width="1"/>' +
    '<line x1="212" y1="128" x2="203" y2="128" stroke="rgba(232,234,238,.55)" stroke-width="1"/>' +
    '<line x1="120" y1="128" x2="151.5" y2="61" stroke="#D4A056" stroke-width="1.3" stroke-linecap="round"/>' +
    '<circle cx="120" cy="128" r="3.4" fill="#D4A056"/>' +
    '<text x="28" y="148" font-size="7" text-anchor="middle">0</text>' +
    '<text x="212" y="148" font-size="7" text-anchor="middle">12</text>' +
    '<text x="120" y="150" font-size="6.4" text-anchor="middle" letter-spacing="2.4">POWER RESERVE</text>' +
    '</svg>';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pad(num, len) {
    var s = String(num);
    while (s.length < len) s = '0' + s;
    return s;
  }

  function getByPath(obj, path) {
    return path.split('.').reduce(function (acc, key) { return acc == null ? acc : acc[key]; }, obj);
  }

  function slugOf(id) { return String(id).toLowerCase().replace(/[^a-z0-9]/g, ''); }

  /* ── DAY COUNTER (KST) ───────────────────────────────────────────────── */
  function kstDayNumber(opened) {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    var y = 0, m = 0, d = 0;
    parts.forEach(function (p) {
      if (p.type === 'year') y = parseInt(p.value, 10);
      if (p.type === 'month') m = parseInt(p.value, 10);
      if (p.type === 'day') d = parseInt(p.value, 10);
    });
    var today = Date.UTC(y, m - 1, d);
    var bits = String(opened).split('-').map(Number);
    var start = Date.UTC(bits[0], bits[1] - 1, bits[2]);
    return Math.max(1, Math.floor((today - start) / 86400000) + 1);
  }

  function applyDay(brand) {
    var label = 'DAY ' + pad(kstDayNumber(brand.established), 3);
    $$('[data-day]').forEach(function (el) { el.textContent = label; });
    return label;
  }

  /* ── PICTURE HELPER ──────────────────────────────────────────────────── */
  function pictureHTML(im, sizes, opts) {
    opts = opts || {};
    var cls = opts.className ? ' class="' + esc(opts.className) + '"' : '';
    var loading = opts.priority ? ' fetchpriority="high"' : ' loading="lazy"';
    return (
      '<picture>' +
      '<source type="image/webp" srcset="' + esc(im.small) + ' 800w, ' + esc(im.src) + ' ' + im.width + 'w" sizes="' + esc(sizes) + '">' +
      '<img src="' + esc(im.fallback) + '" alt="' + esc(im.alt) + '" width="' + im.width + '" height="' + im.height + '"' + loading + ' decoding="async"' + cls + '>' +
      '</picture>'
    );
  }

  /* ── STATIC TEXT RENDER ──────────────────────────────────────────────── */
  function renderText(data) {
    $$('[data-hero]').forEach(function (el) {
      var key = el.getAttribute('data-hero');
      if (key === 'tagline') el.textContent = '\u201C' + data.brand.tagline + '\u201D';
      else if (data.hero[key] != null) el.textContent = data.hero[key];
    });

    $$('[data-sec]').forEach(function (el) {
      var val = getByPath(data, el.getAttribute('data-sec'));
      if (val != null) el.textContent = val;
    });

    $$('[data-footer]').forEach(function (el) {
      var val = data.footer && data.footer[el.getAttribute('data-footer')];
      if (val != null) el.textContent = val;
    });

    // Provenance
    var thesis = data.provenance.thesis;
    var line = thesis.line;
    var hl = thesis.highlight;
    var marked = esc(line);
    if (hl && line.indexOf(hl) !== -1) {
      var idx = line.indexOf(hl);
      marked = esc(line.slice(0, idx)) + '<em>' + esc(hl) + '</em>' + esc(line.slice(idx + hl.length));
    }
    $('#provThesis').innerHTML = '<span class="prov__lead">' + esc(thesis.lead) + '</span><br>' + marked;
    $('#provBody').textContent = data.provenance.body;

    // Metrics
    var metricsHTML = data.provenance.metrics.map(function (m, i) {
      var value = '';
      if (m.type === 'designed') {
        value = '<b>' + pad(m.current, 2) + '</b> / ' + pad(m.total, 2);
      } else if (m.type === 'day') {
        value = 'DAY 001';
      } else {
        value = esc(m.value);
      }
      return (
        '<div class="metric reveal" role="listitem" style="--d:' + (i + 1) + '">' +
        '<span class="metric__value"' + (m.type === 'day' ? ' data-day' : '') + '>' + value + '</span>' +
        '<span class="metric__label">' + esc(m.label) + '</span>' +
        '</div>'
      );
    }).join('');
    $('#metrics').innerHTML = metricsHTML;

    // Chronicle
    $('#logList').innerHTML = data.chronicle.entries.map(function (e, i) {
      return (
        '<li class="log__item reveal" style="--d:' + i + '">' +
        '<div class="log__meta">' +
        '<span class="log__day">' + esc(e.day) + '</span>' +
        '<span class="log__sep" aria-hidden="true">\u00B7</span>' +
        '<span class="log__date">' + esc(e.date) + '</span>' +
        '</div>' +
        '<h3 class="log__title">' + esc(e.title) + '</h3>' +
        '<p class="log__body">' + esc(e.body) + '</p>' +
        '</li>'
      );
    }).join('');
    $('#nextLabel').textContent = data.chronicle.nextLabel || 'NEXT';
    $('#nextList').innerHTML = (data.chronicle.next || []).map(function (item) {
      return '<li>' + esc(item) + '</li>';
    }).join('');

    // Origin
    $('#originQuote').textContent = data.origin.quote;
    $('#motifList').innerHTML = (data.origin.motifs || []).map(function (m, i) {
      return (
        '<li class="reveal" style="--d:' + i + '">' +
        '<span class="motif__idx">' + esc(m.index) + '</span>' +
        '<h3 class="motif__title">' + esc(m.title) + '</h3>' +
        '<p class="motif__ko">' + esc(m.ko) + '</p>' +
        '<p class="motif__text">' + esc(m.text) + '</p>' +
        '</li>'
      );
    }).join('');
  }

  /* ── TIER SYSTEM RENDER ─────────────────────────────────────────────── */
  function renderTiers(data) {
    var ts = data.tierSystem;
    var grid = $('#tierGrid');
    var head = $('#tierHead');
    if (!grid || !ts || !ts.items) return;
    if (head) {
      head.innerHTML = (ts.columns || []).map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
    }
    grid.innerHTML = ts.items.map(function (t, i) {
      return (
        '<article class="tier reveal' + (t.active ? ' tier--active' : '') + '" role="listitem" style="--d:' + i + '">' +
        '<p class="tier__roman">TIER ' + esc(t.roman) + '</p>' +
        '<h3 class="tier__name">' + esc(t.name) + '</h3>' +
        '<p class="tier__ko">' + esc(t.ko) + '</p>' +
        '<p class="tier__desc">' + esc(t.desc) + '</p>' +
        '<span class="tier__status"><span class="badge' + (t.active ? ' badge--amber' : ' badge--quiet') + '">' + esc(t.status) + '</span></span>' +
        '</article>'
      );
    }).join('');
  }

  /* ── COLLECTION RENDER ───────────────────────────────────────────────── */
  function renderPieces(data) {
    var pieces = data.pieces || [];
    var feature = pieces.filter(function (p) { return p.kind === 'feature'; })[0];
    var study = pieces.filter(function (p) { return p.kind === 'study'; })[0];
    var sealed = pieces.filter(function (p) { return p.kind === 'sealed'; });

    if (feature) {
      var f = feature.images.front;
      $('#featureSlot').innerHTML =
        '<article class="piece piece--feature reveal" id="piece-no01" data-piece="' + esc(feature.id) + '">' +
        '<div class="piece__media">' +
        pictureHTML(f, '(max-width: 960px) 100vw, 660px') +
        '<span class="piece__tag">' + esc(feature.status) + '</span>' +
        '</div>' +
        '<div class="piece__body">' +
        '<div>' +
        '<p class="piece__kicker">' + esc(feature.id) + ' \u00B7 FEATURED \u2014 ARCHIVE 01 / 10</p>' +
        '<h3 class="piece__title">' + esc(feature.id) + ' \u2014 ' + esc(feature.title) + '</h3>' +
        '<p class="piece__sub">' + esc(feature.subtitle) + '</p>' +
        '<ul class="piece__specs">' + (feature.summarySpecs || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div class="piece__foot">' +
        '<span class="badge">' + esc(feature.statusNote) + '</span>' +
        '<span class="piece__open">OPEN ARCHIVE FILE ' + ARROW_SVG + '</span>' +
        '</div>' +
        '</div>' +
        '<button type="button" class="piece__hit" data-piece="' + esc(feature.id) + '" aria-haspopup="dialog" aria-label="' + esc(feature.id) + ' ' + esc(feature.title) + ' archive file \uC5F4\uAE30"></button>' +
        '</article>';
    }

    if (study) {
      $('#studySlot').innerHTML =
        '<article class="piece piece--study reveal" style="--d:1" data-piece="' + esc(study.id) + '">' +
        '<div class="piece__body">' +
        '<div>' +
        '<p class="piece__kicker">' + esc(study.id) + ' \u00B7 ' + esc(study.status) + '</p>' +
        '<h3 class="piece__title">' + esc(study.id) + ' \u2014 ' + esc(study.title) + '</h3>' +
        '<p class="piece__sub">' + esc(study.subtitle) + '</p>' +
        '</div>' +
        '<div class="piece__foot">' +
        '<span class="badge">' + esc(study.status) + '</span>' +
        '<span class="piece__open">OPEN STUDY NOTE ' + ARROW_SVG + '</span>' +
        '</div>' +
        '</div>' +
        '<div class="study-gauge" aria-hidden="true">' + GAUGE_SVG + '</div>' +
        '<button type="button" class="piece__hit" data-piece="' + esc(study.id) + '" aria-haspopup="dialog" aria-label="' + esc(study.id) + ' ' + esc(study.title) + ' study note \uC5F4\uAE30"></button>' +
        '</article>';
    }

    $('#sealedGrid').innerHTML = sealed.map(function (p, i) {
      var num = String(p.id).replace(/[^0-9]/g, '');
      return (
        '<div class="plate reveal" role="listitem" style="--d:' + (i % 4) + '">' +
        '<span class="plate__no">' + esc(p.id) + '</span>' +
        '<span class="plate__status">' + esc(p.status) + ' \u00B7 ' + esc(p.note) + '</span>' +
        '<span class="plate__ghost" aria-hidden="true">' + esc(num) + '</span>' +
        '</div>'
      );
    }).join('');
  }

  /* ── MODAL ───────────────────────────────────────────────────────────── */
  var modal = $('#pieceModal');
  var modalScroll = $('#modalContent');
  var modalKicker = $('#modalKicker');
  var isOpen = false;
  var lastFocus = null;
  var currentPiece = null;
  var viewSetter = null;
  var piecesById = {};
  var FEATURE_SPECS_META = 'v0.1';
  var STUDY_SPECS_META = 'STUDY';

  function buildFileHTML(p) {
    var out = [];

    if (p.kind === 'feature') {
      var f = p.images.front;
      out.push(
        '<section class="viewer" data-viewer aria-label="' + esc(p.id) + ' front and caseback viewer">' +
        '<div class="viewer__frame">' +
        '<picture>' +
        '<source id="viewerSource" type="image/webp" srcset="' + esc(f.small) + ' 800w, ' + esc(f.src) + ' ' + f.width + 'w" sizes="(max-width: 940px) 94vw, 850px">' +
        '<img id="viewerImg" class="viewer__img" src="' + esc(f.fallback) + '" alt="' + esc(f.alt) + '" width="' + f.width + '" height="' + f.height + '" data-view="front" decoding="async">' +
        '</picture>' +
        '<span class="viewer__idx" id="viewerIdx">01 / 02</span>' +
        '</div>' +
        '<div class="viewer__controls">' +
        '<div class="viewer__toggle" role="group" aria-label="Select view">' +
        '<button type="button" class="vt is-active" data-view="front" aria-pressed="true">FRONT</button>' +
        '<button type="button" class="vt" data-view="back" aria-pressed="false">CASEBACK</button>' +
        '</div>' +
        '<span class="viewer__count">FIG. ' + esc(p.id) + ' \u2014 CONCEPT v0.1</span>' +
        '</div>' +
        '<p class="viewer__caption" id="viewerCaption">' + esc(f.caption) + '</p>' +
        '</section>'
      );
    } else if (p.kind === 'study') {
      out.push('<div class="study-gauge study-gauge--modal" aria-hidden="true">' + GAUGE_SVG + '</div>');
    }

    out.push(
      '<header class="file-head">' +
      '<div class="file-status">' +
      '<span class="badge">' + esc(p.status) + '</span>' +
      (p.statusNote ? '<span class="badge badge--quiet">' + esc(p.statusNote) + '</span>' : '') +
      '</div>' +
      '<h2 id="modalTitle" class="file-title">' + esc(p.id) + ' \u2014 ' + esc(p.title) + '</h2>' +
      '<p class="file-sub">' + esc(p.subtitle) + '</p>' +
      '</header>'
    );

    if (p.kind === 'study' && p.note) {
      out.push('<section class="file-block"><p class="file-note">' + esc(p.note) + '</p></section>');
    }

    out.push(
      '<section class="file-block">' +
      '<h3 class="file-label"><span>REFERENCE SPECS</span><span>' + (p.kind === 'study' ? STUDY_SPECS_META : FEATURE_SPECS_META) + '</span></h3>' +
      '<dl class="specs">' +
      (p.specs || []).map(function (s) {
        return (
          '<div class="spec' + (s.wide ? ' spec--wide' : '') + '">' +
          '<dt>' + esc(s.label) + '</dt>' +
          '<dd>' + esc(s.value) + (s.note ? '<small>' + esc(s.note) + '</small>' : '') + '</dd>' +
          '</div>'
        );
      }).join('') +
      '</dl>' +
      '</section>'
    );

    if (p.archiveNote) {
      out.push(
        '<section class="file-block">' +
        '<div class="note">' +
        '<p class="note__label">' + esc(p.archiveNote.label) + '</p>' +
        '<p class="note__text">' + esc(p.archiveNote.text) + '</p>' +
        '</div>' +
        '</section>'
      );
    }

    if (p.benchmarks) {
      var b = p.benchmarks;
      out.push(
        '<section class="file-block">' +
        '<h3 class="file-label"><span>' + esc(b.label) + '</span><span>' + esc(b.meta) + '</span></h3>' +
        '<div class="bench" role="table" aria-label="' + esc(b.label) + '">' +
        '<div class="bench__head" role="row">' +
        '<span role="columnheader">TIER</span><span role="columnheader">PATH</span><span class="bench__cost" role="columnheader">ESTIMATE</span>' +
        '</div>' +
        (b.rows || []).map(function (r) {
          return (
            '<div class="bench__row' + (r.current ? ' is-current' : '') + '" role="row">' +
            '<span class="bench__level" role="cell">' + esc(r.level) + '</span>' +
            '<span class="bench__name" role="cell">' + esc(r.name) + '</span>' +
            '<span class="bench__cost" role="cell">' + esc(r.cost) + '</span>' +
            '</div>'
          );
        }).join('') +
        '</div>' +
        '<p class="bench__foot">' + esc(b.disclaimer) + '</p>' +
        '</section>'
      );
    }

    out.push(
      '<footer class="file-end">' +
      '<span>EVERY PIECE IS ONE OF ONE.</span>' +
      '<span>ARCHIVE FILE ' + esc(p.id) + '</span>' +
      '</footer>'
    );

    return out.join('');
  }

  function bindViewer(p) {
    var source = $('#viewerSource', modalScroll);
    var img = $('#viewerImg', modalScroll);
    var caption = $('#viewerCaption', modalScroll);
    var idx = $('#viewerIdx', modalScroll);
    var buttons = $$('.vt', modalScroll);
    var view = 'front';

    function show(next) {
      if (next !== 'front' && next !== 'back') return;
      if (next === view) return;
      var im = p.images[next];
      view = next;

      img.classList.add('is-fading');

      var pre = new Image();
      var swapped = false;
      var swap = function () {
        if (swapped) return;
        swapped = true;
        source.srcset = im.small + ' 800w, ' + im.src + ' ' + im.width + 'w';
        img.setAttribute('src', im.fallback);
        img.setAttribute('alt', im.alt);
        img.setAttribute('width', im.width);
        img.setAttribute('height', im.height);
        img.setAttribute('data-view', next);
        caption.textContent = im.caption;
        idx.textContent = next === 'front' ? '01 / 02' : '02 / 02';
        buttons.forEach(function (b) {
          var on = b.getAttribute('data-view') === next;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var reveal = function () {
          requestAnimationFrame(function () { img.classList.remove('is-fading'); });
        };
        if (pre.decode) pre.decode().then(reveal).catch(reveal);
        else setTimeout(reveal, 60);
      };

      pre.src = im.src;
      if (pre.complete && pre.naturalWidth) swap();
      else {
        pre.onload = swap;
        pre.onerror = swap;
        setTimeout(swap, 600);
      }
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-view')); });
    });

    viewSetter = function (next) { show(next); return view; };
  }

  function openModal(id, trigger) {
    var p = piecesById[id];
    if (!p) return;
    currentPiece = p;
    viewSetter = null;

    modalKicker.textContent = 'ARCHIVE FILE \u2014 ' + p.id;
    modalScroll.innerHTML = buildFileHTML(p);
    modalScroll.scrollTop = 0;

    if (p.kind === 'feature') bindViewer(p);

    lastFocus = trigger || document.activeElement;
    isOpen = true;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('is-locked');

    try {
      history.replaceState(null, '', '#file-' + slugOf(p.id));
    } catch (err) { /* no-op */ }

    requestAnimationFrame(function () {
      var closeBtn = $('.modal__close', modal);
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('is-locked');
    currentPiece = null;
    viewSetter = null;

    try {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch (err) { /* no-op */ }

    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
    }
    lastFocus = null;
  }

  function trapFocus(e) {
    var focusables = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal)
      .filter(function (el) { return el.getClientRects().length > 0 && !el.disabled; });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function bindModalEvents() {
    modal.addEventListener('click', function (e) {
      var target = e.target;
      if (target && target.closest && target.closest('[data-close]')) closeModal();
    });

    document.addEventListener('click', function (e) {
      var hit = e.target && e.target.closest ? e.target.closest('.piece__hit') : null;
      if (hit) openModal(hit.getAttribute('data-piece'), hit);
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        trapFocus(e);
        return;
      }
      if (currentPiece && currentPiece.kind === 'feature' && viewSetter) {
        if (e.key === 'ArrowRight') { e.preventDefault(); viewSetter('back'); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); viewSetter('front'); }
      }
    });
  }

  /* ── REVEAL + NAV ────────────────────────────────────────────────────── */
  function setupReveal() {
    var els = $$('.reveal:not(.is-in)');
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

  function setupNav() {
    var nav = $('#nav');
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
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    ['provenance', 'tiers', 'collection', 'chronicle', 'origin'].forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  /* ── INIT ────────────────────────────────────────────────────────────── */
  function init(data) {
    applyDay(data.brand);
    renderText(data);
    renderTiers(data);
    renderPieces(data);
    bindModalEvents();
    setupReveal();
    setupNav();

    (data.pieces || []).forEach(function (p) { piecesById[p.id] = p; });

    // deep link — #file-no01
    var m = /^#file-(no\d+)$/i.exec(window.location.hash || '');
    if (m) {
      var id = 'NO.' + m[1].slice(-2);
      if (piecesById[id]) openModal(id, null);
    }
  }

  fetch(DATA_URL, { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('archive.json ' + r.status);
      return r.json();
    })
    .then(init)
    .catch(function (err) {
      // keep the page honest if the data file cannot be read
      var slots = ['featureSlot', 'studySlot'];
      slots.forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.innerHTML = '<p class="noscript">ARCHIVE DATA UNAVAILABLE — data/archive.json</p>';
      });
      if (window.console && console.error) console.error(err);
    });
})();
