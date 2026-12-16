(function () {
  'use strict';

  var KEY = 'hum71-midterm2-v1';
  var EX = (window.EXAMS || []).slice().sort(function (a, b) { return a.id - b.id; });
  var TOTAL = 40;
  var $app = document.getElementById('app');

  /* ---------- storage ---------- */
  var store = load();
  store.exams = store.exams || {};
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function st(ex) {
    var s = store.exams[ex.id];
    if (!s || !s.a || s.a.length !== TOTAL) {
      s = store.exams[ex.id] = { a: new Array(TOTAL).fill(null), i: 0, done: false, best: null };
    }
    return s;
  }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(s) {
    return esc(s).replace(/\b(Lec(?:ture)? \d+(?: Slides? \d+(?:[–-]\d+)?)?)/g, '<span class="ref">$1</span>');
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function build(ex) {
    if (ex._q) return ex._q;
    var q = [];
    ex.m.forEach(function (r, i) { q.push({ n: i + 1, kind: 'mcq', text: r[0], opts: r[1], c: r[2], exp: r[3], tag: r[4] }); });
    ex.t.forEach(function (r, i) { q.push({ n: 16 + i, kind: 'tf', text: r[0], opts: ['True', 'False'], c: r[1] ? 0 : 1, exp: r[2], tag: r[3] }); });
    q.forEach(function (x) { x.trap = x.exp.charAt(0) === '!'; if (x.trap) x.exp = x.exp.slice(1); });
    return (ex._q = q);
  }
  function stats(ex) {
    var Q = build(ex), s = st(ex), r = { c1: 0, c2: 0, ct: 0, nt: 0, ans: 0, wrong: 0, skip: 0 };
    Q.forEach(function (q, i) {
      var a = s.a[i];
      if (q.trap) r.nt++;
      if (a === null) { r.skip++; return; }
      r.ans++;
      if (a === q.c) { if (i < 15) r.c1++; else r.c2++; if (q.trap) r.ct++; } else r.wrong++;
    });
    r.correct = r.c1 + r.c2;
    r.pct = Math.round(r.correct / TOTAL * 100);
    return r;
  }
  function byId(id) { return EX.filter(function (e) { return e.id === +id; })[0]; }
  function go(h) { if (location.hash === h) route(); else location.hash = h; }

  /* ---------- theme ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#0a1b36' : '#f4f0e6');
  }
  function toggleTheme() {
    var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(t); store.theme = t; save();
  }
  document.getElementById('themeBtn').addEventListener('click', toggleTheme);
  applyTheme(document.documentElement.getAttribute('data-theme'));

  /* ---------- views ---------- */
  var view = 'home', cur = null, filter = 'all';

  function home() {
    view = 'home'; cur = null;
    var done = 0, answered = 0, bests = [];
    EX.forEach(function (e) { var s = st(e); if (s.done) done++; answered += s.a.filter(function (v) { return v !== null; }).length; if (s.best !== null) bests.push(s.best); });
    var avg = bests.length ? Math.round(bests.reduce(function (a, b) { return a + b; }, 0) / bests.length) + '%' : '—';
    var cards = EX.map(function (e) {
      var s = st(e), n = s.a.filter(function (v) { return v !== null; }).length;
      var started = n > 0 && !s.done;
      var main = s.done
        ? '<a class="btn sm primary" href="#/result/' + e.id + '">Results</a>'
        : '<a class="btn sm primary" href="#/exam/' + e.id + '">' + (started ? 'Resume' : 'Start') + ' →</a>';
      var sec = (s.done || started) ? '<button class="btn sm ghost" data-restart="' + e.id + '" type="button">Restart</button>' : '';
      var status = s.done ? 'Best ' + s.best + '%' : started ? n + ' / 40 answered' : 'Not started';
      return '<article class="sheet' + (s.done ? ' is-done' : '') + '">' +
        '<div class="no">' + pad(e.id) + '<small>/ 12</small></div>' +
        '<h3>' + esc(e.title) + '</h3>' +
        '<p class="scope">' + esc(e.scope) + '</p>' +
        '<div class="meta"><span class="chip">40 questions</span><span class="chip">15 MCQ</span><span class="chip">25 T/F</span></div>' +
        '<div class="bar' + (s.done ? ' done' : '') + '"><i style="width:' + (s.done ? 100 : n / TOTAL * 100) + '%"></i></div>' +
        '<div class="row"><span class="best">' + status + '</span><span style="display:flex;gap:8px">' + sec + main + '</span></div>' +
        '</article>';
    }).join('');
    $app.innerHTML =
      '<div class="view">' +
      '<section class="hero"><span class="label">Alexandria University · HUM X71 · Midterm 2</span>' +
      '<h1>Pick a sheet.<br><em>Drill it</em> until it sticks.</h1>' +
      '<p>Twelve full practice exams — 15 Business &amp; Accounting MCQs and 25 Engineering Ethics &amp; Law True/False each. Answer a question and the explanation appears immediately.</p>' +
      '<div class="stats"><div class="stat"><span class="label">Sheets finished</span><b>' + done + ' / ' + EX.length + '</b></div>' +
      '<div class="stat"><span class="label">Questions answered</span><b>' + answered + ' / ' + EX.length * TOTAL + '</b></div>' +
      '<div class="stat"><span class="label">Average best score</span><b>' + avg + '</b></div></div></section>' +
      '<div class="dimline"><span>Choose an exam sheet</span></div>' +
      '<section class="sheets">' + cards + '</section>' +
      '<div class="reset-row"><button class="linkish" id="resetAll" type="button">Reset all progress</button></div>' +
      '</div>';
    document.title = 'HUM X71 · Midterm 2 Drill Sheets';
  }

  function exam(ex, keepScroll) {
    view = 'exam'; cur = ex;
    var Q = build(ex), s = st(ex), i = s.i, q = Q[i], a = s.a[i], answered = a !== null;
    var nAns = s.a.filter(function (v) { return v !== null; }).length;
    var last = i === TOTAL - 1;
    var letters = 'ABCD';

    var opts = q.opts.map(function (o, k) {
      var cls = 'opt';
      if (answered) {
        cls += ' locked';
        if (k === q.c) cls += ' correct'; else if (k === a) cls += ' wrong'; else cls += ' dim';
      }
      return '<button type="button" class="' + cls + '" data-k="' + k + '"' + (answered ? ' aria-disabled="true"' : '') + '>' +
        '<span class="key">' + (q.kind === 'mcq' ? letters[k] : (k === 0 ? 'T' : 'F')) + '</span><span class="txt">' + esc(o) + '</span></button>';
    }).join('');

    var fb = '';
    if (answered) {
      var ok = a === q.c;
      fb = '<div class="fb ' + (ok ? 'ok' : 'no') + '" role="status" aria-live="polite">' +
        '<span class="stamp">' + (ok ? 'APPROVED' : 'REVISE') + '</span>' +
        '<h4>' + (ok ? 'Correct' : 'Not quite') + '</h4>' +
        '<p class="ans">Correct answer: ' + (q.kind === 'mcq' ? letters[q.c] + ') ' : '') + esc(q.opts[q.c]) + '</p>' +
        '<p class="why">' + fmt(q.exp) + '</p>' +
        (q.trap ? '<span class="chip trap">⚠ Classic exam trap</span>' : '') + '</div>';
    }

    var cells = Q.map(function (x, k) {
      var v = s.a[k], c = 'cell' + (v === null ? '' : v === x.c ? ' ok' : ' no') + (k === i ? ' cur' : '');
      return '<button type="button" class="' + c + '" data-go="' + k + '" aria-label="Question ' + (k + 1) + '">' + (k + 1) + '</button>';
    });

    $app.innerHTML =
      '<div class="view"><div class="crumbs">' +
      '<a class="btn sm ghost" href="#/">← All sheets</a>' +
      '<span class="label">Sheet ' + pad(ex.id) + ' · ' + esc(ex.title) + '</span>' +
      '<button type="button" class="btn sm map-toggle" id="mapBtn">Question map</button></div>' +
      '<div class="ruler" role="progressbar" aria-valuemin="0" aria-valuemax="40" aria-valuenow="' + nAns + '"><i style="width:' + nAns / TOTAL * 100 + '%"></i></div>' +
      '<div class="exam"><section>' +
      '<div class="qcard"><div class="qhead"><span class="qnum">Q ' + pad(q.n) + ' / 40</span>' +
      '<span class="chip">' + (q.kind === 'mcq' ? 'Part I · Business MCQ' : 'Part II · Ethics &amp; Law T/F') + '</span>' +
      (q.tag ? '<span class="chip" style="opacity:.75">' + esc(q.tag) + '</span>' : '') + '</div>' +
      '<h2 class="qtext">' + esc(q.text) + '</h2>' +
      '<div class="opts ' + q.kind + '" role="group" aria-label="Answer options">' + opts + '</div>' + fb + '</div>' +
      '<div class="pager"><button class="btn" id="prev" type="button"' + (i === 0 ? ' disabled' : '') + '>← Previous</button>' +
      (last ? '<button class="btn primary" id="finish" type="button">Finish &amp; score ✓</button>'
            : '<button class="btn' + (answered ? ' primary' : '') + '" id="next" type="button">' + (answered ? 'Next →' : 'Skip →') + '</button>') + '</div>' +
      '<p class="hint">Keys: <kbd>' + (q.kind === 'mcq' ? '1–4' : 'T / F') + '</kbd> answer · <kbd>Enter</kbd> next · <kbd>←</kbd> <kbd>→</kbd> move · <kbd>D</kbd> dark mode</p></section>' +
      '<aside class="side" id="side" aria-label="Question map"><h5>Question map</h5>' +
      '<h5 style="margin-top:2px;text-transform:none;letter-spacing:.04em">Part I · Business (1–15)</h5><div class="grid">' + cells.slice(0, 15).join('') + '</div>' +
      '<h5 style="text-transform:none;letter-spacing:.04em">Part II · Ethics &amp; Law (16–40)</h5><div class="grid">' + cells.slice(15).join('') + '</div>' +
      '<div class="legend"><span class="l-ok">Correct</span><span class="l-no">Wrong</span><span>Open</span></div>' +
      '<div class="label" style="margin-bottom:4px">' + nAns + ' / 40 answered</div>' +
      '<button class="btn sm primary" id="finish2" type="button">Finish &amp; score</button>' +
      '<button class="btn sm ghost" id="restart" type="button">Restart sheet</button></aside></div></div>';
    document.title = 'Sheet ' + pad(ex.id) + ' · Q' + q.n + ' — HUM X71';
    if (!keepScroll) window.scrollTo({ top: 0 });
  }

  function result(ex) {
    view = 'result'; cur = ex;
    var Q = build(ex), s = st(ex), r = stats(ex), L = 'ABCD';
    var C = 2 * Math.PI * 80;
    var msg = r.pct >= 90 ? ['Outstanding', 'You\'re exam-ready on this sheet.'] :
              r.pct >= 75 ? ['Solid work', 'A few traps left — read the explanations below.'] :
              r.pct >= 60 ? ['Passing, but shaky', 'Review the missed questions and retake.'] :
              ['Back to the notes', 'Go through every explanation, then try again.'];
    function row(label, v, t) { return '<div class="r"><span>' + label + '</span><div class="b"><i style="width:' + (t ? v / t * 100 : 0) + '%"></i></div><span class="v">' + v + '/' + t + '</span></div>'; }
    var items = Q.map(function (q, k) {
      var a = s.a[k], state = a === null ? 'skip' : a === q.c ? 'ok' : 'no';
      if (filter === 'wrong' && state !== 'no') return '';
      if (filter === 'skipped' && state !== 'skip') return '';
      if (filter === 'correct' && state !== 'ok') return '';
      var yours = a === null ? '<em>Not answered</em>' : (q.kind === 'mcq' ? L[a] + ') ' : '') + esc(q.opts[a]);
      return '<details class="rev ' + state + '"><summary><span class="st">' + (state === 'ok' ? '✓' : state === 'no' ? '✗' : '–') + '</span>' +
        '<span><b class="mono">Q' + pad(q.n) + '</b> ' + esc(q.text) + '</span>' + (q.trap ? '<span class="chip trap">trap</span>' : '') + '</summary>' +
        '<div class="body"><p><b>Your answer:</b> ' + yours + '</p><p><b>Correct answer:</b> ' + (q.kind === 'mcq' ? L[q.c] + ') ' : '') + esc(q.opts[q.c]) + '</p><p>' + fmt(q.exp) + '</p>' +
        '<p><button class="btn sm ghost" data-jump="' + k + '" type="button">Open in exam view</button></p></div></details>';
    }).join('') || '<p class="label">Nothing in this filter — nice.</p>';
    function chip(f, t, n) { return '<button type="button" class="btn' + (filter === f ? ' on' : '') + '" data-filter="' + f + '">' + t + (n !== undefined ? ' (' + n + ')' : '') + '</button>'; }

    $app.innerHTML = '<div class="view"><div class="crumbs"><a class="btn sm ghost" href="#/">← All sheets</a><span class="label">Sheet ' + pad(ex.id) + ' · ' + esc(ex.title) + '</span></div>' +
      '<section class="res-top"><div class="ring"><svg viewBox="0 0 190 190" width="190" height="190" aria-hidden="true"><circle class="bg" cx="95" cy="95" r="80"/><circle class="fg" id="fg" cx="95" cy="95" r="80" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/></svg>' +
      '<div class="pct" role="img" aria-label="Score ' + r.pct + ' percent">' + r.pct + '%<small>' + r.correct + ' / 40</small></div></div>' +
      '<div><span class="label">Sheet complete</span><h2>' + msg[0] + '</h2><p style="margin:0;color:var(--ink2)">' + msg[1] + '</p>' +
      '<div class="break">' + row('Part I · Business', r.c1, 15) + row('Part II · Ethics & Law', r.c2, 25) + row('Exam-trap questions', r.ct, r.nt) + '</div>' +
      '<div class="res-actions"><button class="btn primary" id="retake" type="button">Retake sheet</button>' +
      (r.wrong + r.skip ? '<button class="btn" data-filter="wrong" id="revWrong" type="button">Review mistakes</button>' : '') +
      '<a class="btn ghost" href="#/">Choose another sheet</a></div></div></section>' +
      '<div class="filters"><span class="label" style="margin-right:6px">Review</span>' + chip('all', 'All', 40) + chip('wrong', 'Wrong', r.wrong) + chip('skipped', 'Skipped', r.skip) + chip('correct', 'Correct', r.correct) + '</div>' +
      '<div id="revList">' + items + '</div></div>';
    document.title = 'Sheet ' + pad(ex.id) + ' results — HUM X71';
    window.scrollTo({ top: 0 });
    requestAnimationFrame(function () { requestAnimationFrame(function () { var fg = document.getElementById('fg'); if (fg) fg.style.strokeDashoffset = C * (1 - r.pct / 100); }); });
  }

  /* ---------- actions ---------- */
  function answer(k) {
    var s = st(cur), q = build(cur)[s.i];
    if (s.a[s.i] !== null || k >= q.opts.length) return;
    s.a[s.i] = k; save(); exam(cur, true);
    var fb = document.querySelector('.fb');
    if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function move(d) {
    var s = st(cur), n = s.i + d;
    if (n < 0 || n > TOTAL - 1) return;
    s.i = n; save(); exam(cur);
  }
  function finish() {
    var s = st(cur), left = s.a.filter(function (v) { return v === null; }).length;
    if (left && !confirm(left + ' question' + (left > 1 ? 's are' : ' is') + ' still unanswered and will count as wrong. Finish anyway?')) return;
    var r = stats(cur); s.done = true; s.best = Math.max(s.best || 0, r.pct); save();
    filter = (r.wrong + r.skip) ? 'wrong' : 'all';
    go('#/result/' + cur.id);
  }
  function restart(ex) {
    if (!confirm('Restart sheet ' + pad(ex.id) + '? Your answers for this attempt will be cleared (your best score is kept).')) return;
    var s = st(ex); s.a = new Array(TOTAL).fill(null); s.i = 0; s.done = false; save();
    go('#/exam/' + ex.id);
  }

  /* ---------- events ---------- */
  $app.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t) return;
    if (t.classList.contains('opt')) return answer(+t.dataset.k);
    if (t.dataset.go !== undefined) { st(cur).i = +t.dataset.go; save(); exam(cur); var sd = document.getElementById('side'); if (sd) sd.classList.remove('open'); return; }
    if (t.dataset.restart) return restart(byId(t.dataset.restart));
    if (t.dataset.filter) { filter = t.dataset.filter; result(cur); return; }
    if (t.dataset.jump !== undefined) { st(cur).i = +t.dataset.jump; save(); go('#/exam/' + cur.id); return; }
    switch (t.id) {
      case 'prev': return move(-1);
      case 'next': return move(1);
      case 'finish': case 'finish2': return finish();
      case 'restart': return restart(cur);
      case 'retake': { var s = st(cur); s.a = new Array(TOTAL).fill(null); s.i = 0; s.done = false; save(); return go('#/exam/' + cur.id); }
      case 'mapBtn': return document.getElementById('side').classList.toggle('open');
      case 'resetAll':
        if (confirm('Delete ALL saved progress and scores for all 12 sheets?')) { store.exams = {}; save(); home(); }
        return;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key.toLowerCase();
    if (k === 'd' && view !== 'exam') return toggleTheme();
    if (view !== 'exam' || !cur) return;
    var s = st(cur), q = build(cur)[s.i];
    if (k === 'd') return toggleTheme();
    if (q.kind === 'mcq' && '1234'.indexOf(k) > -1 && k.length === 1) answer(+k - 1);
    else if (q.kind === 'mcq' && 'abcd'.indexOf(k) > -1 && k.length === 1) answer('abcd'.indexOf(k));
    else if (q.kind === 'tf' && k === 't') answer(0);
    else if (q.kind === 'tf' && k === 'f') answer(1);
    else if (k === 'arrowright') move(1);
    else if (k === 'arrowleft') move(-1);
    else if (k === 'enter' && s.a[s.i] !== null && !/^(BUTTON|A)$/.test(document.activeElement.tagName)) { if (s.i < TOTAL - 1) move(1); else finish(); }
  });

  /* ---------- router ---------- */
  function route() {
    var m = location.hash.match(/^#\/(exam|result)\/(\d+)/), ex = m && byId(m[2]);
    if (!ex) return home();
    if (m[1] === 'result') { if (!st(ex).done) { return go('#/exam/' + ex.id); } return result(ex); }
    exam(ex);
  }
  window.addEventListener('hashchange', route);
  if (!EX.length) $app.innerHTML = '<p>Exam data failed to load.</p>'; else route();
})();
