/* Elias Spirit — Prognose 2027 · audio + seal intro */
(function () {
  'use strict';
  var SYN = ('speechSynthesis' in window);
  var AC = null;
  function actx() {
    if (AC) return AC;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { AC = new C(); } catch (e) { AC = null; }
    return AC;
  }
  function whoosh() {
    var c = actx(); if (!c) return;
    if (c.state === 'suspended') c.resume();
    var d = 1.5, n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), ch = b.getChannelData(0), i;
    for (i = 0; i < n; i++) { var t = i / n; ch[i] = (Math.random() * 2 - 1) * Math.pow(t, .75) * (1 - t * .1); }
    var s = c.createBufferSource(); s.buffer = b;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.0;
    f.frequency.setValueAtTime(300, c.currentTime);
    f.frequency.exponentialRampToValueAtTime(2700, c.currentTime + d * .85);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.14, c.currentTime + .32);
    g.gain.exponentialRampToValueAtTime(0.0006, c.currentTime + d);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start();
  }
  function thud() {
    var c = actx(); if (!c) return;
    var t0 = c.currentTime;
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(112, t0);
    o.frequency.exponentialRampToValueAtTime(40, t0 + .26);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.46, t0 + .012);
    g.gain.exponentialRampToValueAtTime(0.0006, t0 + .46);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + .52);
    var n = Math.floor(c.sampleRate * .1), b = c.createBuffer(1, n, c.sampleRate), ch = b.getChannelData(0), i;
    for (i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var s = c.createBufferSource(); s.buffer = b;
    var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500;
    var g2 = c.createGain(); g2.gain.value = .2;
    s.connect(f); f.connect(g2); g2.connect(c.destination); s.start(t0);
  }
  function scratch() {
    var c = actx(); if (!c) return;
    var d = 1.35, n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), ch = b.getChannelData(0), i;
    for (i = 0; i < n; i++) {
      var t = i / n;
      ch[i] = (Math.random() * 2 - 1) * (0.35 + 0.65 * Math.abs(Math.sin(t * 26))) * Math.pow(Math.min(1, t * 6), .6) * (1 - Math.pow(t, 8));
    }
    var s = c.createBufferSource(); s.buffer = b;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(2600, c.currentTime);
    f.frequency.linearRampToValueAtTime(4200, c.currentTime + d * .8);
    var g = c.createGain(); g.gain.value = .085;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start();
  }
  function pickVoice(lang) {
    if (!SYN) return null;
    var vs = window.speechSynthesis.getVoices() || [], best = null, bs = -1, i;
    var GOOD = ['natural', 'neural', 'enhanced', 'premium', 'siri', 'google', 'microsoft', 'maged', 'maryam', 'hoda', 'naayf', 'zeina', 'salma', 'laila', 'amina', 'omar', 'hala', 'anna', 'petra', 'markus', 'katja', 'conrad', 'vicki', 'samantha', 'daniel', 'alex', 'serena', 'karen', 'moira', 'tessa', 'helena', 'yuna'];
    var BAD = ['compact', 'eloquence', 'espeak', 'pico', 'festival', 'bells', 'albert', 'zarvox', 'trinoid', 'whisper', 'bahh', 'boing', 'bubbles', 'cellos', 'deranged', 'hysterical', 'organ', 'superstar', 'wobble', 'jester', 'ralph', 'fred', 'kathy', 'grandma', 'grandpa', 'rocko', 'shelley', 'junior', 'pipe'];
    for (i = 0; i < vs.length; i++) {
      var v = vs[i], n = ((v.name || '') + ' ' + (v.voiceURI || '')).toLowerCase(), l = (v.lang || '').toLowerCase();
      if (l.indexOf(lang) !== 0) continue;
      var sc = 10;
      if (l.indexOf(lang + '-') === 0) sc += 2;
      for (var g = 0; g < GOOD.length; g++) if (n.indexOf(GOOD[g]) > -1) sc += 7;
      for (var b = 0; b < BAD.length; b++) if (n.indexOf(BAD[b]) > -1) sc -= 25;
      if (v.localService) sc += 3;
      if (v.default) sc += 1;
      if (sc > bs) { bs = sc; best = v; }
    }
    return best;
  }
  function speak(text, lang, onend) {
    if (!SYN) { if (onend) setTimeout(onend, 400); return; }
    var tries = 0;
    (function attempt() {
      var vs = window.speechSynthesis.getVoices() || [];
      if (!vs.length && tries < 6) { tries++; setTimeout(attempt, 150); return; }
      if (!vs.length) { if (onend) setTimeout(onend, 900); return; }
      var u = new SpeechSynthesisUtterance(text);
      var v = pickVoice(lang);
      if (v) u.voice = v;
      u.lang = v ? v.lang : (lang === 'ar' ? 'ar-SA' : (lang === 'en' ? 'en-US' : 'de-DE'));
      u.rate = .93; u.pitch = 1; u.volume = 1;
      var done = false;
      u.onend = function () { if (done) return; done = true; if (onend) onend(); };
      u.onerror = function () { if (done) return; done = true; if (onend) onend(); };
      window.speechSynthesis.speak(u);
    })();
  }
  window.ES = { speak: speak, whoosh: whoosh, thud: thud, scratch: scratch, syn: SYN };

  /* ---------- content page reader ---------- */
  var btn = document.getElementById('listenBtn');
  if (btn && SYN) {
    var lang = btn.getAttribute('data-lang') || 'ar';
    var lbl = btn.querySelector('.lb');
    var L = {
      ar: ['استمع للتوقعات', 'إيقاف مؤقت', 'متابعة'],
      en: ['Listen', 'Pause', 'Resume'],
      de: ['Anhören', 'Pause', 'Weiter']
    }[lang] || ['Listen', 'Pause', 'Resume'];
    var state = 'idle';
    function collect() {
      var out = [], i, n, txt;
      var h = document.querySelector('.cover h1');
      if (h) {
        n = h.cloneNode(true); var ys = n.querySelector('.yr');
        txt = n.textContent.replace(/\s+/g, ' ').trim();
        if (txt) out.push(txt);
      }
      var sub = document.querySelector('.cover .sub');
      if (sub) out.push(sub.textContent.replace(/\s+/g, ' ').trim());
      var blocks = document.querySelectorAll('.post-inner article .blk');
      for (i = 0; i < blocks.length; i++) {
        var hs = blocks[i].querySelector('h2');
        if (hs) {
          var c = hs.cloneNode(true), sp = c.querySelector('.n');
          if (sp) sp.parentNode.removeChild(sp);
          out.push(c.textContent.replace(/\s+/g, ' ').trim());
        }
        var ps = blocks[i].querySelectorAll('p');
        for (var j = 0; j < ps.length; j++) out.push(ps[j].textContent.replace(/\s+/g, ' ').trim());
      }
      return out.join('. ').replace(/\.(\s*\.)+/g, '.').replace(/\s+/g, ' ').trim();
    }
    function chunk(text) {
      var parts = text.match(/[^.!?؟\n]+[.!?؟]*/g) || [text], out = [], cur = '';
      for (var i = 0; i < parts.length; i++) {
        var s = parts[i].trim();
        if (!s) continue;
        if ((cur + ' ' + s).length > 190) { if (cur) out.push(cur); cur = s; }
        else cur = cur ? cur + ' ' + s : s;
      }
      if (cur) out.push(cur);
      return out;
    }
    function setLabel(t) { if (lbl) lbl.textContent = t; }
    function stopAll() {
      window.speechSynthesis.cancel();
      state = 'idle'; btn.classList.remove('on'); setLabel(L[0]);
    }
    function start() {
      var text = collect();
      if (!text) return;
      window.speechSynthesis.cancel();
      var chunks = chunk(text);
      for (var i = 0; i < chunks.length; i++) {
        var u = new SpeechSynthesisUtterance(chunks[i]);
        var v = pickVoice(lang);
        if (v) u.voice = v;
        u.lang = v ? v.lang : (lang === 'ar' ? 'ar-SA' : (lang === 'en' ? 'en-US' : 'de-DE'));
        u.rate = .93;
        if (i === chunks.length - 1) u.onend = function () { state = 'idle'; btn.classList.remove('on'); setLabel(L[0]); };
        window.speechSynthesis.speak(u);
      }
      state = 'playing'; btn.classList.add('on'); setLabel(L[1]);
    }
    btn.addEventListener('click', function () {
      if (state === 'idle') { start(); return; }
      if (state === 'playing') { window.speechSynthesis.pause(); state = 'paused'; btn.classList.remove('on'); setLabel(L[2]); return; }
      window.speechSynthesis.resume(); state = 'playing'; btn.classList.add('on'); setLabel(L[1]);
    });
    window.addEventListener('pagehide', stopAll);
  } else if (btn) {
    btn.style.display = 'none';
  }

  /* ---------- gate seal intro ---------- */
  var intro = document.getElementById('intro');
  if (intro) {
    var WELCOME = {
      ar: 'أهلاً بك في توقعات إلياس سبيريت لسنة ألفين وسبعة وعشرين. إذا بدك تسمع التوقعات، اضغط على لغتك.',
      en: 'Welcome to the 2027 predictions of Elias Spirit. If you want to hear the predictions, choose your language.',
      de: 'Willkommen bei den Prognosen 2027 von Elias Spirit. Wenn du die Vorhersagen hören möchtest, wähle deine Sprache.'
    };
    var GUIDE = [
      ['اذا بدك تسمع التوقعات، اضغط على لغتك.', 'ar'],
      ['If you want to hear the predictions, choose your language.', 'en'],
      ['Wenn du die Vorhersagen hören möchtest, wähle deine Sprache.', 'de']
    ];
    var busy = false, timer = null;
    function drawSignature(dur) {
      var svg = intro.querySelector('.sigsvg'); if (!svg) return;
      var rect = svg.querySelector('.sdraw'), pen = svg.querySelector('.qpen'), rot = svg.querySelector('.qpenrot');
      if (!rect || !pen) return;
      var P = [[44,98],[50,74],[58,56],[66,50],[72,60],[64,82],[54,100],[64,104],[74,92],[82,78],[90,72],[98,84],[106,96],[114,88],[122,74],[130,70],[138,82],[146,94],[154,96],[162,84],[170,70],[178,64],[186,76],[194,88],[202,96],[210,92],[218,78],[226,66],[234,62],[242,74],[250,86],[258,96],[266,90],[274,76],[282,68],[290,80],[298,92],[306,96],[314,88],[322,74],[330,66],[338,78],[346,90],[354,96],[362,90],[370,78],[378,72],[386,84],[396,92]];
      var CUM = [0], T = 0, i;
      for (i = 1; i < P.length; i++) {
        var dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1];
        T += Math.sqrt(dx * dx + dy * dy); CUM.push(T);
      }
      pen.setAttribute('opacity', '1');
      var start = null;
      function frame(ts) {
        if (start === null) start = ts;
        var t = Math.min(1, (ts - start) / dur);
        var e = t < .5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        var d = e * T, k = 0;
        while (k < CUM.length - 2 && CUM[k + 1] < d) k++;
        var seg = (CUM[k + 1] - CUM[k]) || 1, f = (d - CUM[k]) / seg;
        var x = P[k][0] + (P[k + 1][0] - P[k][0]) * f;
        var y = P[k][1] + (P[k + 1][1] - P[k][1]) * f;
        pen.setAttribute('transform', 'translate(' + x.toFixed(2) + ',' + y.toFixed(2) + ')');
        rot.setAttribute('transform', 'rotate(' + (15 + 7 * Math.sin(t * 15)).toFixed(1) + ')');
        rect.setAttribute('width', (x + 70).toFixed(1));
        if (t < 1) requestAnimationFrame(frame);
        else setTimeout(function () { pen.setAttribute('opacity', '0'); }, 150);
      }
      requestAnimationFrame(frame);
    }
    function run(lang, href) {
      if (busy) return; busy = true; pending = href;
      window.speechSynthesis && window.speechSynthesis.cancel();
      intro.classList.add('on');
      requestAnimationFrame(function () { intro.classList.add('spin'); });
      whoosh();
      setTimeout(function () { intro.classList.add('press'); thud(); }, 1480);
      setTimeout(function () { intro.classList.add('signing'); scratch(); drawSignature(1750); }, 1900);
      setTimeout(function () { intro.classList.add('showtxt'); }, 3220);
      var go = function () { window.location.href = href; };
      setTimeout(function () { speak(WELCOME[lang] || WELCOME.en, lang, go); }, 3400);
      timer = setTimeout(go, GO ? 7000 : 14000);
    }
    var pending = null;
    var skip = document.getElementById('introSkip');
    if (skip) skip.addEventListener('click', function () { if (pending) window.location.href = pending; });
    var links = document.querySelectorAll('.lang');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function (ev) {
        ev.preventDefault();
        run(this.getAttribute('data-l') || 'ar', this.getAttribute('href'));
      });
    }
    var GO = (function () { var m = /[?&]go=(ar|en|de)/.exec(window.location.search); return m ? m[1] : null; })();
    if (GO) {
      var target = null, q;
      for (q = 0; q < links.length; q++) if (links[q].getAttribute('data-l') === GO) target = links[q];
      if (target) {
        var gh = target.getAttribute('href');
        setTimeout(function () { run(GO, gh); }, 50);
        var unlocked = false;
        document.addEventListener('pointerdown', function () {
          if (unlocked) return; unlocked = true;
          var c = actx(); if (c && c.state === 'suspended') c.resume();
        }, { passive: true });
        setTimeout(function () {
          var c = actx();
          if (c && c.state === 'running') return;
          if (document.getElementById('soundPill')) return;
          var pill = document.createElement('button');
          pill.type = 'button'; pill.dir = 'ltr'; pill.id = 'soundPill';
          pill.textContent = 'اضغط للصوت · Tap for sound · Ton einschalten';
          pill.style.cssText = 'position:fixed;left:50%;bottom:1.9rem;transform:translateX(-50%);z-index:9400;padding:.72rem 1.35rem;border-radius:999px;border:1px solid rgba(217,185,106,.62);background:rgba(12,10,8,.92);color:#f6e7c4;font:500 .86rem/1 system-ui,-apple-system,sans-serif;letter-spacing:.02em;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.55)';
          document.body.appendChild(pill);
          pill.addEventListener('click', function () {
            var cc = actx(); if (cc && cc.state === 'suspended') cc.resume();
            window.speechSynthesis && window.speechSynthesis.cancel();
            speak(WELCOME[GO] || WELCOME.en, GO);
            pill.remove();
          });
          setTimeout(function () { if (pill.parentNode) pill.remove(); }, 8000);
        }, 700);
      }
    }
    var sb = document.getElementById('gateSound');
    if (sb) {
      sb.addEventListener('click', function () {
        if (!SYN) return;
        window.speechSynthesis.cancel();
        var k = 0;
        (function next() {
          if (k >= GUIDE.length) return;
          var g = GUIDE[k++];
          speak(g[0], g[1], function () { setTimeout(next, 260); });
        })();
      });
    }
    /* gentle autoplay of the trilingual guide, cancelled as soon as a language is chosen */
    window.addEventListener('load', function () {
      if (!SYN) return;
      setTimeout(function () {
        var v = window.speechSynthesis.getVoices() || [];
        if (!v.length) { window.speechSynthesis.onvoiceschanged = function () { }; }
        if (busy) return;
        var k = 0;
        (function next() {
          if (busy || k >= GUIDE.length) return;
          var g = GUIDE[k++];
          speak(g[0], g[1], function () { setTimeout(next, 280); });
        })();
      }, 1100);
    });
  }
})();
