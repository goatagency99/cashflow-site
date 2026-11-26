/* CashFlow — intrare printr-un bancomat: introduci un PIN de 4 cifre, bancomatul scoate o bancnotă de 100$ gravată CASHFLOW,
   care se rotește și te duce direct pe site. Se afișează o dată pe sesiune. */
(function () {
  'use strict';
  try { if (sessionStorage.getItem('cf-atm') === '1') return; } catch (_) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ro = ((navigator.language || 'ro').slice(0, 2).toLowerCase() === 'ro');
  var L = ro ? {
    brand: 'BANCOMAT', hello: 'BUN VENIT', ask: 'Introdu codul PIN din 4 cifre', hint: 'ORICE COD DIN 4 CIFRE FUNCȚIONEAZĂ',
    need: 'Codul are 4 cifre', welcome: 'BUN VENIT · CASHFLOW', pin1: 'Introdu codul', pin2: 'PIN din 4 cifre', ok: 'Cod acceptat', wait: 'Se retrage numerar…', clr: 'ȘTERGE', enter: 'ACCEPT', slot: 'RETRAGERE NUMERAR', skip: 'SARI PESTE'
  } : {
    brand: 'ATM', hello: 'WELCOME', ask: 'Enter your 4-digit PIN', hint: 'ANY 4-DIGIT CODE WORKS',
    need: 'The code has 4 digits', welcome: 'WELCOME · CASHFLOW', pin1: 'Enter your', pin2: '4-digit PIN', ok: 'PIN accepted', wait: 'Dispensing cash…', clr: 'CLEAR', enter: 'ENTER', slot: 'CASH DISPENSER', skip: 'SKIP'
  };

  /* ---------- bancnota: SVG vectorial, gravură cu linii fine ---------- */
  var uid = 0;
  function note() {
    var n = ++uid, g = 'g' + n, h = 'h' + n, r = 'r' + n, cl = 'c' + n;
    var rosette = '';
    for (var i = 1; i <= 9; i++) rosette += '<circle r="' + (i * 5.4) + '" fill="none" stroke="#2f5a3a" stroke-width=".55" opacity=".55"/>';
    var ticks = '';
    for (var k = 0; k < 120; k++) { var a = k * 3; ticks += '<line x1="0" y1="-52" x2="0" y2="-58" stroke="#2f5a3a" stroke-width=".5" opacity=".6" transform="rotate(' + a + ')"/>'; }
    var micro = ''; for (var m = 0; m < 6; m++) micro += 'CASHFLOW ';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 256" preserveAspectRatio="none">' +
      '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe3bd"/><stop offset=".5" stop-color="#a9cb97"/><stop offset="1" stop-color="#86b17a"/></linearGradient>' +
      '<pattern id="' + h + '" width="6" height="3.2" patternUnits="userSpaceOnUse"><path d="M0 1.6 Q1.5 0 3 1.6 T6 1.6" fill="none" stroke="#3d6b46" stroke-width=".5" opacity=".5"/></pattern>' +
      '<clipPath id="' + cl + '"><rect x="0" y="0" width="600" height="256" rx="8"/></clipPath>' +
      '<radialGradient id="' + r + '" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<g clip-path="url(#' + cl + ')"><rect width="600" height="256" fill="url(#' + g + ')"/><rect width="600" height="256" fill="url(#' + h + ')"/>' +
      '<rect width="600" height="256" fill="url(#' + r + ')"/>' +
      '<rect x="9" y="9" width="582" height="238" rx="5" fill="none" stroke="#2c5337" stroke-width="2.2"/><rect x="16" y="16" width="568" height="224" rx="3" fill="none" stroke="#2c5337" stroke-width=".8"/>' +
      '<g transform="translate(70 128)">' + rosette + '</g><g transform="translate(530 128)">' + rosette + '</g>' +
      '<g transform="translate(300 134)"><ellipse rx="86" ry="86" fill="#c5dcb4" stroke="#2c5337" stroke-width="2"/><g transform="scale(1.45 1.45)">' + ticks + '</g>' +
      '<circle r="72" fill="none" stroke="#2c5337" stroke-width="1"/><circle r="64" fill="#2c5337" opacity=".12"/>' +
      '<text y="12" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="58" fill="#24472e" letter-spacing="-2">CF</text>' +
      '<text y="38" text-anchor="middle" font-family="Georgia,serif" font-size="12" fill="#24472e" letter-spacing="4">CASHFLOW</text></g>' +
      '<text x="300" y="52" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="25" fill="#24472e" letter-spacing="5">THE CASHFLOW NOTE</text>' +
      '<text x="300" y="68" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="#24472e" letter-spacing="3">YOUR VISION. OUR STRATEGY.</text>' +
      '<text x="300" y="232" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="19" fill="#24472e" letter-spacing="6">ONE HUNDRED DOLLARS</text>' +
      '<text x="36" y="66" font-family="Georgia,serif" font-weight="700" font-size="44" fill="#24472e">100</text><text x="564" y="66" text-anchor="end" font-family="Georgia,serif" font-weight="700" font-size="44" fill="#24472e">100</text>' +
      '<text x="36" y="228" font-family="Georgia,serif" font-weight="700" font-size="44" fill="#24472e">100</text><text x="564" y="228" text-anchor="end" font-family="Georgia,serif" font-weight="700" font-size="44" fill="#24472e">100</text>' +
      '<text x="38" y="94" font-family="DM Mono,monospace" font-size="9" fill="#a3281f" letter-spacing="1">CF 04281973 A</text><text x="562" y="190" text-anchor="end" font-family="DM Mono,monospace" font-size="9" fill="#a3281f" letter-spacing="1">CF 04281973 A</text>' +
      '<text x="300" y="104" text-anchor="middle" font-family="DM Mono,monospace" font-size="5" fill="#2c5337" opacity=".0" ></text>' +
      '<text x="120" y="208" font-family="DM Mono,monospace" font-size="5.5" fill="#2c5337" opacity=".7" letter-spacing="1.2">' + micro + '</text>' +
      '<circle cx="86" cy="186" r="22" fill="none" stroke="#a3281f" stroke-width="1.6" opacity=".8"/><circle cx="86" cy="186" r="16" fill="none" stroke="#a3281f" stroke-width=".8" opacity=".8"/><text x="86" y="191" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="14" fill="#a3281f">CF</text>' +
      '</g></svg>';
  }
  function noteBack() {
    var lines = ''; for (var i = 0; i < 40; i++) lines += '<line x1="0" y1="' + (i * 6.5) + '" x2="600" y2="' + (i * 6.5 - 30) + '" stroke="#bfe0a8" stroke-width=".6" opacity=".35"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 256" preserveAspectRatio="none"><rect width="600" height="256" rx="8" fill="#2f5d3c"/>' + lines +
      '<rect x="12" y="12" width="576" height="232" rx="5" fill="none" stroke="#cfe3bd" stroke-width="2" opacity=".8"/>' +
      '<text x="300" y="150" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="104" fill="#e3f2d4" letter-spacing="-3">CashFlow</text>' +
      '<text x="300" y="196" text-anchor="middle" font-family="DM Mono,monospace" font-size="12" fill="#cfe3bd" letter-spacing="6">DON\'T CHANGE THE GAME, BE THE GAME</text></svg>';
  }

  /* ---------- markup ---------- */
  var root = document.createElement('div');
  root.id = 'atm-gate'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'CashFlow ATM'); root.setAttribute('data-i18n-skip', '');
  var keys = '';
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (d) { keys += '<button type="button" data-k="' + d + '" aria-label="' + d + '">' + d + '</button>'; });
  keys += '<button type="button" class="k-clear" data-k="clr">' + L.clr + '</button><button type="button" data-k="0" aria-label="0">0</button><button type="button" class="k-enter" data-k="ent">' + L.enter + '</button>';
  var hit = ''; ['1','2','3','4','5','6','7','8','9','clr','0','ent'].forEach(function (k) { hit += '<button type="button" data-k="' + k + '" aria-label="' + k + '" disabled></button>'; });
  root.innerHTML = '<div id="atm-3d"></div><div class="atm-ff" id="atm-ff" hidden></div><div id="atm-hit">' + hit + '</div><div id="atm-slot" class="slot"><div class="bill-mask"><div class="bill" id="atm-bill3"><div class="bill-face">' + note() + '</div></div></div></div><button type="button" class="atm-skip">' + L.skip + ' ›</button>' +
    '<div class="atm panel-off"><div class="atm-plate"><b>Cash<span>Flow</span>.</b><small>' + L.brand + ' 24/7</small></div>' +
    '<div class="atm-screen" id="atm-screen"><div class="t1">' + L.hello + ' · CASHFLOW</div><div class="t2" id="atm-msg">' + L.ask + '</div><div class="pin" id="atm-pin"><i></i><i></i><i></i><i></i></div><div class="t3" id="atm-hint">' + L.hint + '</div></div>' +
    '<div class="keypad" id="atm-keys">' + keys + '</div>' +
    '<div class="slot-area"><div class="slot-label">' + L.slot + '</div><div class="slot"><div class="bill-mask"><div class="bill" id="atm-bill">' + '<div class="bill-face">' + note() + '</div></div></div></div></div></div>';

  function mount() {
    document.body.appendChild(root); document.body.classList.add('atm-open');
    var screen = root.querySelector('#atm-screen'), msg = root.querySelector('#atm-msg'), hint = root.querySelector('#atm-hint'), dots = root.querySelectorAll('#atm-pin i'), pad = root.querySelector('#atm-keys');
    var code = '', busy = true, ac = null, scene = null, panelOn = false, mode3 = false, hitBtns = root.querySelectorAll('#atm-hit button'), slotEl = root.querySelector('#atm-slot'), hitEl = root.querySelector('#atm-hit'), msgT = [L.pin1, L.pin2], hintT = L.hint, ff = root.querySelector('#atm-ff'), atmEl = root.querySelector('.atm');
    function showPanel() { if (panelOn) return; panelOn = true; busy = false; root.classList.add('panel'); atmEl.classList.remove('panel-off'); }
    function show3d() {
      if (panelOn) return; panelOn = true; mode3 = true; busy = false; root.classList.add('panel3d');
      hitBtns.forEach(function (b) { b.disabled = false; });
    }
    function layout(l) {
      if (!l) return; l.keys.forEach(function (r, i) { var b = hitBtns[i]; b.style.cssText = 'left:' + r.x + 'px;top:' + r.y + 'px;width:' + r.w + 'px;height:' + r.h + 'px'; });
      slotEl.style.cssText = 'left:' + l.slot.x + 'px;top:' + l.slot.y + 'px;width:' + l.slot.w + 'px;height:' + Math.max(8, l.slot.h) + 'px';
    }
    function sync(o) { if (mode3 && scene) scene.setScreen(o); }
    function loadThree(ok, fail) {
      if (window.THREE) return ok();
      var sc = document.createElement('script'); sc.src = 'vendor/three.min.js'; sc.onload = ok; sc.onerror = fail; document.head.appendChild(sc);
    }
    function loadScene(ok, fail) { if (window.CF_ATM_SCENE) return ok(); var sc = document.createElement('script'); sc.src = 'atm3d.js'; sc.onload = ok; sc.onerror = fail; document.head.appendChild(sc); }
    (function startIntro() {
      if (reduce) { showPanel(); return; }
      loadThree(function () { loadScene(function () {
        try {
          scene = window.CF_ATM_SCENE(root.querySelector('#atm-3d'), {
            L: L,
            onTime: function (txt, vis) { ff.hidden = !vis; if (vis) ff.innerHTML = '<b>▶▶ ×64</b><span>' + txt + '</span>'; },
            onPanel: show3d, onLayout: layout
          });
          scene.run();
        } catch (e) { scene = null; showPanel(); }
      }, showPanel); }, showPanel);
    })();
    function beep(f, d, t) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.type = t || 'square'; o.frequency.value = f; g.gain.value = .04; g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (_) {} }
    function whirr() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, ac.currentTime); o.frequency.linearRampToValueAtTime(190, ac.currentTime + 1.1); g.gain.value = .03; g.gain.linearRampToValueAtTime(0, ac.currentTime + 1.4); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 1.4); } catch (_) {} }
    function draw() { dots.forEach(function (d, i) { d.textContent = i < code.length ? '•' : ''; }); sync({ pin: code.length }); }
    function press(k) {
      if (busy) return;
      if (mode3 && scene) { var ki = ['1','2','3','4','5','6','7','8','9','clr','0','ent'].indexOf(k); if (ki >= 0) scene.flashKey(ki); }
      if (/^\d$/.test(k)) { if (code.length < 4) { code += k; beep(880 + code.length * 60, .06); draw(); hint.textContent = L.hint; sync({ hint: L.hint, err: false }); } }
      else if (k === 'clr') { code = code.slice(0, -1); beep(520, .08); draw(); }
      else if (k === 'ent') {
        if (code.length < 4) { beep(220, .25, 'sawtooth'); screen.classList.remove('err'); void screen.offsetWidth; screen.classList.add('err'); hint.textContent = L.need; sync({ hint: L.need, err: true }); setTimeout(function () { sync({ err: false }); }, 500); return; }
        accept();
      }
    }
    pad.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) press(b.dataset.k); });
    hitEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled) press(b.dataset.k); });
    function onKey(e) {
      if (!document.body.contains(root)) { document.removeEventListener('keydown', onKey); return; }
      if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('clr'); else if (e.key === 'Enter') { e.preventDefault(); press('ent'); }
    }
    document.addEventListener('keydown', onKey);
    root.querySelector('.atm-skip').addEventListener('click', function () { if (!panelOn) { if (scene) { scene.jumpToEnd(); } else showPanel(); } else if (!busy) { busy = true; finish(true); } });

    function finish(quick) {
      try { sessionStorage.setItem('cf-atm', '1'); } catch (_) {}
      var rv = !reduce && !quick;
      document.body.classList.remove('atm-open');
      var lg = document.getElementById('lang-gate'); if (rv && !(lg && !lg.hidden)) { document.body.classList.add('atm-reveal'); setTimeout(function () { document.body.classList.remove('atm-reveal'); }, 3200); }
      root.classList.add(rv ? 'reveal' : 'fade');
      setTimeout(function () { if (scene) scene.stop(); root.remove(); }, rv ? 1400 : 800);
    }
    function accept() {
      busy = true; pad.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); hitBtns.forEach(function (b) { b.disabled = true; }); sync({ ok: true, msg: [L.ok, ''], hint: L.wait, pin: 4 });
      screen.classList.add('ok'); msg.textContent = L.ok; hint.textContent = L.wait; beep(1046, .12, 'sine'); setTimeout(function () { beep(1318, .2, 'sine'); }, 130);
      setTimeout(function () { root.classList.add('dispense'); whirr(); if (mode3 && scene) scene.setSlot(true); }, 650);
      setTimeout(fly, 650 + 1700);
    }
    function fly() {
      var bill = root.querySelector(mode3 ? '#atm-bill3' : '#atm-bill'), r = bill.getBoundingClientRect();
      if (reduce) { finish(true); return; }
      var f = document.createElement('div'); f.className = 'bill-fly';
      f.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + (r.width * 256 / 600) + 'px;';
      f.innerHTML = '<div class="face front">' + note() + '</div><div class="face back">' + noteBack() + '</div>';
      root.appendChild(f); bill.style.visibility = 'hidden';
      var vw = window.innerWidth, vh = window.innerHeight, w = r.width, h = r.width * 256 / 600;
      var dx = vw / 2 - (r.left + w / 2), dy = vh / 2 - (r.top + h / 2);
      var mid = Math.min(vw * .86 / w, 4.2), big = Math.max(vw / w, vh / h) * 1.35;
      var T = function (x, y, ry, rz, s) { return 'perspective(1300px) translate(' + x + 'px,' + y + 'px) rotateY(' + ry + 'deg) rotateZ(' + rz + 'deg) scale(' + s + ')'; };
      var anim = f.animate([
        { transform: T(0, 0, 0, 0, 1), offset: 0 },
        { transform: T(dx * .5, dy * .5 - 30, 180, -4, 1 + (mid - 1) * .55), offset: .22 },
        { transform: T(dx, dy, 360, -7, mid), offset: .46 },
        { transform: T(dx, dy, 540, 5, mid * 1.05), offset: .66 },
        { transform: T(dx, dy, 720, 0, mid * 1.1), offset: .8 },
        { transform: T(dx, dy, 720, 0, big), offset: 1 }
      ], { duration: 3100, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' });
      anim.onfinish = function () { finish(false); };
    }
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
