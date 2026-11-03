/* CashFlow — harta 3D a României. Afacerea aleasă apare ca o clădire 3D pe hartă, etichetată cu numele de familie.
   three.js (r128, MIT) se încarcă la cerere din vendor/. Conturul țării: Natural Earth 1:50m (domeniu public). */
window.CF_MAP3D = (() => {
  const TRf = (s) => (window.TR ? window.TR(s) : s);
  const SEATS = { // reședința de județ: [lat, lon]
    'Alba': [46.073, 23.581], 'Arad': [46.187, 21.312], 'Argeș': [44.857, 24.869], 'Bacău': [46.567, 26.915], 'Bihor': [47.047, 21.919],
    'Bistrița-Năsăud': [47.133, 24.5], 'Botoșani': [47.749, 26.669], 'Brașov': [45.643, 25.589], 'Brăila': [45.269, 27.958], 'București': [44.427, 26.103],
    'Buzău': [45.15, 26.833], 'Caraș-Severin': [45.301, 21.889], 'Călărași': [44.2, 27.333], 'Cluj': [46.771, 23.624], 'Constanța': [44.16, 28.635],
    'Covasna': [45.867, 25.783], 'Dâmbovița': [44.926, 25.457], 'Dolj': [44.33, 23.795], 'Galați': [45.435, 28.008], 'Giurgiu': [43.904, 25.97],
    'Gorj': [45.038, 23.275], 'Harghita': [46.359, 25.804], 'Hunedoara': [45.883, 22.9], 'Ialomița': [44.567, 27.367], 'Iași': [47.159, 27.601],
    'Ilfov': [44.567, 25.95], 'Maramureș': [47.657, 23.568], 'Mehedinți': [44.632, 22.66], 'Mureș': [46.539, 24.558], 'Neamț': [46.928, 26.371],
    'Olt': [44.43, 24.364], 'Prahova': [44.942, 26.023], 'Satu Mare': [47.793, 22.885], 'Sălaj': [47.191, 23.057], 'Sibiu': [45.798, 24.126],
    'Suceava': [47.651, 26.256], 'Teleorman': [43.969, 25.333], 'Timiș': [45.749, 21.209], 'Tulcea': [45.179, 28.805], 'Vaslui': [46.641, 27.728],
    'Vâlcea': [45.1, 24.367], 'Vrancea': [45.697, 27.183]
  };
  const LON0 = 24.95, LAT0 = 45.95, COSL = Math.cos(LAT0 * Math.PI / 180);
  const proj = (lat, lon) => ({ x: (lon - LON0) * COSL, z: -(lat - LAT0) });

  /* ---- ce tip de clădire pentru ce afacere ---- */
  function pickType(o) {
    const cat = o.cat || '', sub = o.sub || '', id = o.id || '', t = (o.title || '').toLowerCase();
    if (id === 'jewelry' || /bijuter|jewel|gioiell|bijou|schmuck|joyer/.test(t)) return 'jewelry';
    if (cat === 'real') return (sub === 'vile' || sub === 'case') ? 'houses' : 'blocks';
    if (cat === 'tourism') return (sub === 'restaurante') ? 'restaurant' : (sub === 'agrement' || sub === 'evenimente') ? 'stadium' : 'hotel';
    if (cat === 'food') return 'restaurant';
    if (cat === 'health') return 'clinic';
    if (cat === 'agri') return 'farm';
    if (['forest', 'extract', 'industry', 'light', 'chem'].includes(cat)) return 'factory';
    if (cat === 'energy') return 'energy';
    if (cat === 'water') return 'water';
    if (cat === 'logistics') return 'logistics';
    if (cat === 'auto') return 'garage';
    if (['retail', 'ecom', 'handmade'].includes(cat)) return 'shop';
    if (['digital', 'pro', 'fin', 'bpo', 'rnd', 'telecom'].includes(cat)) return 'tower';
    if (cat === 'edu') return 'school';
    if (cat === 'leisure' || cat === 'culture') return 'stadium';
    return 'workshop';
  }

  let threeP = null, outlineP = null;
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.appendChild(s); }); }
  const ensure = () => {
    if (!threeP) threeP = window.THREE ? Promise.resolve() : loadScript('vendor/three.min.js');
    if (!outlineP) outlineP = window.CF_RO_OUTLINE ? Promise.resolve() : loadScript('ro_outline.js');
    return Promise.all([threeP, outlineP]);
  };

  /* ---- modele de clădiri (low-poly) ---- */
  function build(T, type, seed) {
    const g = new T.Group();
    const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, flatShading: true, roughness: .85, metalness: .05 }, o));
    const box = (w, h, d, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); g.add(m); return m; };
    const cyl = (r1, r2, h, mat, x = 0, y = 0, z = 0, seg = 16) => { const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y + h / 2, z); g.add(m); return m; };
    const roof = (w, d, h, mat, x, y, z) => { const m = new T.Mesh(new T.ConeGeometry(Math.max(w, d) * .74, h, 4), mat); m.rotation.y = Math.PI / 4; m.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); m.position.set(x, y + h / 2, z); g.add(m); return m; };
    let rnd = seed || 7; const R = () => { rnd = (rnd * 16807) % 2147483647; return (rnd - 1) / 2147483646; };
    const winTex = (rx, ry, lit = '#ffd98a', dark = '#2a3340') => {
      const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d');
      x.fillStyle = dark; x.fillRect(0, 0, 64, 64);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i * 7 + j * 3 + seed) % 3 ? lit : '#4a5566'; x.fillRect(i * 16 + 3, j * 16 + 3, 10, 10); }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t;
    };
    const glow = (c) => M(c, { emissive: c, emissiveIntensity: .8 });
    const white = M('#f1efe6'), grey = M('#8d9288'), dark = M('#2b2f2c'), lime = M('#d8ff75'), orange = M('#f14624'), red = M('#a8392b'), blue = M('#3b8fb0'), wood = M('#8a6a45'), green = M('#4f7d4a');

    switch (type) {
      case 'jewelry': case 'shop': {
        box(.9, .42, .6, white);
        box(.84, .26, .02, glow('#fff2c4'), 0, .06, .31);                 // vitrină
        for (let i = 0; i < 6; i++) box(.14, .05, .12, i % 2 ? orange : white, -.35 + i * .14, .42, .34); // copertină
        box(.7, .1, .03, dark, 0, .5, .31);
        if (type === 'jewelry') {
          cyl(.012, .012, .35, grey, 0, .42, 0);
          const gem = new T.Mesh(new T.OctahedronGeometry(.13), M('#7fe3ff', { emissive: '#4ad0ff', emissiveIntensity: .7, metalness: .3 }));
          gem.position.set(0, .95, 0); gem.userData.spin = 1; g.add(gem);
        } else { box(.32, .12, .03, lime, 0, .5, .335); }
        break; }
      case 'blocks': {
        const cols = 3, rows = 2;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const h = .55 + R() * .7, w = .3, d = .5;
          const m = new T.Mesh(new T.BoxGeometry(w, h, d), M('#ffffff', { map: winTex(2, Math.round(h * 6)) }));
          m.position.set(-.5 + i * .5, h / 2, -.3 + j * .75); g.add(m);
          box(w + .02, .02, d + .02, grey, -.5 + i * .5, h, -.3 + j * .75);
        }
        box(1.7, .01, 1.5, M('#3d4a3a'), 0, -.005, .07);
        break; }
      case 'houses': {
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
          const x = -.5 + i * .5, z = -.25 + j * .55;
          box(.3, .24, .3, i % 2 ? white : M('#e8d9c0'), x, 0, z); roof(.34, .34, .2, i % 2 ? red : orange, x, .24, z); box(.07, .12, .01, dark, x, 0, z + .155);
        }
        box(1.7, .01, 1.2, M('#3d5a3a'), 0, -.005, .02);
        break; }
      case 'restaurant': {
        box(.9, .38, .6, M('#e8d9c0')); box(.95, .05, .65, dark, 0, .38, 0); box(.22, .3, .2, M('#c97e4c'), .3, .43, -.1);
        box(.5, .2, .02, glow('#ffd98a'), -.1, .06, .31); box(.4, .1, .03, red, -.1, .32, .32);
        [[-.45, .6], [0, .65], [.45, .6]].forEach(([x, z]) => { cyl(.01, .01, .22, grey, x, 0, z); const c = new T.Mesh(new T.ConeGeometry(.13, .08, 12), orange); c.position.set(x, .26, z); g.add(c); });
        break; }
      case 'hotel': {
        const m = new T.Mesh(new T.BoxGeometry(.7, 1.15, .5), M('#ffffff', { map: winTex(3, 8) })); m.position.y = .575; g.add(m);
        box(.76, .05, .56, grey, 0, 1.15, 0); box(.5, .1, .04, lime, 0, 1.2, .26);
        box(1.2, .25, .5, white, .3, 0, .55); const pool = box(.5, .01, .35, M('#4ab6e6', { emissive: '#2a8fc0', emissiveIntensity: .5 }), -.55, 0, .55); pool.position.y = .01;
        break; }
      case 'clinic': {
        box(1, .5, .6, white); box(1.04, .04, .64, grey, 0, .5, 0); box(.5, .62, .4, white, 0, 0, -.25);
        box(.28, .08, .02, M('#2fbf71'), 0, .38, .32); box(.08, .28, .02, M('#2fbf71'), 0, .28, .32);
        box(.4, .22, .02, glow('#d7f0ff'), .32, .1, .31);
        break; }
      case 'factory': {
        for (let i = 0; i < 3; i++) { box(.5, .34, .8, grey, -.5 + i * .5, 0, 0); const r = new T.Mesh(new T.BoxGeometry(.5, .14, .8), M('#6f756c')); r.rotation.z = .35; r.position.set(-.5 + i * .5, .4, 0); g.add(r); }
        cyl(.07, .09, .95, red, .6, 0, -.3); cyl(.06, .08, .75, red, .4, 0, -.38); cyl(.2, .2, .6, M('#b9bdb4'), -.75, 0, .5);
        [0, 1].forEach(k => { const s = new T.Mesh(new T.SphereGeometry(.09 + k * .03, 10, 8), M('#dedede', { transparent: true, opacity: .65 })); s.position.set(.6 + k * .1, 1.05 + k * .14, -.3); g.add(s); });
        break; }
      case 'farm': {
        box(.6, .3, .45, red); roof(.64, .49, .22, dark, 0, .3, 0); cyl(.12, .12, .62, M('#c9ccc2'), .55, 0, -.15);
        for (let i = 0; i < 5; i++) box(1.7, .015, .13, i % 2 ? M('#d9b84a') : M('#7aa04f'), 0, 0, .45 + i * .15);
        box(.12, .1, .12, wood, -.55, 0, .1);
        break; }
      case 'energy': {
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const p = new T.Mesh(new T.BoxGeometry(.32, .03, .24), M('#3f74c4', { metalness: .3, roughness: .4, emissive: '#16315c', emissiveIntensity: .5 })); p.position.set(-.55 + i * .36, .14, -.1 + j * .3); p.rotation.x = -.55; g.add(p); cyl(.01, .01, .12, grey, -.55 + i * .36, 0, -.1 + j * .3); }
        cyl(.025, .04, .95, white, .6, 0, -.3); const hub = new T.Group(); hub.position.set(.6, .98, -.25); hub.userData.spinZ = 1;
        for (let k = 0; k < 3; k++) { const b = new T.Mesh(new T.BoxGeometry(.04, .42, .01), white); b.position.y = .21; const pv = new T.Group(); pv.rotation.z = k * 2.094; pv.add(b); hub.add(pv); }
        g.add(hub); break; }
      case 'water': {
        cyl(.22, .22, .5, M('#9fb4bf'), -.4, 0, 0); cyl(.22, .22, .5, M('#9fb4bf'), .1, 0, 0); cyl(.12, .12, .8, blue, .6, 0, -.1);
        box(1.2, .03, .06, grey, .1, .2, .3); box(.9, .12, .4, white, -.1, 0, .55);
        break; }
      case 'logistics': {
        box(1.2, .38, .6, grey, 0, 0, -.1); for (let i = 0; i < 4; i++) box(.18, .2, .02, i % 2 ? blue : orange, -.45 + i * .3, 0, .21);
        box(.34, .16, .16, lime, -.4, 0, .5); box(.16, .12, .16, dark, -.18, 0, .5);
        for (let i = 0; i < 3; i++) box(.2, .12, .12, [red, blue, orange][i], .35 + (i % 2) * .22, Math.floor(i / 2) * .12, .55);
        break; }
      case 'garage': {
        box(.9, .34, .6, white); box(.95, .04, .65, red, 0, .34, 0); box(.5, .24, .02, M('#1c1f1d'), -.1, 0, .31);
        const car = box(.34, .1, .16, orange, .1, 0, .52); box(.18, .08, .13, M('#3b4551'), .1, .1, .52);
        [-.1, .1].forEach(x => [.45, .59].forEach(z => cyl(.03, .03, .03, dark, .1 + x, 0, z, 10).rotation.z = Math.PI / 2));
        break; }
      case 'tower': {
        const m = new T.Mesh(new T.BoxGeometry(.45, 1.5, .45), M('#ffffff', { map: winTex(2, 12, '#8fe3ff', '#1c3340'), metalness: .3 })); m.position.y = .75; g.add(m);
        box(.5, .05, .5, grey, 0, 1.5, 0); cyl(.012, .012, .35, grey, 0, 1.55, 0); box(.9, .22, .5, white, .55, 0, 0); box(.3, .08, .02, lime, .55, .24, .26);
        break; }
      case 'school': {
        box(1, .36, .5, M('#e3c9a2')); roof(1.06, .56, .22, red, 0, .36, 0); box(.2, .5, .2, white, 0, 0, .0); const c = cyl(.06, .06, .02, white, 0, .43, .11, 16); c.rotation.x = Math.PI / 2;
        cyl(.008, .008, .5, grey, .6, 0, .3); box(.14, .08, .01, lime, .67, .42, .3);
        break; }
      case 'stadium': {
        const ring = new T.Mesh(new T.TorusGeometry(.5, .13, 8, 28), M('#d6d9d0')); ring.rotation.x = Math.PI / 2; ring.position.y = .16; ring.scale.set(1.25, 1, 1); g.add(ring);
        const f = box(1.05, .01, .62, M('#3e8f4a')); f.position.y = .04; for (let i = 0; i < 4; i++) cyl(.012, .012, .8, grey, i < 2 ? -.8 : .8, 0, i % 2 ? .5 : -.5, 8), box(.1, .06, .1, glow('#fff3c4'), i < 2 ? -.8 : .8, .8, i % 2 ? .5 : -.5);
        break; }
      default: { // atelier / serviciu local
        box(.8, .32, .55, M('#e6e0d2')); roof(.86, .6, .18, M('#59636b'), 0, .32, 0); box(.3, .2, .02, lime, 0, .06, .28); box(.26, .08, .03, dark, .22, .24, .29);
        box(.18, .14, .14, wood, -.55, 0, .3);
      }
    }
    return g;
  }

  /* ---- etichete ---- */
  function label(T, line1, line2) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 200; const x = c.getContext('2d');
    x.fillStyle = 'rgba(16,16,15,.88)'; const r = 26; x.beginPath(); x.moveTo(r, 8); x.lineTo(640 - r, 8); x.quadraticCurveTo(632, 8, 632, r + 8); x.lineTo(632, 150 - r); x.quadraticCurveTo(632, 150, 640 - r, 150); x.lineTo(r, 150); x.quadraticCurveTo(8, 150, 8, 150 - r); x.lineTo(8, r + 8); x.quadraticCurveTo(8, 8, r, 8); x.fill();
    x.strokeStyle = '#d8ff75'; x.lineWidth = 3; x.stroke();
    x.textAlign = 'center'; x.fillStyle = '#f6f5ee'; x.font = '700 58px Manrope, Arial, sans-serif';
    let s1 = line1; while (x.measureText(s1).width > 580 && s1.length > 6) s1 = s1.slice(0, -2);
    x.fillText(s1 === line1 ? s1 : s1 + '…', 320, 78);
    x.fillStyle = '#d8ff75'; x.font = '500 30px Arial, sans-serif';
    let s2 = line2; while (x.measureText(s2).width > 580 && s2.length > 6) s2 = s2.slice(0, -2);
    x.fillText(s2 === line2 ? s2 : s2 + '…', 320, 126);
    const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
    sp.scale.set(2.5, .78, 1); sp.renderOrder = 10; return sp;
  }

  /* ---- montarea scenei ---- */
  function mount(host, o) {
    host.innerHTML = '<div class="m3-stage"><canvas class="m3-canvas" aria-label="' + TRf('Harta 3D a României, cu afacerea ta') + '"></canvas><div class="m3-hint">' + TRf('Trage pentru a roti · rotița sau două degete pentru zoom') + '</div></div><div class="m3-bar"><button type="button" data-v="country">' + TRf('Toată țara') + '</button><button type="button" data-v="build">' + TRf('Clădirea ta') + '</button></div>';
    ensure().then(() => run(host, o)).catch(() => { host.innerHTML = '<p class="rp-small">' + TRf('Harta 3D nu a putut fi încărcată pe acest dispozitiv.') + '</p>'; });
  }

  function run(host, o) {
    const T = window.THREE; const canvas = host.querySelector('canvas'); if (!canvas) return;
    let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (_) { host.innerHTML = '<p class="rp-small">' + TRf('Harta 3D necesită WebGL, indisponibil pe acest dispozitiv.') + '</p>'; return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new T.Scene(); scene.background = new T.Color('#101412'); scene.fog = new T.Fog('#101412', 9, 20);
    const cam = new T.PerspectiveCamera(38, 1, .1, 60);
    scene.add(new T.HemisphereLight('#dfe9ff', '#2a3a2c', .85)); const sun = new T.DirectionalLight('#fff4d6', .9); sun.position.set(-4, 7, 5); scene.add(sun);

    // țara
    const ring = window.CF_RO_OUTLINE; const shape = new T.Shape();
    ring.forEach(([lon, lat], i) => { const p = proj(lat, lon); const sx = p.x, sy = -p.z; i ? shape.lineTo(sx, sy) : shape.moveTo(sx, sy); });
    const geo = new T.ExtrudeGeometry(shape, { depth: .12, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
    const land = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#2c3b31', roughness: .95, flatShading: true })); scene.add(land);
    const edge = new T.LineSegments(new T.EdgesGeometry(geo, 30), new T.LineBasicMaterial({ color: '#d8ff75', transparent: true, opacity: .55 })); scene.add(edge);
    const sea = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ color: '#0d110f' })); sea.rotation.x = -Math.PI / 2; sea.position.y = -.01; scene.add(sea);
    const grid = new T.GridHelper(30, 60, '#1c2520', '#161d19'); grid.position.y = -.005; scene.add(grid);

    // reședințe de județ
    const dotGeo = new T.CylinderGeometry(.035, .035, .03, 10); const dotMat = new T.MeshBasicMaterial({ color: '#7d8c73' });
    Object.keys(SEATS).forEach(k => { const p = proj(...SEATS[k]); const d = new T.Mesh(dotGeo, dotMat); d.position.set(p.x, .135, p.z); scene.add(d); });

    // clădirea clientului
    const seat = SEATS[o.county] || SEATS['București']; const pos = proj(seat[0], seat[1]);
    const type = pickType(o); const seed = (o.surname || o.title || 'x').split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
    const b = build(T, type, seed); b.position.set(pos.x, .12, pos.z); b.scale.setScalar(.8); b.rotation.y = -.25; scene.add(b);
    const pad = new T.Mesh(new T.CylinderGeometry(.62, .66, .03, 36), new T.MeshStandardMaterial({ color: '#6f8f3a', emissive: '#d8ff75', emissiveIntensity: .08 })); pad.position.set(pos.x, .135, pos.z); scene.add(pad);
    const pulse = new T.Mesh(new T.RingGeometry(.7, .74, 48), new T.MeshBasicMaterial({ color: '#d8ff75', transparent: true, opacity: .6, side: T.DoubleSide })); pulse.rotation.x = -Math.PI / 2; pulse.position.set(pos.x, .16, pos.z); scene.add(pulse);
    const name = o.surname ? o.surname + ' S.R.L.' : TRf('Afacerea ta');
    const sub = (o.title || '').split(/ pentru | și | si | and | für | per | pour | para /i)[0];
    const lb = label(T, name, sub); lb.position.set(pos.x, 1.95, pos.z); scene.add(lb);

    // cameră: orbită în jurul unei ținte
    const st = { th: .55, ph: 1.0, r: 11.5, tx: 0, ty: 0, tz: 0 }; const goal = { th: .55, ph: 1.0, r: 11.5, tx: 0, ty: 0, tz: 0 };
    const views = { country: { th: .0, ph: .95, r: 11, tx: 0, ty: 0, tz: .05 }, build: { th: .5, ph: 1.12, r: 4.9, tx: pos.x, ty: .7, tz: pos.z } };
    let auto = true, flying = true; Object.assign(goal, views.build);
    const apply = () => { cam.position.set(st.tx + st.r * Math.sin(st.ph) * Math.sin(st.th), st.ty + st.r * Math.cos(st.ph), st.tz + st.r * Math.sin(st.ph) * Math.cos(st.th)); cam.lookAt(st.tx, st.ty, st.tz); };
    Object.assign(st, views.country); apply();
    host.querySelectorAll('[data-v]').forEach(btn => btn.addEventListener('click', () => { Object.assign(goal, views[btn.dataset.v]); flying = true; auto = btn.dataset.v === 'build'; }));
    const clamp = (v, a, z) => Math.max(a, Math.min(z, v));
    const ptr = new Map(); let lastD = 0;
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); auto = false; flying = false; });
    canvas.addEventListener('pointerup', e => { ptr.delete(e.pointerId); lastD = 0; }); canvas.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); lastD = 0; });
    canvas.addEventListener('pointermove', e => {
      if (!ptr.has(e.pointerId)) return; const p = ptr.get(e.pointerId);
      if (ptr.size === 1) { st.th -= (e.clientX - p[0]) * .008; st.ph = clamp(st.ph - (e.clientY - p[1]) * .006, .25, 1.45); }
      ptr.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptr.size === 2) { const [a, c] = [...ptr.values()]; const d = Math.hypot(a[0] - c[0], a[1] - c[1]); if (lastD) st.r = clamp(st.r * (lastD / d), 1.6, 16); lastD = d; }
      Object.assign(goal, { th: st.th, ph: st.ph, r: st.r, tx: st.tx, ty: st.ty, tz: st.tz });
    });
    canvas.addEventListener('wheel', e => { e.preventDefault(); st.r = clamp(st.r * (1 + e.deltaY * .001), 1.6, 16); Object.assign(goal, { r: st.r }); auto = false; flying = false; }, { passive: false });
    canvas.style.touchAction = 'none';

    const size = () => { const w = host.clientWidth || 600; const h = Math.round(Math.max(320, Math.min(520, w * .62))); host.querySelector('.m3-stage').style.height = h + 'px'; renderer.setSize(w, h, false); canvas.style.width = '100%'; canvas.style.height = '100%'; cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); const ro = new ResizeObserver(size); ro.observe(host);
    let vis = true; const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; }); io.observe(host);
    const clock = new T.Clock(); let raf = 0;
    const tick = () => {
      if (!host.isConnected) { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); return; }
      raf = requestAnimationFrame(tick); if (!vis || document.hidden) return;
      const dt = Math.min(clock.getDelta(), .05), tm = clock.elapsedTime;
      if (flying) { const k = 1 - Math.pow(.0009, dt); ['th', 'ph', 'r', 'tx', 'ty', 'tz'].forEach(n => { st[n] += (goal[n] - st[n]) * k; }); if (Math.abs(goal.r - st.r) < .02 && Math.abs(goal.th - st.th) < .01) flying = false; }
      if (auto && !flying) st.th += dt * .12;
      apply();
      b.traverse(n => { if (n.userData.spin) n.rotation.y += dt * 1.2, n.position.y = .95 + Math.sin(tm * 2) * .03; if (n.userData.spinZ) n.rotation.z += dt * 1.5; });
      const s = 1 + ((tm % 2) / 2) * .5; pulse.scale.set(s, s, 1); pulse.material.opacity = .6 * (1 - (tm % 2) / 2);
      renderer.render(scene, cam);
    };
    tick();
    host.dataset.ready = '1';
  }

  function mountAll(root) {
    root.querySelectorAll('[data-map3d]').forEach(h => {
      let o = {}; try { o = JSON.parse(h.dataset.map3d); } catch (_) { return; }
      mount(h, o);
    });
  }
  return { mount, mountAll, pickType, SEATS };
})();
