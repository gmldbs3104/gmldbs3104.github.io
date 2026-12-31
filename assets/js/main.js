/* ==============================================================
   main.js
   1) 모바일 햄버거 메뉴
   2) 검색 패널 토글 + 제목/요약/태그 클라이언트 필터
   3) 토픽(태그) 알약 버튼 필터 + "More…" 펼치기
   4) 페이지 번호 (목록에 data-per-page 가 있을 때만)
   검색어와 선택된 태그는 AND 조건으로 함께 적용되고,
   그 결과를 data-per-page 개씩 잘라 1, 2, 3 … 페이지로 나눕니다.
   ============================================================== */
(function () {
  'use strict';

  /* ---------- 1. 모바일 네비게이션 ---------- */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var nav = document.querySelector('[data-nav]');

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });

    // 메뉴 안 링크를 누르면 닫기
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 인쇄할 때 접힌 토글 모두 펼치기 ---------- */
  var openedForPrint = [];
  window.addEventListener('beforeprint', function () {
    openedForPrint = Array.prototype.filter.call(
      document.querySelectorAll('details:not([open])'),
      function (d) { d.open = true; return true; }
    );
  });
  window.addEventListener('afterprint', function () {
    openedForPrint.forEach(function (d) { d.open = false; });
    openedForPrint = [];
  });

  /* ---------- 2. 검색 패널 토글 ---------- */
  var searchToggle = document.querySelector('[data-search-toggle]');
  var searchPanel = document.querySelector('[data-search-panel]');
  var searchInput = document.querySelector('[data-search-input]');

  if (searchToggle && searchPanel) {
    searchToggle.addEventListener('click', function () {
      var open = searchPanel.classList.toggle('is-open');
      searchToggle.setAttribute('aria-expanded', String(open));
      if (open && searchInput) searchInput.focus();
      if (!open && searchInput) {
        searchInput.value = '';
        resetAndApply();
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !searchPanel) return;
    if (searchPanel.classList.contains('is-open')) {
      searchPanel.classList.remove('is-open');
      if (searchToggle) {
        searchToggle.setAttribute('aria-expanded', 'false');
        searchToggle.focus();
      }
      if (searchInput) searchInput.value = '';
      resetAndApply();
    }
  });

  /* ---------- 3. 포스트 필터링 ---------- */
  var listEl = document.querySelector('[data-post-list]');
  var cards = Array.prototype.slice.call(
    document.querySelectorAll('[data-post-card]')
  );
  var pills = Array.prototype.slice.call(
    document.querySelectorAll('[data-filter]')
  );
  var emptyState = document.querySelector('[data-empty-state]');
  var countEl = document.querySelector('[data-result-count]');
  var moreBtn = document.querySelector('[data-more-topics]');
  var pagerEl = document.querySelector('[data-pagination]');
  var perPage = listEl ? parseInt(listEl.getAttribute('data-per-page'), 10) || 0 : 0;

  var activeTag = 'all';
  var currentPage = readPageFromUrl();

  function readPageFromUrl() {
    var match = /[?&]page=(\d+)/.exec(window.location.search);
    return match ? Math.max(1, parseInt(match[1], 10)) : 1;
  }

  // 선택한 탭(#news)과 페이지(?page=2)를 주소에 남겨 공유·뒤로 가기에 쓰이게 합니다.
  function updateUrl() {
    if (!window.history || !history.replaceState) return;
    var search = window.location.search
      .replace(/^\?/, '')
      .split('&')
      .filter(function (part) { return part && part.indexOf('page=') !== 0; });
    if (perPage && currentPage > 1) search.push('page=' + currentPage);
    var url = window.location.pathname +
      (search.length ? '?' + search.join('&') : '') +
      (activeTag === 'all' ? '' : '#' + activeTag);
    history.replaceState(null, '', url);
  }

  function normalize(value) {
    return (value || '').toString().toLowerCase().trim();
  }

  function matchesTag(card) {
    if (activeTag === 'all') return true;
    var tags = normalize(card.getAttribute('data-tags')).split(/\s+/);
    return tags.indexOf(activeTag) !== -1;
  }

  function matchesQuery(card, query) {
    if (!query) return true;
    // 제목 + 요약 + 태그를 한 문자열로 합쳐 검색 (data-search 속성)
    return normalize(card.getAttribute('data-search')).indexOf(query) !== -1;
  }

  function applyFilters() {
    if (!cards.length) return;

    var query = normalize(searchInput ? searchInput.value : '');
    var matched = cards.filter(function (card) {
      return matchesTag(card) && matchesQuery(card, query);
    });
    var visible = matched.length;

    var totalPages = perPage ? Math.max(1, Math.ceil(visible / perPage)) : 1;
    if (currentPage > totalPages) currentPage = totalPages;
    var start = perPage ? (currentPage - 1) * perPage : 0;
    var end = perPage ? start + perPage : visible;

    cards.forEach(function (card) {
      card.classList.add('is-hidden');
    });
    matched.slice(start, end).forEach(function (card) {
      card.classList.remove('is-hidden');
    });

    renderPager(totalPages);

    if (emptyState) emptyState.classList.toggle('is-visible', visible === 0);
    if (listEl) listEl.setAttribute('aria-busy', 'false');

    if (countEl) {
      if (activeTag === 'all' && !query) {
        countEl.textContent = '전체 글 ' + cards.length + '개';
      } else {
        countEl.textContent = visible + '개의 글을 찾았습니다';
      }
    }
  }

  // 필터나 검색어가 바뀌면 1페이지부터 다시 보여 줍니다.
  function resetAndApply() {
    currentPage = 1;
    updateUrl();
    applyFilters();
  }

  /* ---------- 4. 페이지 번호 ---------- */
  // 페이지가 많으면 1 … 4 5 6 … 12 처럼 앞뒤를 줄입니다.
  function pageItems(total) {
    if (total <= 7) {
      var all = [];
      for (var i = 1; i <= total; i += 1) all.push(i);
      return all;
    }
    var items = [1];
    var from = Math.max(2, currentPage - 1);
    var to = Math.min(total - 1, currentPage + 1);
    if (currentPage <= 3) { from = 2; to = 4; }
    if (currentPage >= total - 2) { from = total - 3; to = total - 1; }
    if (from > 2) items.push('…');
    for (var p = from; p <= to; p += 1) items.push(p);
    if (to < total - 1) items.push('…');
    items.push(total);
    return items;
  }

  function pagerButton(label, page, opts) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'page-btn' + (opts.extraClass ? ' ' + opts.extraClass : '');
    btn.textContent = label;
    btn.setAttribute('data-page', String(page));
    if (opts.ariaLabel) btn.setAttribute('aria-label', opts.ariaLabel);
    if (opts.current) btn.setAttribute('aria-current', 'page');
    if (opts.disabled) btn.disabled = true;
    return btn;
  }

  function renderPager(totalPages) {
    if (!pagerEl) return;
    pagerEl.innerHTML = '';
    pagerEl.hidden = totalPages <= 1;
    if (totalPages <= 1) return;

    pagerEl.appendChild(pagerButton('‹', currentPage - 1, {
      extraClass: 'page-btn--step',
      ariaLabel: '이전 페이지',
      disabled: currentPage === 1
    }));

    pageItems(totalPages).forEach(function (item) {
      if (item === '…') {
        var gap = document.createElement('span');
        gap.className = 'page-gap';
        gap.setAttribute('aria-hidden', 'true');
        gap.textContent = '…';
        pagerEl.appendChild(gap);
        return;
      }
      pagerEl.appendChild(pagerButton(String(item), item, {
        ariaLabel: item + '페이지',
        current: item === currentPage
      }));
    });

    pagerEl.appendChild(pagerButton('›', currentPage + 1, {
      extraClass: 'page-btn--step',
      ariaLabel: '다음 페이지',
      disabled: currentPage === totalPages
    }));
  }

  if (pagerEl) {
    pagerEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      var page = parseInt(btn.getAttribute('data-page'), 10);
      if (!page || page === currentPage) return;
      currentPage = page;
      updateUrl();
      applyFilters();
      // 새 페이지의 첫 글이 보이도록 목록 맨 위로
      var top = countEl || listEl;
      if (top) top.scrollIntoView({ block: 'start' });
      var focusTarget = pagerEl.querySelector('[aria-current="page"]');
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    });
  }

  if (searchInput) {
    // 입력 중 과도한 렌더를 막기 위한 디바운스
    var timer = null;
    searchInput.addEventListener('input', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(resetAndApply, 120);
    });
    // 검색 폼에서 Enter를 눌러도 페이지가 새로고침되지 않도록
    var form = searchInput.closest('form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        resetAndApply();
      });
    }
  }

  // keepPage: 처음 열 때(/blog/?page=2#news) 주소의 페이지를 그대로 쓰기 위한 옵션
  function selectPill(pill, keepPage) {
    activeTag = normalize(pill.getAttribute('data-filter'));
    pills.forEach(function (p) {
      p.setAttribute('aria-pressed', String(p === pill));
    });
    if (!keepPage) currentPage = 1;
    // 선택한 탭을 주소에 남겨 링크로 공유할 수 있게 (예: /blog/#news)
    updateUrl();
    applyFilters();
  }

  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      selectPill(pill, false);
    });
  });

  if (moreBtn) {
    moreBtn.addEventListener('click', function () {
      var hidden = document.querySelectorAll('.pill.is-hidden');
      Array.prototype.forEach.call(hidden, function (el) {
        el.classList.remove('is-hidden');
      });
      moreBtn.remove();
    });
  }

  /* ---------- 5. URL 해시로 진입 시 태그 선택 (예: /#react) ---------- */
  function applyHash(initial) {
    var hash = normalize(window.location.hash.replace('#', ''));
    if (!hash) return;
    var target = pills.filter(function (p) {
      return normalize(p.getAttribute('data-filter')) === hash;
    })[0];
    if (target) {
      target.classList.remove('is-hidden');
      selectPill(target, initial === true);
      target.scrollIntoView({ block: 'center' });
    }
  }

  applyHash(true);
  window.addEventListener('hashchange', function () { applyHash(false); });

  applyFilters();
})();
