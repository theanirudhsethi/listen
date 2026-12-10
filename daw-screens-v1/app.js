/* Untitled DAW mock v1: plain JS, no libraries, no audio, fake data. */
(function () {
  'use strict';
  var doc = document, body = doc.body, page = body.getAttribute('data-page') || 'start';
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  var PAGES = [
    ['index.html', 'Start', 'start', '★'],
    ['song.html', 'Song', 'song', '▤'],
    ['beats.html', 'Beats', 'beats', '▦'],
    ['roll.html', 'Notes', 'roll', '♪'],
    ['mixer.html', 'Mixer', 'mixer', '≡']
  ];
  var CHANGES = {
    start: ['Simple: one guided path, big buttons.', 'Pro: also shows project settings (sample rate, folder, template) and import.'],
    song: ['Simple: parts and a play bar. Track names and colours only.', 'Pro: also track routing, lock/automation lanes, markers, tempo and key changes.'],
    beats: ['Simple: a row per drum sound, tap steps on and off.', 'Pro: also step volume, swing, per-step pitch, pattern length and sample choice.'],
    roll: ['Simple: tap to place notes, pick a length, scale shown.', 'Pro: also per-note slide, pan, quantize strength, ghost notes and the controller lanes.'],
    mixer: ['Simple: level, pan, mute and two knobs (tone, space).', 'Pro: everything: EQ, sends, effects list, meters and output routing.']
  };
  var MODE = store('udaw-mode') === 'pro' ? 'pro' : 'simple';
  function setMode(m) {
    MODE = m; body.setAttribute('data-mode', m); store('udaw-mode', m);
    $$('.seg [data-m]').forEach(function (b) { var on = b.getAttribute('data-m') === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    var c = CHANGES[page] || CHANGES.start, pop = $('#pop');
    if (pop) pop.innerHTML = '<p><b>Simple</b> – ' + c[0].replace(/^Simple: /, '') + '</p><p><b>Pro</b> – ' + c[1].replace(/^Pro: /, '') +
      '</p><p class="hint">Same song, same tools underneath. Switching never loses anything.</p>';
  }
  var toastT;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  window.mockToast = toast;
  function notInMock(what) { toast('Not in the mock: ' + what + '. The real app does this.'); }

  /* ---------- chrome ---------- */
  function buildChrome() {
    var main = $('main');
    var top = el('header', 'top');
    top.innerHTML =
      '<a class="brand" href="index.html"><span class="logo" aria-hidden="true"></span>Untitled DAW</a>' +
      '<div class="modebox"><div class="seg" role="group" aria-label="Simple or Pro">' +
      '<button data-m="simple" type="button">Simple</button><button data-m="pro" type="button">Pro</button></div>' +
      '<button id="whatchanges" type="button" aria-expanded="false">What changes?</button></div>' +
      '<button id="themebtn" type="button" aria-label="Switch light or dark">Theme</button>' +
      '<button id="aibtn" class="primary" type="button" aria-expanded="false">✨ Helper</button>' +
      '<div id="pop" class="pop" role="note"></div>';
    var tabs = el('nav', 'tabs'); tabs.setAttribute('aria-label', 'Screens');
    PAGES.forEach(function (p) {
      var a = el('a', '', '<span class="ico" aria-hidden="true">' + p[3] + '</span><span>' + p[1] + '</span>');
      a.href = p[0]; if (p[2] === page) a.setAttribute('aria-current', 'page'); tabs.appendChild(a);
    });
    if (page === 'feedback') { /* no tab current */ }
    top.appendChild(tabs);
    body.insertBefore(top, body.firstChild);
    var shell = el('div', 'shell'); main.parentNode.insertBefore(shell, main); shell.appendChild(main);
    var ai = el('aside', 'ai'); ai.id = 'ai'; ai.setAttribute('aria-label', 'AI helper'); shell.appendChild(ai);
    var t = el('div', 'toast'); t.id = 'toast'; t.setAttribute('role', 'status'); body.appendChild(t);
    var ft = el('p', 'hint', ''); ft.style.cssText = 'text-align:center;padding:0 16px 12px';
    ft.innerHTML = 'Mock screens v1: fake data, no sound. <a href="feedback.html">Tell us what you think</a>';
    main.appendChild(ft);

    $$('.seg [data-m]').forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-m')); if (window.mockOnMode) window.mockOnMode(); }); });
    $('#whatchanges').addEventListener('click', function () {
      var p = $('#pop'), o = p.classList.toggle('open'); this.setAttribute('aria-expanded', o);
    });
    $('#themebtn').addEventListener('click', function () {
      var cur = doc.documentElement.getAttribute('data-theme');
      var dark = cur ? cur === 'dark' : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
      var nxt = dark ? 'light' : 'dark'; doc.documentElement.setAttribute('data-theme', nxt); store('udaw-theme', nxt);
    });
    var saved = store('udaw-theme'); if (saved === 'light' || saved === 'dark') doc.documentElement.setAttribute('data-theme', saved);
    var wide = window.matchMedia('(min-width:1000px)');
    function aiToggle() {
      if (wide.matches) { var n = shell.classList.toggle('noai'); $('#aibtn').setAttribute('aria-expanded', !n); }
      else { var o = ai.classList.toggle('open'); $('#aibtn').setAttribute('aria-expanded', o); }
    }
    $('#aibtn').addEventListener('click', aiToggle);
    $('#aibtn').setAttribute('aria-expanded', wide.matches ? 'true' : 'false');
    setMode(MODE);
    buildAI(ai);
  }

  /* ---------- AI helper ---------- */
  var SUGG = {
    start: { ask: 'Make me a chill lo-fi start at 82 BPM', say: 'I can set the style to Lo-fi, tempo 82, key A minor, and load a dusty drum kit and a soft keys sound. Only a basic drum beat, no melody.', label: 'Fill in my start choices' },
    song: { ask: 'The chorus feels short', say: 'The Chorus part is 4 bars and the Verse is 8. I could add a second Chorus after the Bridge (bars 13–16). It would repeat what you already made.', label: 'Add a second Chorus at bar 13' },
    beats: { ask: 'Make the hats less stiff', say: 'I can add a few quiet off-beat hi-hat steps (shown dashed). Your own steps stay as they are.', label: 'Add 4 soft hi-hat steps' },
    roll: { ask: 'Does the melody fit the key?', say: 'All notes are in A minor. I could add a short answer phrase in the last two beats (dashed), staying in the scale.', label: 'Add a 2-note answer phrase' },
    mixer: { ask: 'The bass is too loud', say: 'Bass sits about 4 dB above the Keys. I could lower Bass to 60%.', label: 'Lower Bass to 60%' },
    feedback: { ask: 'What is this page?', say: 'This is where you tell us what you like. Nothing here changes a song.', label: null }
  };
  var aiState = 'idle'; // idle | trying | kept
  function buildAI(ai) {
    var s = SUGG[page] || SUGG.start;
    var h = '<h2>✨ Helper <span class="badge">asks, never decides</span></h2>' +
      '<div class="ai-msg">Ask me in your own words. I only suggest. Nothing changes until you say <b>keep</b>.</div>' +
      '<form class="ai-ask" id="aiform"><input type="text" id="aiq" aria-label="Ask the helper" placeholder="e.g. ' + s.ask + '"><button class="primary" type="submit">Ask</button></form>' +
      '<div class="chips" id="aichips"><button type="button" class="chip" data-q="' + s.ask + '">' + s.ask + '</button>' +
      '<button type="button" class="chip" data-q="Explain this screen">Explain this screen</button></div>' +
      '<div id="aiout"></div>' +
      '<p class="ai-never">The helper never picks creative choices for you (what to write, which sound). It can point out, offer and explain.</p>';
    ai.innerHTML = h;
    function show(q) {
      var out = $('#aiout'); if (aiState === 'trying' && window.mockHooks && window.mockHooks.undo) window.mockHooks.undo(); aiState = 'idle';
      if (/explain/i.test(q) || !s.label) {
        out.innerHTML = '<div class="ai-msg"><b>You:</b> ' + esc(q) + '</div><div class="ai-msg">' + explain() + '</div>'; return;
      }
      out.innerHTML = '<div class="ai-msg"><b>You:</b> ' + esc(q) + '</div><div class="ai-msg">' + s.say + '</div>' +
        '<div class="sugg" id="sugg"><b>Suggestion:</b> ' + s.label + '<div class="row">' +
        '<div class="ab" role="group" aria-label="Hear before or after"><button type="button" id="hb">Before</button><button type="button" id="ha">After</button></div>' +
        '<button type="button" class="primary" id="try">Try it</button><button type="button" id="keep">Keep</button><button type="button" id="undo">Undo</button></div>' +
        '<p class="hint" id="aistat">Not applied yet.</p></div>';
      $('#try').onclick = function () { aiState = 'trying'; stat('Trying it (shown dashed). Press Keep to make it real or Undo.'); if (window.mockHooks && window.mockHooks.try) window.mockHooks.try(); };
      $('#keep').onclick = function () { if (aiState !== 'trying') { stat('Press Try it first, so you see it before it counts.'); return; } aiState = 'kept'; $('#sugg').classList.add('kept'); stat('Kept. You said yes, so it is now part of your song. Undo still works.'); if (window.mockHooks && window.mockHooks.keep) window.mockHooks.keep(); };
      $('#undo').onclick = function () { if (aiState === 'idle') { stat('Nothing to undo.'); return; } aiState = 'idle'; $('#sugg').classList.remove('kept'); stat('Undone. Your song is as it was.'); if (window.mockHooks && window.mockHooks.undo) window.mockHooks.undo(); };
      $('#hb').onclick = function () { notInMock('playing the before sound'); };
      $('#ha').onclick = function () { notInMock('playing the after sound'); };
    }
    function stat(t) { var e = $('#aistat'); if (e) e.textContent = t; }
    $('#aiform').addEventListener('submit', function (e) { e.preventDefault(); show($('#aiq').value || s.ask); });
    $$('#aichips .chip').forEach(function (c) { c.addEventListener('click', function () { show(c.getAttribute('data-q')); }); });
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function explain() {
    return ({
      start: 'Pick a style, tempo and key and I load sounds and a basic drum beat. Nothing more. Or start blank.',
      song: 'Each row is a track. Blocks are parts of your song placed in time. Tap Add part to put one in.',
      beats: 'Each row is a drum sound, each square is a moment in the bar. Tap a square to turn the sound on there.',
      roll: 'Each row is a pitch, left to right is time. Tap to place a note; the bars below set how hard it is played.',
      mixer: 'One strip per track. Level is loudness, pan is left/right. Tone and space are the two simple knobs.',
      feedback: 'Tell us what you like or not. Sends nothing until you press the button.'
    })[page];
  }

  /* ---------- per-page behaviour ---------- */
  var P = {};
  P.start = function () {
    var chosen = { style: 'Lo-fi', tempo: 82, key: 'A minor' };
    function sum() { $('#sum').textContent = chosen.style + ' · ' + chosen.tempo + ' BPM · ' + chosen.key; }
    $$('[data-style]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-style]').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); chosen.style = b.getAttribute('data-style'); sum(); }); });
    $$('[data-key]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-key]').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); chosen.key = b.getAttribute('data-key'); sum(); }); });
    $('#tempo').addEventListener('input', function () { chosen.tempo = this.value; $('#tempov').textContent = this.value; sum(); });
    sum();
    window.mockHooks = { try: function () { $$('[data-style]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-style') === 'Lo-fi'); }); $('#tempo').value = 82; $('#tempov').textContent = 82; chosen = { style: 'Lo-fi', tempo: 82, key: 'A minor' }; sum(); }, keep: function () {}, undo: function () {} };
  };

  P.song = function () {
    var tracks = [['Drums', 'Beat maker', 'c2'], ['Bass', 'Notes', 'c3'], ['Keys', 'Notes', 'c1'], ['Melody', 'Notes', 'c4']];
    var parts = [[0, 0, 4, 'Intro'], [0, 4, 8, 'Verse'], [0, 12, 4, 'Chorus'], [1, 4, 8, 'Bass line'], [1, 12, 4, 'Bass chorus'], [2, 0, 8, 'Soft keys'], [2, 12, 4, 'Keys'], [3, 8, 4, 'Melody A']];
    var sel = null, ghost = null;
    var tl = $('#tl-in'); var head = el('div', 'tl-head', '<div></div>');
    for (var i = 1; i <= 16; i++) head.appendChild(el('div', '', i));
    tl.appendChild(head);
    var rows = tracks.map(function (t, ti) {
      var r = el('div', 'tl-row'); r.appendChild(el('div', 'tl-name', t[0] + '<small>' + t[1] + '</small>'));
      for (var c = 0; c < 16; c++) r.appendChild(el('div', 'tl-cell'));
      tl.appendChild(r); return r;
    });
    function place(r, p, cls) {
      var b = el('button', 'part ' + (cls || ''), p[3]); b.type = 'button';
      b.style.left = 'calc(120px + (100% - 120px) * ' + p[1] + ' / 16 + 2px)';
      b.style.width = 'calc((100% - 120px) * ' + p[2] + ' / 16 - 4px)';
      r.appendChild(b); return b;
    }
    parts.forEach(function (p) {
      var b = place(rows[p[0]], p, tracks[p[0]][2]);
      b.addEventListener('click', function () { $$('.part', tl).forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); sel = p; $('#selinfo').textContent = 'Selected: ' + p[3] + ' (bars ' + (p[1] + 1) + '–' + (p[1] + p[2]) + '). Double-tap to open it.'; });
      b.addEventListener('dblclick', function () { location.href = p[0] === 0 ? 'beats.html' : 'roll.html'; });
    });
    var ph = el('div', 'playhead'); tl.appendChild(ph);
    var playing = false, pos = 0, timer;
    function tick() { pos = (pos + 0.25) % 16; ph.style.left = 'calc(120px + (100% - 120px) * ' + pos + ' / 16)'; $('#clock').textContent = 'Bar ' + (Math.floor(pos) + 1) + '.' + (Math.floor((pos % 1) * 4) + 1); }
    $('#play').addEventListener('click', function () {
      playing = !playing; this.textContent = playing ? '❚❚ Pause' : '▶ Play'; ph.style.display = playing ? 'block' : 'none';
      clearInterval(timer); if (playing) { timer = setInterval(tick, 250); notInMock('sound (the bar only moves)'); }
    });
    $('#stop').addEventListener('click', function () { playing = false; clearInterval(timer); pos = 0; ph.style.display = 'none'; $('#play').textContent = '▶ Play'; $('#clock').textContent = 'Bar 1.1'; });
    var added = 0;
    $('#addpart').addEventListener('click', function () {
      var names = ['Bridge', 'Outro', 'Fill']; var nm = names[added % 3]; added++;
      var p = [3, 12, 4, nm]; var b = place(rows[3], p, 'c4'); b.addEventListener('click', function () { notInMock('opening a part you just added'); });
      toast('Added "' + nm + '" to Melody at bar 13. Fake part, no sound.');
    });
    $('#bpm').addEventListener('click', function () { notInMock('changing tempo here'); });
    var keptPart = null;
    window.mockHooks = {
      try: function () { if (ghost) return; ghost = place(rows[3], [3, 12, 4, 'Chorus (2nd)'], 'ghost'); },
      keep: function () { if (ghost) { ghost.classList.remove('ghost'); ghost.classList.add('c4'); keptPart = ghost; ghost = null; } },
      undo: function () { if (ghost) { ghost.remove(); ghost = null; } if (keptPart) { keptPart.remove(); keptPart = null; } }
    };
  };

  P.beats = function () {
    var drums = [['Kick', [0, 4, 8, 12]], ['Snare', [4, 12]], ['Hi-hat', [0, 2, 4, 6, 8, 10, 12, 14]], ['Clap', [12]]];
    var host = $('#drums'), ghosts = [];
    var pattern = {};
    drums.forEach(function (d) {
      var w = el('div', 'drum'); w.innerHTML = '<div class="drum-name">' + d[0] + ' <span class="pro-only hint">sample: ' + d[0].toLowerCase() + '_01 · vol 80%</span></div>';
      var g = el('div', 'steps'); pattern[d[0]] = [];
      for (var i = 0; i < 16; i++) {
        var b = el('button', 'step' + (Math.floor(i / 4) % 2 === 0 ? ' g' : '') + (d[1].indexOf(i) > -1 ? ' on' : '')); b.type = 'button';
        b.setAttribute('aria-label', d[0] + ' step ' + (i + 1)); b.setAttribute('aria-pressed', d[1].indexOf(i) > -1);
        b.addEventListener('click', function () { var on = this.classList.toggle('on'); this.setAttribute('aria-pressed', on); this.classList.remove('ghost'); });
        g.appendChild(b); pattern[d[0]].push(b);
      }
      w.appendChild(g); host.appendChild(w);
    });
    var playing = false, t, pos = 0;
    $('#bplay').addEventListener('click', function () {
      playing = !playing; this.textContent = playing ? '❚❚ Pause' : '▶ Play';
      clearInterval(t); $$('.step.now').forEach(function (x) { x.classList.remove('now'); });
      if (playing) { notInMock('sound (the lights only move)'); t = setInterval(function () { $$('.step.now').forEach(function (x) { x.classList.remove('now'); }); Object.keys(pattern).forEach(function (k) { pattern[k][pos].classList.add('now'); }); pos = (pos + 1) % 16; }, 180); }
    });
    $$('[data-pat]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-pat]').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); toast('Switched to ' + b.textContent + '. Fake: same steps shown.'); }); });
    $('#addpat').addEventListener('click', function () { toast('New empty beat added (fake).'); });
    var sw = $('#swing'); if (sw) sw.addEventListener('input', function () { $('#swingv').textContent = this.value + '%'; });
    var keptSteps = [];
    window.mockHooks = {
      try: function () { if (ghosts.length) return; [1, 5, 9, 13].forEach(function (i) { var b = pattern['Hi-hat'][i]; if (!b.classList.contains('on')) { b.classList.add('ghost'); ghosts.push(b); } }); },
      keep: function () { keptSteps = ghosts; ghosts = []; keptSteps.forEach(function (b) { b.classList.remove('ghost'); b.classList.add('on'); }); },
      undo: function () { ghosts.forEach(function (b) { b.classList.remove('ghost'); }); ghosts = []; keptSteps.forEach(function (b) { b.classList.remove('on'); }); keptSteps = []; }
    };
  };

  P.roll = function () {
    var names = ['C5', 'B4', 'A#4', 'A4', 'G#4', 'G4', 'F#4', 'F4', 'E4', 'D#4', 'D4', 'C#4', 'C4'];
    var black = { 'A#4': 1, 'G#4': 1, 'F#4': 1, 'D#4': 1, 'C#4': 1 };
    var scales = { 'A minor': ['A', 'B', 'C', 'D', 'E', 'F', 'G'], 'C major': ['C', 'D', 'E', 'F', 'G', 'A', 'B'], 'D minor': ['D', 'E', 'F', 'G', 'A', 'A#', 'C'] };
    var scale = 'A minor', len = 2, notes = [], ghostN = [];
    var vel = [];
    var roll = $('#roll'), velrow = $('#vel');
    function inScale(n) { return scales[scale].indexOf(n.replace(/\d/, '')) > -1; }
    function render() {
      roll.innerHTML = ''; velrow.innerHTML = '<span>Hardness</span>';
      names.forEach(function (n, r) {
        roll.appendChild(el('div', 'key' + (black[n] ? ' blk' : ''), n));
        for (var c = 0; c < 16; c++) {
          var cell = el('button', 'rc' + (c % 4 === 0 ? ' beat' : '') + (inScale(n) ? ' insc' : '')); cell.type = 'button';
          cell.setAttribute('aria-label', n + ' step ' + (c + 1)); cell.setAttribute('data-r', r); cell.setAttribute('data-c', c);
          cell.addEventListener('click', onCell); roll.appendChild(cell);
        }
      });
      draw(notes, ''); draw(ghostN, 'ghost');
      for (var c = 0; c < 16; c++) {
        var has = notes.concat(ghostN).filter(function (x) { return x.c === c; })[0];
        var b = el('button', '', '<i style="height:' + (has ? (vel[c] || 80) : 0) + '%"></i>'); b.type = 'button'; b.setAttribute('aria-label', 'Hardness step ' + (c + 1));
        (function (c, has) { b.addEventListener('click', function () { if (!has) { toast('Place a note here first.'); return; } var o = [30, 55, 80, 100]; var cur = vel[c] || 80; vel[c] = o[(o.indexOf(cur) + 1) % 4]; render(); }); })(c, has);
        velrow.appendChild(b);
      }
    }
    function draw(list, cls) {
      list.forEach(function (n) {
        var cell = $('.rc[data-r="' + n.r + '"][data-c="' + n.c + '"]', roll); if (!cell) return;
        var d = el('div', 'note ' + cls); d.style.width = 'calc(' + (100 * n.l) + '% + ' + (n.l - 1) + 'px - 4px)'; cell.appendChild(d);
      });
    }
    function onCell() {
      var r = +this.getAttribute('data-r'), c = +this.getAttribute('data-c');
      var i = -1; notes.forEach(function (n, k) { if (n.r === r && c >= n.c && c < n.c + n.l) i = k; });
      if (i > -1) notes.splice(i, 1); else notes.push({ r: r, c: c, l: Math.min(len, 16 - c) });
      render();
    }
    $$('[data-len]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-len]').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); len = +b.getAttribute('data-len'); }); });
    $('#scale').addEventListener('change', function () { scale = this.value; render(); });
    notes = [{ r: 3, c: 0, l: 2 }, { r: 5, c: 2, l: 2 }, { r: 8, c: 4, l: 4 }, { r: 5, c: 8, l: 2 }, { r: 3, c: 10, l: 2 }, { r: 7, c: 12, l: 2 }];
    vel = [100, 0, 80, 0, 100, 0, 0, 0, 55, 0, 80, 0, 80, 0, 0, 0];
    render();
    var keptN = [];
    window.mockHooks = {
      try: function () { ghostN = [{ r: 5, c: 14, l: 1 }, { r: 3, c: 15, l: 1 }]; render(); },
      keep: function () { keptN = ghostN; notes = notes.concat(ghostN); ghostN = []; render(); },
      undo: function () { notes = notes.filter(function (n) { return keptN.indexOf(n) < 0; }); keptN = []; ghostN = []; render(); }
    };
    window.mockOnMode = function () { };
  };

  P.mixer = function () {
    var T = [['Drums', 80, 0, 50, 30], ['Bass', 85, -10, 40, 20], ['Keys', 60, 20, 55, 45], ['Melody', 65, 10, 50, 60], ['Master', 75, 0, 50, 0]];
    var host = $('#strips'), faders = {};
    T.forEach(function (t, i) {
      var s = el('div', 'strip'); var m = t[0] === 'Master';
      s.innerHTML = '<h3>' + t[0] + '<span class="meter pro-only" style="width:48px"><i style="width:' + (40 + i * 10) + '%"></i></span></h3>' +
        '<div><div class="lab2"><span>Level</span><b class="lv">' + t[1] + '</b></div><input class="fader" type="range" min="0" max="100" value="' + t[1] + '" aria-label="' + t[0] + ' level"></div>' +
        '<div><div class="lab2"><span>Pan</span><b>' + (t[2] === 0 ? 'centre' : (t[2] < 0 ? 'L' + (-t[2]) : 'R' + t[2])) + '</b></div><input type="range" min="-100" max="100" value="' + t[2] + '" aria-label="' + t[0] + ' pan"></div>' +
        (m ? '' : '<div class="ms"><button class="m" type="button" aria-pressed="false">Mute</button><button class="s pro-only" type="button" aria-pressed="false">Solo</button></div>') +
        (m ? '' : '<div><div class="lab2"><span>Tone</span><b>' + t[3] + '</b></div><input type="range" min="0" max="100" value="' + t[3] + '" aria-label="' + t[0] + ' tone"></div>' +
        '<div><div class="lab2"><span>Space</span><b>' + t[4] + '</b></div><input type="range" min="0" max="100" value="' + t[4] + '" aria-label="' + t[0] + ' space"></div>') +
        '<div class="pro-only"><div class="lab2"><span>EQ low / mid / high</span></div><input type="range" min="-12" max="12" value="0" aria-label="EQ low"><input type="range" min="-12" max="12" value="0" aria-label="EQ mid"><input type="range" min="-12" max="12" value="0" aria-label="EQ high">' +
        '<div class="lab2"><span>Send to Space bus</span></div><input type="range" min="0" max="100" value="' + t[4] + '" aria-label="send">' +
        '<div class="lab2"><span>Effects</span></div><ul class="fx"><li><span>' + (i % 2 ? 'Warm squash (compressor)' : 'Tidy (clean-up EQ)') + '</span><button type="button" class="fxb" aria-label="remove effect">×</button></li>' +
        '<li><span>' + (i === 2 ? 'Wobble (chorus)' : 'Room (reverb)') + '</span><button type="button" class="fxb" aria-label="remove effect">×</button></li></ul><button type="button" class="fxadd" style="width:100%">+ Effect</button>' +
        '<div class="lab2"><span>Output</span><select aria-label="output"><option>Master</option><option>Drum group</option></select></div></div>';
      host.appendChild(s); faders[t[0]] = $('.fader', s);
      $('.fader', s).addEventListener('input', function () { $('.lv', s).textContent = this.value; });
      $$('.ms button', s).forEach(function (b) { b.addEventListener('click', function () { var on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on); }); });
      $$('.fxb', s).forEach(function (b) { b.addEventListener('click', function () { b.closest('li').remove(); }); });
      var fa = $('.fxadd', s); if (fa) fa.addEventListener('click', function () { notInMock('choosing an effect'); });
    });
    var before = 85;
    window.mockHooks = {
      try: function () { before = faders.Bass.value; faders.Bass.value = 60; faders.Bass.dispatchEvent(new Event('input')); faders.Bass.closest('.strip').classList.add('hl'); },
      keep: function () { faders.Bass.closest('.strip').classList.remove('hl'); },
      undo: function () { faders.Bass.value = before; faders.Bass.dispatchEvent(new Event('input')); faders.Bass.closest('.strip').classList.remove('hl'); }
    };
  };

  P.feedback = function () {
    var SCREENS = [['start', 'Start (new song)'], ['song', 'Song view'], ['beats', 'Beat grid'], ['roll', 'Piano roll (Notes)'], ['mixer', 'Mixer'], ['helper', 'AI helper panel'], ['mode', 'Simple / Pro switch']];
    var data = {}; try { data = JSON.parse(store('udaw-fb') || '{}'); } catch (e) { data = {}; }
    var host = $('#fbhost');
    SCREENS.forEach(function (s) {
      var d = data[s[0]] || {}; var w = el('div', 'card fb');
      w.innerHTML = '<h2>' + s[1] + '</h2><div class="three" role="group" aria-label="' + s[1] + '"><button type="button" data-v="like">👍 Like</button><button type="button" data-v="not sure">🤔 Not sure</button><button type="button" data-v="dislike">👎 Dislike</button></div>' +
        '<label class="hint" for="t-' + s[0] + '">What would you change? (optional)</label><textarea id="t-' + s[0] + '"></textarea>';
      host.appendChild(w);
      var ta = $('textarea', w); ta.value = d.t || '';
      $$('[data-v]', w).forEach(function (b) {
        if (d.v === b.getAttribute('data-v')) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
        b.addEventListener('click', function () { $$('[data-v]', w).forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); (data[s[0]] = data[s[0]] || {}).v = b.getAttribute('data-v'); save(); });
      });
      ta.addEventListener('input', function () { (data[s[0]] = data[s[0]] || {}).t = ta.value; save(); });
    });
    function save() { store('udaw-fb', JSON.stringify(data)); }
    function build() {
      var lines = ['Answers: DAW mock screens v1', ''];
      SCREENS.forEach(function (s) { var d = data[s[0]] || {}; lines.push('- ' + s[1] + ': ' + (d.v || 'no answer') + (d.t ? ' — ' + d.t.replace(/\n+/g, ' ') : '')); });
      var gen = $('#general').value.trim(); if (gen) { lines.push('', 'Anything else: ' + gen); }
      return lines.join('\n');
    }
    function refresh() {
      var b = build();
      $('#sendlink').href = 'https://github.com/theanirudhsethi/fl-copilot/issues/new?title=' + encodeURIComponent('Answers: DAW mock screens v1') + '&body=' + encodeURIComponent(b);
      $('#preview').textContent = b;
    }
    host.addEventListener('click', refresh); host.addEventListener('input', refresh); $('#general').addEventListener('input', refresh);
    $('#sendlink').addEventListener('click', refresh);
    refresh();
  };

  doc.addEventListener('DOMContentLoaded', function () {
    buildChrome();
    if (P[page]) P[page]();
  });
})();
