/* =====================================================================
   수학사 야사 일력 — 상세 웹페이지 (바닐라 JS, 빌드 도구 없음)
   라우팅: #001 ~ #365, #leap  /  ?id=001, ?id=leap 도 같은 화면으로
   ===================================================================== */
(function () {
  'use strict';

  var DATA = window.YASA_DATA;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  if (!DATA || !DATA.stories || !DATA.stories.length) {
    document.getElementById('main').innerHTML = '<p style="padding:2rem 1rem;text-align:center">이야기 데이터를 불러오지 못했습니다. 페이지를 새로고침해 주세요.</p>';
    return;
  }

  var STORIES = DATA.stories;
  var BY_NO = {};
  STORIES.forEach(function (s) { BY_NO[s.no] = s; });
  var FIRST = STORIES[0].no, LAST = STORIES[STORIES.length - 1].no;
  var LABEL = { 'true': '실화', 'part': '일부 각색', 'false': '야사·낭설' };
  var VERDICT_NOTE = {
    'true': '실화 — 해외 출처로 확인된 이야기',
    'part': '일부 각색 — 사실을 바탕으로 대화·세부를 각색한 이야기',
    'false': '야사·낭설 — 사실로 확인되지 않았거나 꾸며진 이야기'
  };
  var KIND_CLASS = { 'true': '', 'part': 'part', 'false': 'false' };
  var DOMAIN_NAME = {
    'en.wikipedia.org': 'Wikipedia',
    'en.wikiquote.org': 'Wikiquote',
    'en.wikisource.org': 'Wikisource',
    'en.wiktionary.org': 'Wiktionary',
    'mathshistory.st-andrews.ac.uk': 'MacTutor (St Andrews)',
    'mathworld.wolfram.com': 'MathWorld',
    'plato.stanford.edu': 'Stanford Encyclopedia of Philosophy',
    'arxiv.org': 'arXiv',
    'doi.org': 'DOI · 논문',
    'snopes.com': 'Snopes',
    'theconversation.com': 'The Conversation',
    'plus.maths.org': 'Plus Magazine',
    'ams.org': 'AMS'
  };

  var DEFAULT_TITLE = '수학사 야사 일력 — 1컷 만화 365선';

  /* ------------------------------------------------------------ 유틸 */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // 본문용: ^{…} 는 위 첨자, _{…} 는 아래 첨자로 표시
  function rich(s) {
    return esc(s)
      .replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>')
      .replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>');
  }
  function pad3(n) { return ('000' + n).slice(-3); }
  function hrefFor(id) { return '#' + id; }
  function srcName(url) {
    try {
      var h = new URL(url).hostname.replace(/^www\./, '');
      if (DOMAIN_NAME[h]) return DOMAIN_NAME[h];
      if (/\.wikipedia\.org$/.test(h)) return 'Wikipedia (' + h.split('.')[0] + ')';
      return h;
    } catch (e) { return url; }
  }

  /* 문장 단위로 나눠 150자 안팎의 문단으로 묶는다 (긴 이야기 가독성). */
  function toParagraphs(text) {
    var t = String(text || '').trim();
    if (!t) return [];
    var marked = t.replace(/([.!?…]+["”’']?)\s+(?=[가-힣A-Za-z0-9“"'‘’(])/g, '$1\u0001');
    var sents = marked.split('\u0001').map(function (s) { return s.trim(); }).filter(Boolean);
    var paras = [], buf = '';
    for (var i = 0; i < sents.length; i++) {
      buf += (buf ? ' ' : '') + sents[i];
      if (buf.length >= 150) { paras.push(buf); buf = ''; }
    }
    if (buf) paras.push(buf);
    return paras.length ? paras : [t];
  }

  /* ------------------------------------------------------------ 글자 크기 */
  var FS_STEPS = [16, 18, 20, 22, 24];
  var FS_KEY = 'yasa_fs_idx';
  function loadFs() {
    var v = 1;
    try { v = parseInt(localStorage.getItem(FS_KEY), 10); } catch (e) {}
    if (!(v >= 0 && v < FS_STEPS.length)) v = 1;
    return v;
  }
  function applyFs(idx, save) {
    idx = Math.max(0, Math.min(FS_STEPS.length - 1, idx));
    document.documentElement.style.fontSize = FS_STEPS[idx] + 'px';
    var d = $('#fsDown'), r = $('#fsReset'), u = $('#fsUp');
    d.disabled = (idx === 0); u.disabled = (idx === FS_STEPS.length - 1);
    r.title = '기본 글자 크기 (' + FS_STEPS[idx] + 'px)';
    if (save) { try { localStorage.setItem(FS_KEY, String(idx)); } catch (e) {} }
    return idx;
  }

  /* ------------------------------------------------------------ 목록 화면 */
  var state = { q: '', kind: 'all', vol: 'all' };
  var viewList = $('#viewList'), viewDetail = $('#viewDetail'), detailInner = $('#detailInner');

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var qn = q.replace(/\s+/g, '');
    return STORIES.filter(function (s) {
      if (state.kind !== 'all' && s.kind !== state.kind) return false;
      if (state.vol !== 'all' && String(s.vol) !== state.vol) return false;
      if (!q) return true;
      var hay = [s.title, s.who, s.year, s.summary, s.story, s.storyFull, s.sourceDigest, s.mathNote, s.caption1, s.caption2, s.volTitle, pad3(s.no)]
        .join(' ').toLowerCase();
      if (hay.indexOf(q) !== -1) return true;
      if (qn && hay.replace(/\s+/g, '').indexOf(qn) !== -1) return true;
      return false;
    });
  }

  function cardHTML(s) {
    return '<a class="card" href="' + hrefFor(pad3(s.no)) + '" data-id="' + pad3(s.no) + '">' +
      '<span class="thumb"><img src="images/thumb/' + esc(s.key) + '.jpg?v=5" alt="' + esc(s.title) + ' 1컷 만화" ' +
      'width="240" height="320" loading="lazy" decoding="async"></span>' +
      '<span class="c-body">' +
      '<span class="c-badge k-' + esc(s.kind) + '"><span class="dot"></span><span class="lab">' + esc(LABEL[s.kind] || s.kindLabel) + '</span></span>' +
      '<span class="c-title">' + esc(s.title) + '</span>' +
      '<span class="c-who">' + esc(s.who) + '</span>' +
      '</span></a>';
  }

  function renderList() {
    var list = filtered();
    var grid = $('#grid');
    grid.innerHTML = list.map(cardHTML).join('');
    $('#empty').hidden = list.length > 0;

    var clean = (state.q.trim() === '' && state.kind === 'all' && state.vol === 'all');
    $('#leapBanner').hidden = !clean;
    $('#resetBtn').hidden = clean;
    $('#qClear').hidden = state.q === '';

    var line = $('#resultLine');
    if (clean) {
      line.innerHTML = '전체 <strong>' + STORIES.length + '편</strong> · 마음에 드는 이야기를 눌러 전문을 읽어 보세요.';
    } else {
      var bits = [];
      if (state.q.trim()) bits.push('‘' + esc(state.q.trim()) + '’');
      if (state.kind !== 'all') bits.push(LABEL[state.kind]);
      if (state.vol !== 'all') bits.push(esc(DATA.meta.volumes[state.vol] || (state.vol + '편')));
      line.innerHTML = (list.length ? '찾은 이야기 <strong>' + list.length + '편</strong>' : '찾은 이야기 <strong>0편</strong>') +
        ' / 전체 ' + STORIES.length + '편' + (bits.length ? ' · ' + bits.join(' · ') : '');
    }
  }

  function resetFilters() {
    state.q = ''; state.kind = 'all'; state.vol = 'all';
    var q = $('#q'); q.value = '';
    $('#volSel').value = 'all';
    $$('#kindChips .chip').forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-kind') === 'all' ? 'true' : 'false'); });
    renderList();
  }

  /* ------------------------------------------------------------ 상세 화면 */
  function backRowHTML(rightText) {
    return '<div class="back-row">' +
      '<a class="btn-back" href="./" data-back="1"><span aria-hidden="true">←</span> 목록으로</a>' +
      '<button type="button" class="reset-btn" id="copyLink" data-copy="1">🔗 링크 복사</button>' +
      '</div>' +
      (rightText ? '<p class="crumbs">' + esc(rightText) + '</p>' : '');
  }

  function srcParts(o) {
    if (typeof o === 'string') return { url: o, title: '' };
    return { url: o.url || '', title: o.title || '' };
  }

  function sourcesHTML(s) {
    var src = s.sources || [];
    if (!src.length) {
      return '<p class="no-source">이 편은 따로 안내할 원문 출처 링크가 없습니다.</p>';
    }
    var items = src.map(function (o) {
      var p = srcParts(o);
      var name = srcName(p.url);
      return '<li><a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="src-top"><span>' + esc(name) + '</span><span class="arrow" aria-hidden="true">↗</span></span>' +
        (p.title ? '<span class="src-title">' + esc(p.title) + '</span>' : '') +
        '<span class="src-url">' + esc(p.url) + '</span></a></li>';
    }).join('');
    return '<ul class="sources">' + items + '</ul>' +
      '<p class="src-note">링크는 새 탭에서 열립니다. 해외 원문(영어 등)으로 이어지며, 위 ‘원문 번역·요약’은 이 출처들의 본문을 실제로 확인해 정리한 것입니다.</p>';
  }

  function jumpHTML(items) {
    return '<nav class="jump" aria-label="이 페이지의 차례">' + items.map(function (it) {
      return '<button type="button" data-jump="' + it[0] + '">' + esc(it[1]) + '</button>';
    }).join('') + '</nav>';
  }

  function cardBlock(id, title, cls, label, text) {
    if (!text) return '';
    return '<section class="blk" id="' + id + '"><h2 class="sec">' + esc(title) + '</h2>' +
      '<div class="' + cls + '">' + (label ? '<p class="card-label">' + esc(label) + '</p>' : '') +
      '<p>' + rich(text) + '</p></div></section>';
  }

  function pagerHTML(prev, next) {
    var left = prev
      ? '<a class="prev" href="' + hrefFor(prev.id) + '"><span class="dir">← 이전 이야기</span><span class="ttl">' + esc(prev.title) + '</span></a>'
      : '<span class="ph" aria-hidden="true"></span>';
    var right = next
      ? '<a class="next" href="' + hrefFor(next.id) + '"><span class="dir">다음 이야기 →</span><span class="ttl">' + esc(next.title) + '</span></a>'
      : '<span class="ph" aria-hidden="true"></span>';
    return '<nav class="pager" aria-label="이전·다음 이야기">' + left + right + '</nav>' +
      '<div class="back-bottom"><a class="btn-list" href="./" data-back="1">☰ 전체 목록으로</a></div>';
  }

  function neighbors(id) {
    var prev, next;
    if (id === 'leap') {
      prev = { id: pad3(LAST), title: BY_NO[LAST].title };
      next = { id: pad3(FIRST), title: BY_NO[FIRST].title };
    } else {
      var n = parseInt(id, 10);
      prev = n > FIRST ? { id: pad3(n - 1), title: BY_NO[n - 1].title } : null;
      if (n < LAST) next = { id: pad3(n + 1), title: BY_NO[n + 1].title };
      else next = { id: 'leap', title: '윤년 특집 — ' + DATA.leap.title };
    }
    return { prev: prev, next: next };
  }

  function storyHTML(s) {
    var id = pad3(s.no);
    var nb = neighbors(id);
    var full = s.storyFull || s.story || '';
    var paras = toParagraphs(full).map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('');
    var total = (s.summary || '').length + full.length + (s.sourceDigest || '').length + (s.factCheck || '').length + (s.mathNote || '').length;
    var mins = Math.max(1, Math.round(total / 500));
    var jump = jumpHTML([
      ['sec-tldr', '한눈에 보기'], ['sec-story', '자세한 이야기'], ['sec-digest', '원문 번역·요약'],
      ['sec-fact', '팩트체크'], ['sec-math', '수학 한 걸음'], ['sec-src', '출처']
    ]);
    return backRowHTML('365편 중 ' + s.no + '번째 이야기') +
      '<div class="d-kicker">' +
      '<span class="pill ' + KIND_CLASS[s.kind] + '">' + esc(LABEL[s.kind] || s.kindLabel) + '</span>' +
      '<span class="vol-tag">' + esc(s.volTitle) + '</span>' +
      '</div>' +
      '<h1>' + esc(s.title) + '</h1>' +
      '<div class="d-meta"><span class="d-who">' + esc(s.who) + '</span><span class="d-year">' + esc(s.year) + '</span>' +
      '<span class="d-read">읽는 데 약 ' + mins + '분</span></div>' +
      '<p class="verdict-note">' + esc(VERDICT_NOTE[s.kind] || '') + '</p>' +
      '<figure class="cartoon"><span class="frame"><img src="images/' + esc(s.key) + '.jpg?v=5" alt="' + esc(s.title) + ' — 1컷 만화 카드" ' +
      'width="720" height="960" decoding="async"></span>' +
      '<figcaption>1컷 만화 · ' + rich(s.caption1) + ' ' + rich(s.caption2) + '</figcaption></figure>' +
      jump +
      '<section class="blk" id="sec-tldr"><h2 class="sec">한눈에 보기</h2>' +
      '<p class="tldr-text">' + rich(s.summary) + '</p></section>' +
      '<section class="blk" id="sec-story"><h2 class="sec">자세한 이야기</h2>' +
      '<div class="story">' + paras + '</div></section>' +
      cardBlock('sec-digest', '원문 번역·요약', 'digest-card', '출처 원문을 한국어로 옮겨 요약했습니다', s.sourceDigest) +
      cardBlock('sec-fact', '팩트체크', 'fact-card ' + KIND_CLASS[s.kind], '판정 근거', s.factCheck) +
      cardBlock('sec-math', '수학 한 걸음', 'math-card', '개념 · 공식 · 수업 질문', s.mathNote) +
      '<section class="blk" id="sec-src"><h2 class="sec">출처 원문 바로가기</h2>' + sourcesHTML(s) + '</section>' +
      pagerHTML(nb.prev, nb.next);
  }

  function leapHTML() {
    var L = DATA.leap;
    var nb = neighbors('leap');
    var secs = L.sections.map(function (sec) {
      var body = sec.paras.map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('');
      var bullets = (sec.bullets || []).length
        ? '<ul>' + sec.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>'
        : '';
      return '<section class="leap-sec"><h3>' + esc(sec.head) + '</h3>' + body + bullets + '</section>';
    }).join('');

    var ap = L.appendix;
    var tb = ap.table;
    var head = tb.cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('');
    var rows = tb.rows.map(function (r) {
      var hl = (r[0] === tb.hl) ? ' class="hl"' : '';
      return '<tr' + hl + '>' + r.map(function (v, i) {
        if (i === 4) return '<td class="' + (v === '윤년' ? 'res-y' : 'res-n') + '">' + esc(v) + '</td>';
        return (i === 0 ? '<th scope="row">' + esc(v) + '</th>' : '<td>' + esc(v) + '</td>');
      }).join('') + '</tr>';
    }).join('');

    var cards = ap.cards.map(function (c) {
      var its = c.items.map(function (it) {
        return '<h4>' + esc(it.h) + '</h4><p>' + esc(it.t) + '</p>';
      }).join('');
      return '<section class="leap-sec leap-mini"><h3>' + esc(c.title) + '</h3>' + its + '</section>';
    }).join('');

    var src = (L.sources || []).map(function (s) {
      return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="src-top"><span>' + esc(s.name) + '</span><span class="arrow" aria-hidden="true">↗</span></span>' +
        '<span class="src-url">' + esc(s.url) + '</span></a></li>';
    }).join('');

    var jump = jumpHTML([
      ['sec-tldr', '한눈에 보기'], ['sec-digest', '원문 번역·요약'], ['sec-fact', '팩트체크'],
      ['sec-math', '수학 한 걸음'], ['sec-leap', '네 가지 이야기'], ['sec-app', '숫자로 보는 윤년'], ['sec-src', '출처']
    ]);
    return backRowHTML('윤년 특집') +
      '<header class="leap-hero">' +
      '<div class="lh-top"><span class="lh-cal" aria-hidden="true"><span>2월</span><strong>29</strong></span>' +
      '<span class="lh-tag">' + esc(L.kicker) + '</span></div>' +
      '<h1>' + esc(L.title) + '</h1>' +
      '<p class="lh-meta">' + esc(L.meta) + '</p>' +
      '</header>' +
      jump +
      '<section class="blk" id="sec-tldr"><h2 class="sec">한눈에 보기</h2>' +
      '<p class="tldr-text">' + rich(L.summary || '') + '</p></section>' +
      cardBlock('sec-digest', '원문 번역·요약', 'digest-card', '출처 원문을 한국어로 옮겨 요약했습니다', L.sourceDigest) +
      cardBlock('sec-fact', '팩트체크', 'fact-card', '판정 근거', L.factCheck) +
      cardBlock('sec-math', '수학 한 걸음', 'math-card', '개념 · 공식 · 수업 질문', L.mathNote) +
      '<section class="blk" id="sec-leap"><h2 class="sec">2월 29일, 네 가지 이야기</h2>' +
      secs + '</section>' +
      '<section class="blk" id="sec-app">' +
      '<h2 class="sec">' + esc(ap.title) + '</h2>' +
      '<p class="tldr-text">' + esc(ap.lead) + '</p>' +
      '<section class="leap-sec"><h3>' + esc(tb.title) + '</h3>' +
      '<div class="table-wrap"><table class="leap-table"><thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="leap-note">' + esc(tb.note) + '</p></section>' +
      '<div class="leap-grid2">' + cards + '</div>' +
      '<section class="leap-sec"><h3>' + esc(ap.note.title) + '</h3><p>' + esc(ap.note.text) + '</p></section>' +
      '</section>' +
      '<section class="blk" id="sec-src"><h2 class="sec">출처 원문 바로가기</h2>' +
      '<ul class="sources">' + src + '</ul>' +
      '<p class="src-note">링크는 새 탭에서 열립니다. 2월 29일 윤년 특집과 〈숫자로 보는 윤년〉은 위 자료를 대조해 정리했습니다.</p></section>' +
      pagerHTML(nb.prev, nb.next);
  }

  function showList() {
    viewDetail.hidden = true;
    viewList.hidden = false;
    document.title = DEFAULT_TITLE;
    window.scrollTo(0, 0);
  }

  function showDetail(id) {
    var title;
    if (id === 'leap') {
      detailInner.innerHTML = leapHTML();
      title = DATA.leap.title + ' (윤년 특집)';
    } else {
      var s = BY_NO[parseInt(id, 10)];
      if (!s) { showList(); return; }
      detailInner.innerHTML = storyHTML(s);
      title = s.title;
    }
    viewList.hidden = true;
    viewDetail.hidden = false;
    document.title = title + ' — 수학사 야사 일력';
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------ 라우팅 */
  function targetFromLocation() {
    var raw = '';
    if (location.hash && location.hash.length > 1) {
      try { raw = decodeURIComponent(location.hash.slice(1)); } catch (e) { raw = location.hash.slice(1); }
    } else {
      var p = new URLSearchParams(location.search);
      raw = p.get('id') || p.get('no') || p.get('story') || '';
    }
    raw = String(raw).trim();
    if (/^\d{1,3}$/.test(raw)) {
      var n = parseInt(raw, 10);
      if (n >= FIRST && n <= LAST) return pad3(n);
    }
    if (/^leap$/i.test(raw)) return 'leap';
    return null;
  }

  var currentId = null;
  function route() {
    var t = targetFromLocation();
    if (t) {
      currentId = t;
      showDetail(t);
    } else {
      currentId = null;
      showList();
    }
  }

  function firstLoad() {
    // ?id=001 으로 들어오면 주소를 #001 로 정리(해시 라우팅과 같은 상태로 만든다).
    var hasQueryId = !(location.hash && location.hash.length > 1) && /[?&](id|no|story)=/.test(location.search);
    var t = targetFromLocation();
    if (hasQueryId && t) {
      try { history.replaceState(null, '', location.pathname + '#' + t); } catch (e) { location.hash = '#' + t; }
    }
    route();
  }

  function goList() {
    if (location.hash || /[?&](id|no|story)=/.test(location.search)) {
      try { history.pushState(null, '', location.pathname); } catch (e) { location.hash = ''; }
    }
    route();
  }

  /* ------------------------------------------------------------ 이벤트 */
  function bind() {
    // 글자 크기
    var fsIdx = applyFs(loadFs(), false);
    $('#fsDown').addEventListener('click', function () { fsIdx = applyFs(fsIdx - 1, true); });
    $('#fsUp').addEventListener('click', function () { fsIdx = applyFs(fsIdx + 1, true); });
    $('#fsReset').addEventListener('click', function () { fsIdx = applyFs(1, true); });

    // 검색
    var q = $('#q');
    q.addEventListener('input', function () { state.q = q.value; renderList(); });
    $('#qClear').addEventListener('click', function () { state.q = ''; q.value = ''; q.focus(); renderList(); });

    // 판정 필터
    $$('#kindChips .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        state.kind = c.getAttribute('data-kind');
        $$('#kindChips .chip').forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        renderList();
      });
    });
    // 주제 필터
    var volSel = $('#volSel');
    var vols = Object.keys(DATA.meta.volumes).map(Number).sort(function (a, b) { return a - b; });
    vols.forEach(function (v) {
      var o = document.createElement('option');
      o.value = String(v); o.textContent = DATA.meta.volumes[String(v)];
      volSel.appendChild(o);
    });
    volSel.addEventListener('change', function () { state.vol = volSel.value; renderList(); });

    // 필터 초기화
    $('#resetBtn').addEventListener('click', resetFilters);
    $('#emptyReset').addEventListener('click', resetFilters);

    // 판정 칩 숫자
    var dist = DATA.meta.distribution || {};
    var cntAll = $('#kindChips .chip-all .cnt'); if (cntAll) cntAll.textContent = STORIES.length;
    $$('#kindChips .chip').forEach(function (c) {
      var k = c.getAttribute('data-kind');
      var el = c.querySelector('.cnt');
      if (el && k !== 'all') el.textContent = dist[k] || 0;
    });

    // 뒤로가기 링크(목록으로) — 페이지 새로고침 없이 목록으로
    document.addEventListener('click', function (e) {
      var back = e.target.closest ? e.target.closest('[data-back]') : null;
      if (back) { e.preventDefault(); goList(); return; }
      var cp = e.target.closest ? e.target.closest('#copyLink') : null;
      if (cp) { copyLink(cp); return; }
      var jp = e.target.closest ? e.target.closest('[data-jump]') : null;
      if (jp) {
        var el = document.getElementById(jp.getAttribute('data-jump'));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    });
    // 브랜드 로고
    var brand = $('#brandLink');
    brand.addEventListener('click', function (e) { e.preventDefault(); goList(); });

    window.addEventListener('hashchange', route);
    window.addEventListener('popstate', route);

    // 키보드: ← 이전, → 다음, Esc 목록
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && currentId) { goList(); return; }
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      if (!currentId) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var nb = neighbors(currentId);
        var tgt = e.key === 'ArrowLeft' ? nb.prev : nb.next;
        if (tgt) { location.hash = '#' + tgt.id; }
      }
    });
  }

  function copyLink(btn) {
    var url = location.href;
    var done = function (ok) {
      var old = btn.textContent;
      btn.textContent = ok ? '✓ 복사됨' : '복사 실패 — 주소창 링크를 복사하세요';
      setTimeout(function () { btn.textContent = old; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(fallbackCopy(url)); });
    } else {
      done(fallbackCopy(url));
    }
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  /* ------------------------------------------------------------ 시작 */
  bind();
  renderList();
  firstLoad();
})();
