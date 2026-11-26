/* CashFlow — scena de noapte cu bancomat (Three.js), randare cinematică:
   reflexii planare pe asfaltul ud, long-exposure (urme de mișcare) pe mulțime, bloom, grain, vignetă, ploaie fină.
   0–3 s: stradă aglomerată, time-lapse. 3–4.4 s: toată lumea pleacă. Apoi camera urcă și se apropie de ecranul bancomatului.
   API: CF_ATM_SCENE(host, { L, onTime(label,visible), onPanel(), onDone() }) -> { run(), jumpToEnd(), stop() } */
(function () {
  'use strict';
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  function mk(w, h, fn) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
  function speck(g, w, h, n, cols, a, s) { g.globalAlpha = a; for (var i = 0; i < n; i++) { g.fillStyle = cols[(Math.random() * cols.length) | 0]; g.fillRect(Math.random() * w, Math.random() * h, s * (.5 + Math.random()), s * (.5 + Math.random())); } g.globalAlpha = 1; }

  window.CF_ATM_SCENE = function (host, cb) {
    var T = window.THREE, L = cb.L;
    var W = host.clientWidth || innerWidth, H = host.clientHeight || innerHeight;
    var renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    var PR = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(PR); renderer.setSize(W, H);
    renderer.outputEncoding = T.LinearEncoding; renderer.toneMapping = T.NoToneMapping;
    host.appendChild(renderer.domElement);
    var gl2 = renderer.capabilities.isWebGL2;
    var hdr = gl2 && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'));
    var rtType = hdr ? T.HalfFloatType : T.UnsignedByteType;
    function mkRT(w, h, ms) { var o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: rtType, depthBuffer: true }; if (ms && gl2 && T.WebGLMultisampleRenderTarget) { var r = new T.WebGLMultisampleRenderTarget(w, h, o); r.samples = 4; return r; } return new T.WebGLRenderTarget(w, h, o); }
    var pw = Math.floor(W * PR), ph = Math.floor(H * PR);
    var rtScene = mkRT(pw, ph, true), rtA = mkRT(pw, ph, false), rtB = mkRT(pw, ph, false), rtRefl = mkRT(Math.floor(pw / 2), Math.floor(ph / 2), false);
    var scene = new T.Scene(); scene.background = new T.Color(0x03060c); scene.fog = new T.FogExp2(0x050a14, 0.03);
    var cam = new T.PerspectiveCamera(40, W / H, 0.1, 140);
    var portrait = W / H < 0.9;
    function tex(c, rx, ry) { var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } return t; }
    function rtex(c) { var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; }
    function glowTex(col) { return new T.CanvasTexture(mk(128, 128, function (g) { var r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, col); r.addColorStop(.35, col.replace(/[\d.]+\)$/, '.35)')); r.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = r; g.fillRect(0, 0, 128, 128); })); }
    var blueGlow = glowTex('rgba(70,150,255,1)'), warmGlow = glowTex('rgba(255,190,110,1)'), whiteGlow = glowTex('rgba(255,255,255,1)'), redGlow = glowTex('rgba(255,50,40,1)');
    var blobTex = new T.CanvasTexture(mk(64, 64, function (g) { var r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
    function glow(map, x, y, z, s, o) { var sp = new T.Sprite(new T.SpriteMaterial({ map: map, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: o, fog: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); return sp; }
    function box(w, h, d, x, y, z, m) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); scene.add(o); return o; }

    /* ---- lumini ---- */
    scene.add(new T.HemisphereLight(0x2a4478, 0x07090f, 0.32));
    var blueL = new T.PointLight(0x3b8dff, 1.7, 15, 1.8); blueL.position.set(0, 1.9, 1.3); scene.add(blueL);
    var blueL2 = new T.PointLight(0x2a7bff, 1.0, 10, 1.8); blueL2.position.set(0, 0.5, 2.0); scene.add(blueL2);
    var rimL = new T.PointLight(0x4b9aff, 1.2, 9, 1.6); rimL.position.set(0, 2.6, -0.4); scene.add(rimL);
    var lampL = [new T.PointLight(0xffb060, 1.5, 15, 1.6), new T.PointLight(0xffb060, 1.5, 15, 1.6)]; lampL[0].position.set(-7, 4.4, 5.2); lampL[1].position.set(7, 4.4, 5.2); lampL.forEach(function (l) { scene.add(l); });

    var pinkL = new T.PointLight(0xff4fa0, 1.3, 14, 1.6); pinkL.position.set(-5, 2.2, 3.2); scene.add(pinkL); var orgL = new T.PointLight(0xff9a3c, 1.2, 14, 1.6); orgL.position.set(5.5, 2.0, 3.0); scene.add(orgL);
    /* ---- fațadă (placaj de piatră + vitrine) ---- */
    var wallC = mk(512, 512, function (g, w, h) {
      g.fillStyle = '#2a2d33'; g.fillRect(0, 0, w, h);
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) { var s = rnd(-7, 7); g.fillStyle = 'rgb(' + (46 + s) + ',' + (49 + s) + ',' + (56 + s) + ')'; g.fillRect(c * 128 + 2, r * 128 + 2, 124, 124); }
      speck(g, w, h, 7000, ['#14161a', '#3d4249', '#22252b'], .35, 2);
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; for (var i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
    });
    var wallMap = tex(wallC, 15, 5), wallBump = rtex(wallC); wallBump.repeat.set(15, 5);
    var wall = new T.Mesh(new T.PlaneGeometry(46, 14), new T.MeshStandardMaterial({ map: wallMap, bumpMap: wallBump, bumpScale: 1.2, roughness: .75, metalness: .05 }));
    wall.position.set(0, 7, -0.3); scene.add(wall);
    var glassM = new T.MeshStandardMaterial({ color: 0x06090f, roughness: .05, metalness: .9, emissive: 0x20324f, emissiveIntensity: .35 });
    var frameM = new T.MeshStandardMaterial({ color: 0x14171d, roughness: .4, metalness: .8 });
    [[-6.4, 6.0], [6.4, 6.0], [-13, 5.4], [13, 5.4]].forEach(function (p) { var gw = p[1]; var gl = new T.Mesh(new T.PlaneGeometry(gw, 3.0), glassM); gl.position.set(p[0], 1.8, -0.25); scene.add(gl); box(gw + .2, .12, .1, p[0], 3.35, -0.2, frameM); box(gw + .2, .12, .1, p[0], .25, -0.2, frameM); for (var m = -1; m <= 1; m += 1) box(.08, 3.0, .08, p[0] + m * gw / 2.2, 1.8, -0.18, frameM);
      glow(warmGlow, p[0], 2.0, -0.1, 3.6, .22); });
    for (var wi = 0; wi < 18; wi++) { var wx = rnd(-18, 18), wy = rnd(5, 12); var on = Math.random() < .45; var wn = new T.Mesh(new T.PlaneGeometry(.8, 1.1), new T.MeshBasicMaterial({ color: on ? new T.Color(1, .7, .38).multiplyScalar(rnd(.18, .5)) : 0x0a0d14 })); wn.position.set(wx, wy, -0.28); scene.add(wn); }
    /* ---- scut ---- */
    box(1.6, 0.05, .9, 0, .03, .5, new T.MeshStandardMaterial({ color: 0x20242c, roughness: .6, metalness: .4 }));

    /* ---- bancomatul ---- */
    var steel = new T.MeshStandardMaterial({ color: 0x3a404b, roughness: .32, metalness: .85 });
    var steelD = new T.MeshStandardMaterial({ color: 0x1a1d24, roughness: .45, metalness: .7 });
    var blueM = new T.MeshBasicMaterial({ color: new T.Color(.4, .85, 2.2) });
    box(1.22, 2.45, .62, 0, 1.225, 0.03, steelD);
    box(1.1, 2.3, .55, 0, 1.2, 0.07, steel);
    var scrCv = document.createElement('canvas'); scrCv.width = 512; scrCv.height = 340; var scrG = scrCv.getContext('2d');
    var scrSt = { pin: 0, msg: [L.pin1, L.pin2], hint: L.hint, ok: false, err: false };
    function drawScreen() {
      var g = scrG, w = 512, h = 340, st = scrSt;
      var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, st.ok ? '#1f9d62' : '#2a8cff'); gr.addColorStop(1, st.ok ? '#0b5a38' : '#0a47ad'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.07)'; for (var y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
      g.fillStyle = '#cfe9ff'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = '600 17px Arial'; g.fillText(L.welcome, 30, 40);
      g.fillStyle = '#fff'; g.font = '700 38px Arial'; g.fillText(st.msg[0] || '', 30, 100); g.fillText(st.msg[1] || '', 30, 146);
      for (var i = 0; i < 4; i++) { g.strokeStyle = st.err ? '#ffb4a8' : '#e2f3ff'; g.lineWidth = 3; g.strokeRect(96 + i * 82, 178, 62, 74); if (i < st.pin) { g.fillStyle = '#fff'; g.beginPath(); g.arc(127 + i * 82, 215, 11, 0, 6.3); g.fill(); } }
      g.fillStyle = st.err ? '#ffd2ca' : '#bfe0ff'; g.font = '600 15px Arial'; g.textAlign = 'center'; g.fillText(st.hint || '', w / 2, 304);
      g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * .55, 0); g.lineTo(w * .25, h); g.lineTo(0, h); g.fill();
      scrTex.needsUpdate = true;
    }
    var scrTex = new T.CanvasTexture(scrCv); scrTex.encoding = T.sRGBEncoding; scrTex.anisotropy = 8; drawScreen();
    box(.78, .6, .07, 0, 1.78, .365, new T.MeshStandardMaterial({ color: 0x08090c, roughness: .3, metalness: .6 }));
    var screenMat = new T.MeshBasicMaterial({ map: scrTex }); screenMat.color.setScalar(1.45);
    var scr = new T.Mesh(new T.PlaneGeometry(.66, .44), screenMat); scr.position.set(0, 1.78, .402); scene.add(scr);
    var glare = new T.Mesh(new T.PlaneGeometry(.66, .44), new T.MeshBasicMaterial({ map: new T.CanvasTexture(mk(64, 64, function (g) { var gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); })), transparent: true, depthWrite: false })); glare.position.set(0, 1.78, .408); scene.add(glare);
    /* tastatură pe un raft înclinat */
    var KLAB = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'OK'], KID = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clr', '0', 'ent'];
    var kpCv = document.createElement('canvas'); kpCv.width = 512; kpCv.height = 628; var kpG = kpCv.getContext('2d');
    function kx(i) { return 26 + (i % 3) * 162; } function ky(i) { return 30 + ((i / 3) | 0) * 148; }
    function drawKeypad(hl) {
      var g = kpG; g.fillStyle = '#1b1f27'; g.fillRect(0, 0, 512, 628);
      for (var i = 0; i < 12; i++) { var cx = kx(i), cy = ky(i), on = i === hl; var kg = g.createLinearGradient(cx, cy, cx, cy + 126); var c1 = i === 9 ? '#e0664a' : i === 11 ? '#3fc56b' : '#cfd4de', c2 = i === 9 ? '#a63a24' : i === 11 ? '#23863f' : '#8b919e'; kg.addColorStop(0, on ? '#ffffff' : c1); kg.addColorStop(1, on ? '#dfe6f2' : c2); g.fillStyle = kg; g.fillRect(cx, cy, 142, 126); g.fillStyle = '#0d0f14'; g.font = '700 ' + (KLAB[i].length > 1 ? 44 : 64) + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(KLAB[i], cx + 71, cy + 66); }
      kpTex.needsUpdate = true;
    }
    var kpTex = new T.CanvasTexture(kpCv); kpTex.encoding = T.sRGBEncoding; kpTex.anisotropy = 8; drawKeypad(-1);
    var shelf = new T.Group(); shelf.position.set(0, 1.18, .64); shelf.rotation.x = .85; scene.add(shelf);
    var shelfBase = new T.Mesh(new T.BoxGeometry(.5, .05, .6), steelD); shelfBase.position.y = -.0; shelf.add(shelfBase);
    var kp = new T.Mesh(new T.PlaneGeometry(.44, .54), new T.MeshStandardMaterial({ map: kpTex, roughness: .4, metalness: .3, emissive: 0x2a4a80, emissiveMap: kpTex, emissiveIntensity: .35 })); kp.rotation.x = -Math.PI / 2; kp.position.y = .03; shelf.add(kp);
    /* cititor card + chitanță + cash */
    box(.24, .08, .06, .35, 1.47, .385, steelD); box(.2, .014, .03, .35, 1.47, .418, new T.MeshBasicMaterial({ color: new T.Color(.2, .6, 2) }));
    box(.2, .04, .06, -.35, 1.47, .385, steelD); box(.14, .01, .02, -.35, 1.47, .418, new T.MeshBasicMaterial({ color: 0x050608 }));
    box(.62, .13, .08, 0, .72, .37, steelD); var slotM = new T.MeshBasicMaterial({ color: new T.Color(.05, .25, .1) }); box(.5, .02, .03, 0, .72, .41, slotM);
    /* benzi LED, cutie luminoasă */
    box(.03, 2.3, .04, -.57, 1.2, .37, blueM); box(.03, 2.3, .04, .57, 1.2, .37, blueM);
    var signC = mk(512, 128, function (g, w, h) { g.fillStyle = '#0d4fc2'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(0, 0, w, 10); g.fillStyle = '#fff'; g.font = '800 74px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ATM', w / 2, h / 2 + 4); g.fillStyle = '#ff5a2a'; g.font = '800 24px Arial'; g.fillText('CashFlow', w / 2 + 150, h / 2 - 2); });
    var sgn = new T.Mesh(new T.BoxGeometry(1.3, .32, .16), [steelD, steelD, steelD, steelD, new T.MeshBasicMaterial({ map: tex(signC) }), steelD]); sgn.children; sgn.position.set(0, 2.62, .32); scene.add(sgn); sgn.material[4].color.setScalar(1.5);
    var halo = glow(blueGlow, 0, 1.5, 0.9, portrait ? 6 : 7, .55), haloS = [halo, glow(blueGlow, 0, 2.62, .6, 2.8, .8), glow(blueGlow, 0, .12, 1.4, 5.5, .35)], haloO = [.55, .8, .35], near = 0;

    /* ---- felinare ---- */
    [-7, 7].forEach(function (x) {
      var pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 4.6, 8), steelD); pole.position.set(x, 2.3, 5.2); scene.add(pole);
      glow(warmGlow, x, 4.5, 5.1, 3.4, .9);
    });

    /* ---- sol: trotuar + asfalt ud cu reflexii planare ---- */
    var swC = mk(512, 512, function (g, w, h) { g.fillStyle = '#6b7080'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, ['#555a68', '#7b8090', '#464b58'], .5, 2); g.strokeStyle = '#2b2e38'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
    var asC = mk(512, 512, function (g, w, h) { g.fillStyle = '#23262e'; g.fillRect(0, 0, w, h); speck(g, w, h, 14000, ['#363a45', '#16181e', '#2e323d', '#42465a'], .6, 2); g.strokeStyle = 'rgba(8,9,12,.6)'; g.lineWidth = 2; for (var i = 0; i < 9; i++) { var cx = rnd(0, w), cy = rnd(0, h); g.beginPath(); g.moveTo(cx, cy); for (var k = 0; k < 6; k++) { cx += rnd(-30, 30); cy += rnd(-30, 30); g.lineTo(cx, cy); } g.stroke(); } });
    var swT = rtex(swC), asT = rtex(asC);
    var reflMat4 = new T.Matrix4(), vcam = new T.PerspectiveCamera();
    var groundMat = new T.ShaderMaterial({
      uniforms: { tSW: { value: swT }, tAS: { value: asT }, tRefl: { value: rtRefl.texture }, uRM: { value: reflMat4 }, uCam: { value: new T.Vector3() }, uTime: { value: 0 } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: [
        'uniform sampler2D tSW,tAS,tRefl; uniform mat4 uRM; uniform vec3 uCam; uniform float uTime; varying vec3 vW;',
        'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
        'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
        'void main(){',
        ' float street=smoothstep(4.78,4.84,vW.z);',
        ' vec3 sw=pow(texture2D(tSW,vW.xz*.42).rgb,vec3(2.2)); vec3 as=pow(texture2D(tAS,vW.xz*.3).rgb,vec3(2.2));',
        ' float curb=smoothstep(.11,.0,abs(vW.z-4.86))*(1.-street*.0); vec3 alb=mix(sw,as,street); alb=mix(alb,vec3(.18),curb*.8);',
        ' float line=step(abs(vW.z-9.0),.07)*step(fract(vW.x*.22),.55); alb=mix(alb,vec3(.55),line*.9);',
        ' float wet=smoothstep(.28,.62,n(vW.xz*.35)+.25*n(vW.xz*1.7))*.8+.25;',
        ' vec3 lp=vec3(0.,1.6,.9); float d=length(vW-lp); vec3 L=vec3(.22,.55,1.)*2.6/(1.+.55*d*d);',
        ' float dl=length(vW-vec3(-7.,4.4,5.2)); float dr=length(vW-vec3(7.,4.4,5.2)); L+=vec3(1.,.66,.36)*1.7*(1./(1.+.05*dl*dl)+1./(1.+.05*dr*dr));',
        ' vec3 diff=alb*(vec3(.02,.035,.07)+L);',
        ' vec3 V=normalize(uCam-vW); float fr=.22+.78*pow(1.-clamp(V.y,0.,1.),4.);',
        ' vec4 q=uRM*vec4(vW,1.); vec2 uv=q.xy/q.w; vec2 wob=vec2(n(vW.xz*3.+uTime*.2),n(vW.xz*3.7-uTime*.17))-.5; uv+=wob*.012*wet;',
        ' vec3 refl=texture2D(tRefl,uv).rgb; float kR=mix(.5,.95,street)*wet*fr;',
        ' vec3 col=diff*(1.-kR*.6)+refl*kR;',
        ' float fog=exp(-pow(length(uCam-vW)*.03,2.)); col=mix(vec3(.02,.04,.08),col,fog);',
        ' gl_FragColor=vec4(col,1.);',
        '}'].join('\n')
    });
    var ground = new T.Mesh(new T.PlaneGeometry(70, 70), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 30); scene.add(ground);
    var swMesh = new T.Mesh(new T.PlaneGeometry(70, 5.1), groundMat); swMesh.visible = false;
    function updateReflection() {
      var p = cam.position; vcam.position.set(p.x, -p.y, p.z);
      vcam.up.set(0, -1, 0); vcam.lookAt(look.x, -look.y, look.z); vcam.fov = cam.fov; vcam.aspect = cam.aspect; vcam.near = cam.near; vcam.far = cam.far; vcam.updateProjectionMatrix(); vcam.updateMatrixWorld(); vcam.matrixWorldInverse.copy(vcam.matrixWorld).invert();
      reflMat4.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); reflMat4.multiply(vcam.projectionMatrix); reflMat4.multiply(vcam.matrixWorldInverse);
    }

    /* ---- ploaie fină ---- */
    var RN = 420, rpos = new Float32Array(RN * 6), rg = new T.BufferGeometry();
    function seedRain(i) { var x = rnd(-9, 9), y = rnd(0, 9), z = rnd(0, 12); rpos[i * 6] = x; rpos[i * 6 + 1] = y; rpos[i * 6 + 2] = z; rpos[i * 6 + 3] = x - .02; rpos[i * 6 + 4] = y + .7; rpos[i * 6 + 5] = z; }
    for (var ri = 0; ri < RN; ri++) seedRain(ri);
    rg.setAttribute('position', new T.BufferAttribute(rpos, 3));
    var rain = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0x9cc4ff, transparent: true, opacity: .22, fog: false, depthWrite: false })); rain.frustumCulled = false; scene.add(rain);

    /* ---- oameni: siluete mai realiste ---- */
    var palette = [0xff5fa2, 0xb455ff, 0xff9a3c, 0x2ec4c9, 0xf4f1ea, 0x2b2e6b, 0xff6b6b, 0x6a4cff, 0x1d1f2b, 0xffd166, 0x3a86ff, 0xe84a8a, 0xf7f0e6, 0x16181f];
    var pants = [0x2b3a67, 0x1d1f2b, 0x3a4a7a, 0xf4f1ea, 0x6b3fa0, 0x222222, 0xc9a27a, 0x4b5d8a];
    var skins = [0xf0b98a, 0xd99a6c, 0xb87850, 0x8d5a3a, 0xf6cfa8], hairs = [0x1a0f12, 0x3b1f2b, 0x6b3a1e, 0xc98a3c, 0xe8d9b0, 0x2b1a4a];
    var toonMap = new T.DataTexture(new Uint8Array([85, 165, 255]), 3, 1, T.LuminanceFormat); toonMap.minFilter = toonMap.magFilter = T.NearestFilter; toonMap.needsUpdate = true;
    var mc = {};
    function mat(c, r, dbl) { var k = c + '_' + (dbl ? 1 : 0); return mc[k] || (mc[k] = new T.MeshToonMaterial({ color: new T.Color(c).multiplyScalar(.5), gradientMap: toonMap, side: dbl ? T.DoubleSide : T.FrontSide })); }
    var gThigh = new T.CylinderGeometry(.088, .066, .46, 10), gShin = new T.CylinderGeometry(.062, .045, .46, 10), gShoe = new T.BoxGeometry(.1, .07, .27), gKnee = new T.SphereGeometry(.064, 8, 6);
    var gTorso = new T.CylinderGeometry(.18, .145, .6, 14), gCoat = new T.CylinderGeometry(.19, .27, .62, 14, 1, true), gHood = new T.SphereGeometry(.12, 10, 8), gShould = new T.SphereGeometry(.085, 10, 8);
    var gUp = new T.CylinderGeometry(.052, .042, .3, 8), gFore = new T.CylinderGeometry(.04, .033, .28, 8), gHand = new T.SphereGeometry(.036, 6, 6), gHead = new T.SphereGeometry(.104, 16, 12), gHair = new T.SphereGeometry(.111, 12, 8, 0, 6.3, 0, 1.7), gNeck = new T.CylinderGeometry(.04, .045, .09, 8), gBag = new T.BoxGeometry(.28, .24, .11), gPelvis = new T.CylinderGeometry(.15, .16, .2, 12);
    function person() {
      var g = new T.Group(), sc = rnd(.93, 1.06), cl = palette[(Math.random() * palette.length) | 0], pc = pants[(Math.random() * pants.length) | 0], sk = skins[(Math.random() * skins.length) | 0], hr = hairs[(Math.random() * 6) | 0], kind = Math.random(), coat = kind < .22, hood = kind > .88, skirt = !coat && Math.random() < .2, tank = !coat && !hood && Math.random() < .55;
      var legs = [], knees = [], arms = [], elbows = [];
      [-1, 1].forEach(function (s) {
        var th = new T.Group(); th.position.set(s * .088, .9, 0); var tm = new T.Mesh(gThigh, mat(skirt ? sk : pc, skirt ? .6 : .9)); tm.position.y = -.23; th.add(tm);
        var kn = new T.Group(); kn.position.y = -.46; th.add(kn); kn.add(new T.Mesh(gKnee, mat(skirt ? sk : pc)));
        var sh = new T.Mesh(gShin, mat(skirt ? sk : pc, skirt ? .6 : .9)); sh.position.y = -.23; kn.add(sh);
        var shoe = new T.Mesh(gShoe, mat(Math.random() < .3 ? 0xd8d8d8 : 0x0a0a0a, .5)); shoe.position.set(0, -.5, .07); kn.add(shoe);
        g.add(th); legs.push(th); knees.push(kn);
      });
      var hips = new T.Group(); hips.position.y = .9; g.add(hips);
      var pel = new T.Mesh(gPelvis, mat(pc)); pel.scale.z = .7; hips.add(pel);
      var torso = new T.Mesh(gTorso, mat(cl, .85)); torso.position.y = .42; torso.scale.z = .68; hips.add(torso);
      if (coat || skirt) { var ct = new T.Mesh(gCoat, mat(cl, .9, true)); ct.position.y = coat ? -.12 : -.02; ct.scale.set(1, coat ? 1.35 : .5, .75); hips.add(ct); }
      var shoulders = new T.Mesh(gShould, mat(cl, .85)); shoulders.scale.set(2.3, .85, 1.05); shoulders.position.y = .68; hips.add(shoulders);
      var neck = new T.Mesh(gNeck, mat(sk, .6)); neck.position.y = .75; hips.add(neck);
      var head = new T.Mesh(gHead, mat(sk, .55)); head.position.y = .87; head.scale.set(.9, 1.1, 1); hips.add(head);
      if (hood) { var hd = new T.Mesh(gHood, mat(cl, .9)); hd.position.set(0, .83, -.06); hd.scale.set(1.05, 1.0, 1.0); hips.add(hd); }
      else { var hair = new T.Mesh(gHair, mat(hr, .8)); hair.position.y = .89; hair.rotation.x = -.18; hips.add(hair); if (Math.random() < .5) { var tail = new T.Mesh(gUp, mat(hr, .8)); tail.scale.set(.9, .7, .9); tail.position.set(0, .82, -.12); hips.add(tail); } }
      [-1, 1].forEach(function (s) {
        var up = new T.Group(); up.position.set(s * .245, .66, 0); var um = new T.Mesh(gUp, mat(tank ? sk : cl, .85)); um.position.y = -.15; up.add(um);
        var el = new T.Group(); el.position.y = -.3; up.add(el); var fm = new T.Mesh(gFore, mat(coat || hood ? cl : sk, .8)); fm.position.y = -.14; el.add(fm); var hn = new T.Mesh(gHand, mat(sk, .6)); hn.position.y = -.3; el.add(hn);
        hips.add(up); arms.push(up); elbows.push(el);
      });
      if (Math.random() < .3) { var bag = new T.Mesh(gBag, mat(palette[(Math.random() * palette.length) | 0], .65)); bag.position.set(.27, .05, -.02); hips.add(bag); }
      var blob = new T.Mesh(new T.PlaneGeometry(.9, .6), new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .015; g.add(blob);
      g.scale.setScalar(sc); scene.add(g);
      return { g: g, legs: legs, knees: knees, arms: arms, elbows: elbows, hips: hips, sc: sc };
    }
    var halfW = function () { return 10 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect; };
    cam.fov = portrait ? 52 : 34; cam.updateProjectionMatrix();
    var spread = Math.max(portrait ? 4.5 : 7.5, halfW() * 1.25);
    var N = 5;
    var folks = [];
    for (var pi = 0; pi < N; pi++) {
      var pr = person(), loiter = Math.random() < .28;
      var o = { p: pr, x: rnd(-spread, spread), z: loiter ? rnd(1.7, 2.3) : rnd(1.9, 3.9), dir: Math.random() < .5 ? -1 : 1, speed: loiter ? rnd(.4, 1.2) : rnd(3.0, 6.5), ph: rnd(0, 6.28), mode: 'walk', delay: rnd(0, .6), loiter: loiter, jit: rnd(0, 6) };
      if (loiter) o.x = rnd(-2.2, 2.2);
      if (Math.abs(o.x) < 1.0 && o.z < 1.9) o.z = 1.9;
      folks.push(o);
    }
    /* ---- mașini ---- */
    var cars = [];
    for (var ci = 0; ci < 0; ci++) {
      var cg = new T.Group(), cc = [0x2a2f3a, 0x1b2540, 0x4a1c1c, 0x9a9ea8, 0x121418][ci % 5];
      var body = new T.Mesh(new T.BoxGeometry(4.3, .62, 1.75), new T.MeshStandardMaterial({ color: cc, roughness: .22, metalness: .75 })); body.position.y = .62; cg.add(body);
      var cab = new T.Mesh(new T.BoxGeometry(2.2, .55, 1.55), new T.MeshStandardMaterial({ color: 0x07090d, roughness: .08, metalness: .9 })); cab.position.set(-.2, 1.15, 0); cg.add(cab);
      var dir = ci % 2 ? 1 : -1; cg.position.set(rnd(-16, 16), 0, dir > 0 ? 6.6 : 8.2); cg.rotation.y = dir > 0 ? 0 : Math.PI;
      cg.add(glow(whiteGlow, 2.15, .62, .55, 1.3, .9)); cg.add(glow(whiteGlow, 2.15, .62, -.55, 1.3, .9)); cg.add(glow(redGlow, -2.15, .62, .55, 1.0, .8)); cg.add(glow(redGlow, -2.15, .62, -.55, 1.0, .8)); scene.add(cg);
      cars.push({ g: cg, dir: dir, sp: rnd(14, 22) });
    }

    /* ---- post-procesare: urme de mișcare (long exposure) + bloom + grade + grain ---- */
    var qScene = new T.Scene(), qCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), qGeo = new T.PlaneGeometry(2, 2);
    var QV = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
    var accMat = new T.ShaderMaterial({ uniforms: { tCur: { value: null }, tPrev: { value: null }, uK: { value: .7 } }, vertexShader: QV, fragmentShader: 'uniform sampler2D tCur,tPrev; uniform float uK; varying vec2 vUv; void main(){ gl_FragColor=mix(texture2D(tCur,vUv),texture2D(tPrev,vUv),uK); }', depthTest: false, depthWrite: false });
    var finMat = new T.ShaderMaterial({
      uniforms: { tAcc: { value: null }, uRes: { value: new T.Vector2(pw, ph) }, uTime: { value: 0 }, uExp: { value: 1.0 }, uBloom: { value: .55 }, uVig: { value: .55 } }, vertexShader: QV, depthTest: false, depthWrite: false,
      fragmentShader: [
        'uniform sampler2D tAcc; uniform vec2 uRes; uniform float uTime,uExp,uBloom,uVig; varying vec2 vUv;',
        'vec3 aces(vec3 x){ const float a=2.51,b=.03,c=2.43,d=.59,e=.14; return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.,1.); }',
        'float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
        'void main(){',
        ' vec2 c=vUv-.5; float r=dot(c,c); vec2 off=c*r*.014;',
        ' vec3 col=vec3(texture2D(tAcc,vUv+off).r,texture2D(tAcc,vUv).g,texture2D(tAcc,vUv-off).b);',
        ' vec3 b=vec3(0.); for(int i=0;i<20;i++){ float a=float(i)*2.39996; float rr=sqrt(float(i)+.5)/4.47; vec2 o=vec2(cos(a),sin(a))*rr*22./uRes.y; vec3 s=texture2D(tAcc,vUv+o).rgb; b+=max(s-vec3(.7),0.)*(1.-rr*.55); }',
        ' col+=b/20.*uBloom*2.2;',
        ' col*=uExp; col=aces(col); col=pow(col,vec3(1./2.2));',
        ' col=mix(col,col*vec3(.9,1.,1.12),.6); col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.06);',
        ' col*=1.-uVig*smoothstep(.2,1.,length(c)*1.35);',
        ' col+=(hash(vUv*uRes+uTime)-.5)*.04;',
        ' gl_FragColor=vec4(col,1.);',
        '}'].join('\n')
    });
    var qMesh = new T.Mesh(qGeo, accMat); qScene.add(qMesh);
    var accRead = rtA, accWrite = rtB, firstFrame = true;

    /* ---- cameră ---- */
    var finalDist = ((portrait ? .88 : .74) / Math.tan(cam.fov * Math.PI / 360));
    var P0 = new T.Vector3(0, 1.55, portrait ? 13.5 : 13), P1 = new T.Vector3(0, 3.6, portrait ? 8.6 : 8), P2 = new T.Vector3(0, 1.42, .4 + finalDist);
    var L0 = new T.Vector3(0, 1.25, 0), L1 = new T.Vector3(0, 1.8, 0), L2 = new T.Vector3(0, 1.32, .4), tmp = new T.Vector3(), look = new T.Vector3();
    var CROWD = 3.0, CLEAR = 4.4, RISE = 6.1, PUSH = 8.0, PANEL = 8.0;
    var SPEED = +((location.hash.match(/atmspeed=(\d+)/) || [0, 1])[1]) || 1;
    var t = 0, last = 0, raf = 0, running = false, panelFired = false, doneFired = false, frames = 0, accT = 0, lowQ = false;

    function render(dt) {
      /* 1) reflexie */
      ground.visible = false; updateReflection(); var cp = cam; var saveP = cp.position.clone();
      var tmpCam = vcam; renderer.setRenderTarget(rtRefl); renderer.clear(); renderer.render(scene, tmpCam); ground.visible = true;
      groundMat.uniforms.uCam.value.copy(cam.position); groundMat.uniforms.uTime.value = t;
      /* 2) scena */
      renderer.setRenderTarget(rtScene); renderer.clear(); renderer.render(scene, cam);
      /* 3) acumulare (long exposure) – se estompează după ce oamenii pleacă */
      var k = t < CROWD ? .66 : clamp(.66 - (t - CROWD) * .7, 0, .66); if (firstFrame) { k = 0; firstFrame = false; }
      accMat.uniforms.tCur.value = rtScene.texture; accMat.uniforms.tPrev.value = accRead.texture; accMat.uniforms.uK.value = k; qMesh.material = accMat;
      renderer.setRenderTarget(accWrite); renderer.render(qScene, qCam);
      var tt = accRead; accRead = accWrite; accWrite = tt;
      /* 4) final pe ecran */
      finMat.uniforms.tAcc.value = accRead.texture; finMat.uniforms.uTime.value = (t * 37) % 100; qMesh.material = finMat;
      renderer.setRenderTarget(null); renderer.render(qScene, qCam);
    }

    function frame(now) {
      if (!running) return;
      var rawDt = (now - last) / 1000, dt = Math.min(.05, rawDt) * SPEED; last = now; t += dt;
      frames++; if (frames > 6 && frames < 60) accT += rawDt; if (frames === 60 && !lowQ && accT / 53 > .045) lowerQuality();
      /* oameni */
      for (var i = 0; i < folks.length; i++) {
        var f = folks[i], p = f.p, g = p.g;
        if (f.mode === 'gone') continue;
        if (t >= CROWD + f.delay * .6 && f.mode !== 'leave') { f.mode = 'leave'; f.dir = (f.x >= 0 ? 1 : -1); f.speed = rnd(8, 12); f.loiter = false; }
        if (f.mode === 'walk') {
          if (f.loiter) { f.x += Math.sin(t * 3 + f.jit) * .6 * dt; f.z += Math.cos(t * 2.4 + f.jit) * .5 * dt; f.z = clamp(f.z, 1.7, 2.4); f.dirV = Math.sin(t * 1.5 + f.jit) > 0 ? 1 : -1; }
          else { f.x += f.dir * f.speed * dt; if (f.x > spread + 1) { f.x = -spread - 1; f.z = rnd(1.9, 3.9); } else if (f.x < -spread - 1) { f.x = spread + 1; f.z = rnd(1.9, 3.9); } }
        } else if (f.mode === 'leave') { f.x += f.dir * f.speed * dt; if (Math.abs(f.x) > spread + 4) { f.mode = 'gone'; g.visible = false; continue; } }
        f.ph += (f.mode === 'leave' ? 15 : 2.6 + f.speed * 1.9) * dt;
        var sw = Math.sin(f.ph), mv = f.loiter && f.mode === 'walk' ? .22 : 1;
        var s2 = Math.sin(f.ph + Math.PI);
        p.legs[0].rotation.x = sw * .62 * mv; p.legs[1].rotation.x = s2 * .62 * mv; p.knees[0].rotation.x = Math.max(0, -Math.cos(f.ph)) * .95 * mv; p.knees[1].rotation.x = Math.max(0, Math.cos(f.ph)) * .95 * mv;
        p.arms[0].rotation.x = s2 * .5 * mv; p.arms[1].rotation.x = sw * .5 * mv; p.elbows[0].rotation.x = -.35 - Math.max(0, s2) * .5 * mv; p.elbows[1].rotation.x = -.35 - Math.max(0, sw) * .5 * mv;
        p.hips.rotation.y = sw * .1 * mv; p.hips.rotation.x = f.mode === 'leave' ? .14 : .04;
        var dirv = f.loiter && f.mode === 'walk' ? (f.dirV || 1) : f.dir;
        g.position.set(f.x, Math.abs(sw) * .035 * p.sc, f.z); g.rotation.y = dirv > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      for (var c = 0; c < cars.length; c++) { var cr = cars[c]; cr.g.position.x += cr.dir * cr.sp * dt * (t > CROWD ? .4 : 1); if (cr.g.position.x > 22) cr.g.position.x = -22; if (cr.g.position.x < -22) cr.g.position.x = 22; }
      for (var q = 0; q < RN; q++) { var o = q * 6; rpos[o + 1] -= 17 * dt; rpos[o + 4] -= 17 * dt; if (rpos[o + 1] < 0) { var ox = rnd(-9, 9), oz = rnd(0, 12); rpos[o] = ox; rpos[o + 2] = oz; rpos[o + 1] = rnd(7, 9); rpos[o + 3] = ox - .02; rpos[o + 4] = rpos[o + 1] + .7; rpos[o + 5] = oz; } }
      rg.attributes.position.needsUpdate = true;
      var fl = 1 + Math.sin(t * 9) * .035 + (Math.random() < .02 ? -.12 : 0);
      blueL.intensity = 1.7 * fl * (1 - .7 * near); blueL2.intensity = 1.0 * (1 - .7 * near); for (var hs = 0; hs < 3; hs++) haloS[hs].material.opacity = haloO[hs] * (1 - .92 * near) * (1 + Math.sin(t * 2) * .05); finMat.uniforms.uBloom.value = .55 - .38 * near; finMat.uniforms.uExp.value = 1 - .22 * near;
      lampL[0].intensity = 1.5 + Math.sin(t * 14) * .1; lampL[1].intensity = 1.5 + Math.sin(t * 11 + 1) * .1;
      if (cb && cb.onTime) { var vis = t < CLEAR; var mins = (23 * 60 + 41 + Math.floor(Math.min(t, CROWD) * 38)) % 1440; cb.onTime(('0' + Math.floor(mins / 60)).slice(-2) + ':' + ('0' + (mins % 60)).slice(-2), vis); }
      /* cameră + mână liberă */
      var sh = Math.min(1, t * .5) * (t < RISE ? 1 : .35);
      if (t < CLEAR) { cam.position.set(Math.sin(t * .8) * .12, P0.y + Math.sin(t * .5) * .03, P0.z - t * .04); look.copy(L0); }
      else if (t < RISE) { var k = ease((t - CLEAR) / (RISE - CLEAR)); tmp.set(0, P0.y, P0.z - CLEAR * .04); cam.position.lerpVectors(tmp, P1, k); look.lerpVectors(L0, L1, k); }
      else { var k2 = ease((t - RISE) / (PUSH - RISE)); near = k2; cam.position.lerpVectors(P1, P2, k2); look.lerpVectors(L1, L2, k2); }
      cam.position.x += Math.sin(t * 2.3) * .012 * sh; cam.position.y += Math.sin(t * 3.1 + 1) * .01 * sh;
      cam.lookAt(look);
      if (t >= PANEL && !panelFired) { panelFired = true; if (cb && cb.onPanel) cb.onPanel(); }
      if (panelFired && cb && cb.onLayout) cb.onLayout(getLayout());
      render(dt);
      if (t >= PUSH + .4 && !doneFired) { doneFired = true; if (cb && cb.onDone) cb.onDone(); }
      raf = requestAnimationFrame(frame);
    }
    function getLayout() {
      var Wc = host.clientWidth || innerWidth, Hc = host.clientHeight || innerHeight, v = new T.Vector3();
      cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); shelf.updateMatrixWorld(true);
      function bb(pts) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(function (p) { p.project(cam); var X = (p.x + 1) / 2 * Wc, Y = (1 - p.y) / 2 * Hc; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
      function sp(px, py) { return shelf.localToWorld(new T.Vector3((px / 512 - .5) * .44, .03, -((.5 - py / 628) * .54))); }
      var keys = []; for (var i = 0; i < 12; i++) { var r = bb([sp(kx(i), ky(i)), sp(kx(i) + 142, ky(i)), sp(kx(i), ky(i) + 126), sp(kx(i) + 142, ky(i) + 126)]); r.k = KID[i]; r.i = i; keys.push(r); }
      var slot = bb([new T.Vector3(-.25, .75, .41), new T.Vector3(.25, .75, .41), new T.Vector3(-.25, .69, .41), new T.Vector3(.25, .69, .41)]);
      return { keys: keys, slot: slot };
    }
    function sizeRTs() { pw = Math.floor((host.clientWidth || innerWidth) * PR); ph = Math.floor((host.clientHeight || innerHeight) * PR); rtScene.setSize(pw, ph); rtA.setSize(pw, ph); rtB.setSize(pw, ph); rtRefl.setSize(Math.floor(pw / 2), Math.floor(ph / 2)); finMat.uniforms.uRes.value.set(pw, ph); firstFrame = true; }
    function lowerQuality() { lowQ = true; PR = 1; renderer.setPixelRatio(1); renderer.setSize(host.clientWidth || innerWidth, host.clientHeight || innerHeight); sizeRTs(); }
    function resize() { var w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); sizeRTs(); }
    window.addEventListener('resize', resize);
    return {
      run: function () { running = true; last = performance.now(); raf = requestAnimationFrame(frame); },
      jumpToEnd: function () { t = Math.max(t, PUSH); },
      setScreen: function (o) { for (var k in o) scrSt[k] = o[k]; drawScreen(); },
      flashKey: function (i) { drawKeypad(i); setTimeout(function () { drawKeypad(-1); }, 130); },
      setSlot: function (on) { slotM.color.setRGB(on ? .25 : .05, on ? 1.8 : .25, on ? .55 : .1); },
      getLayout: getLayout,
      stop: function () { running = false; cancelAnimationFrame(raf); window.removeEventListener('resize', resize); try { rtScene.dispose(); rtA.dispose(); rtB.dispose(); rtRefl.dispose(); renderer.dispose(); } catch (_) {} if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement); }
    };
  };
})();
