/* 오늘의꿀딜 — data/deals.json 을 읽어 핫딜 카드를 렌더링합니다. 빌드 도구 없음. */
(function () {
  'use strict';

  var DATA_URL = 'data/deals.json';
  var state = { rounds: [], filter: 'all', query: '' };

  var $updated = document.getElementById('updated');
  var $filters = document.getElementById('filters');
  var $deals = document.getElementById('deals');
  var $search = document.getElementById('search');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function won(n) {
    var num = Number(n);
    return (isFinite(num) ? num : 0).toLocaleString('ko-KR') + '원';
  }

  function normalize(s) {
    return String(s || '').toLowerCase().replace(/\s+/g, '');
  }

  function formatUpdated(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var parts = new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(d).reduce(function (acc, p) { acc[p.type] = p.value; return acc; }, {});
    return '마지막 업데이트 ' + parts.year + '.' + parts.month + '.' + parts.day + ' ' + parts.hour + ':' + parts.minute;
  }

  function formatRoundDate(round) {
    // round.date: YYYY-MM-DD (KST)
    var d = new Date((round.date || '') + 'T00:00:00+09:00');
    if (isNaN(d.getTime())) return round.label || round.id || '';
    var tz = 'Asia/Seoul';
    var md = new Intl.DateTimeFormat('ko-KR', { timeZone: tz, month: 'long', day: 'numeric' }).format(d);
    var wd = new Intl.DateTimeFormat('ko-KR', { timeZone: tz, weekday: 'short' }).format(d).replace(/[()요일\s]/g, '');
    return wd ? md + ' (' + wd + ')' : md;
  }

  function roundHeading(round) {
    var datePart = formatRoundDate(round);
    var slot = round.slot || (round.label || '').replace(/^.*\s/, '');
    return datePart + (slot ? ' ' + slot : '') + ' 핫딜';
  }

  function cardHtml(it, roundId) {
    var title = it.title || it.short_title || '';
    var shortTitle = it.short_title || title;
    var hasDiscount = Number(it.discount) > 0;
    var hasOrigin = Number(it.origin) > Number(it.price);
    var link = it.link || it.product_url || '#';
    var img = it.image || '';

    var badges = '<span class="rank" aria-label="순번">' + esc(it.idx) + '</span>';
    if (hasDiscount) {
      badges += '<span class="discount">' + esc(it.discount) + '%↓</span>';
    }
    if (it.tag) badges += '<span class="chip">' + esc(it.tag) + '</span>';
    if (it.badge) badges += '<span class="chip chip-rocket">' + esc(it.badge) + '</span>';

    var priceRow = '';
    if (hasOrigin) priceRow += '<span class="origin">' + won(it.origin) + '</span>';
    priceRow += '<span class="price">' + won(it.price) + '</span>';

    var unitLine = '';
    if (it.unit) unitLine += '<span class="unit">' + esc(it.unit) + '</span>';
    if (it.qty) unitLine += '<span class="qty">' + esc(it.qty) + '</span>';

    return (
      '<a class="card" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer sponsored"' +
        ' data-round="' + esc(roundId) + '" data-idx="' + esc(it.idx) + '"' +
        ' aria-label="' + esc(shortTitle + ' ' + won(it.price) + ' 쿠팡에서 바로 보기 (새 창)') + '">' +
        '<div class="thumb"><img src="' + esc(img) + '" alt="' + esc(shortTitle + ' ' + won(it.price)) + '"' +
          ' width="640" height="640" loading="' + (Number(it.idx) <= 2 ? 'eager' : 'lazy') + '" decoding="async"></div>' +
        '<div class="card-body">' +
          '<div class="badge-row">' + badges + '</div>' +
          '<h3 class="card-title">' + esc(title) + '</h3>' +
          '<div class="price-row">' + priceRow + '</div>' +
          '<div class="unit-line">' + unitLine + '</div>' +
          '<span class="cta">쿠팡에서 바로 보기 <span aria-hidden="true">→</span></span>' +
        '</div>' +
      '</a>'
    );
  }

  function itemsForRound(round) {
    var q = normalize(state.query);
    var items = round.items || [];
    if (!q) return items;
    return items.filter(function (it) {
      var hay = normalize([it.title, it.short_title, it.tag, it.badge, it.unit, it.key].join(' '));
      return hay.indexOf(q) !== -1;
    });
  }

  function visibleRounds() {
    if (!state.rounds.length) return [];
    if (state.filter === 'latest') return [state.rounds[0]];
    if (state.filter === 'older') return state.rounds.slice(1);
    return state.rounds;
  }

  function renderDeals() {
    var rounds = visibleRounds();
    var html = '';
    var total = 0;

    rounds.forEach(function (round, i) {
      var items = itemsForRound(round);
      if (!items.length) return;
      total += items.length;
      var isLatest = state.rounds[0] && round.id === state.rounds[0].id;
      html += '<section class="round" data-round="' + esc(round.id) + '">' +
        '<div class="round-head">' +
          '<h2 class="round-title">' + esc(roundHeading(round)) + (isLatest ? ' <span class="pill-new">최신</span>' : '') + '</h2>' +
          '<span class="pill-count">' + items.length + '개</span>' +
          (round.measured_at ? '<p class="round-meta">' + esc(round.measured_at) + '</p>' : '') +
        '</div>' +
        '<div class="cards">' + items.map(function (it) { return cardHtml(it, round.id); }).join('') + '</div>' +
      '</section>';
    });

    if (!total) {
      html = '<p class="state-msg">' +
        (state.query ? '“' + esc(state.query) + '” 검색 결과가 없습니다. 다른 검색어로 찾아보세요.' : '아직 등록된 핫딜이 없습니다.') +
        '</p>';
    }
    $deals.innerHTML = html;
  }

  function renderFilters() {
    var rounds = state.rounds;
    if (!rounds.length) { $filters.innerHTML = ''; return; }
    var latest = rounds[0];
    var btns = [{ id: 'all', label: '전체' }];
    btns.push({ id: 'latest', label: '최신' + (latest.slot ? ' ' + latest.slot : '') });
    if (rounds.length > 1) btns.push({ id: 'older', label: '이전' });

    $filters.innerHTML = btns.map(function (b) {
      return '<button type="button" class="filter-btn" data-filter="' + b.id + '" aria-pressed="' +
        (state.filter === b.id ? 'true' : 'false') + '">' + esc(b.label) + '</button>';
    }).join('');
  }

  function setFilter(id) {
    state.filter = id;
    Array.prototype.forEach.call($filters.querySelectorAll('.filter-btn'), function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-filter') === id ? 'true' : 'false');
    });
    renderDeals();
  }

  function boot(data) {
    state.rounds = Array.isArray(data.rounds) ? data.rounds : [];
    // 최신 회차가 위로 오도록 id 내림차순 정렬 (id 예: 2026-12-22-08)
    state.rounds.sort(function (a, b) { return String(b.id).localeCompare(String(a.id)); });
    if (data.disclosure) {
      document.querySelectorAll('.disclosure-bar .wrap, .footer-disclosure').forEach(function (el) {
        el.textContent = data.disclosure;
      });
    }
    if (data.price_note) {
      var note = document.querySelector('.footer-note');
      if (note) note.textContent = data.price_note;
    }
    var u = formatUpdated(data.updated_at);
    $updated.textContent = u || '오늘의 핫딜';
    renderFilters();
    renderDeals();
  }

  $filters.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.filter-btn') : null;
    if (btn) setFilter(btn.getAttribute('data-filter'));
  });

  var searchTimer = null;
  $search.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      state.query = $search.value.trim();
      renderDeals();
    }, 120);
  });

  fetch(DATA_URL)
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(boot)
    .catch(function (err) {
      $updated.textContent = '';
      $deals.innerHTML = '<p class="state-msg state-error">핫딜 목록을 불러오지 못했습니다.<br>' +
        '잠시 후 새로고침해 주세요. (' + esc(err && err.message ? err.message : 'error') + ')</p>';
    });
})();
