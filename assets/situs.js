// Situs Ojekbe: bahasa, mode, dan kamera studio yang mengikuti gulir
(function () {
  'use strict';
  var root = document.documentElement, T = window.THREE, S = window.STUDIO;
  var $ = function (s, d) { return (d || document).querySelector(s); }, $$ = function (s, d) { return Array.prototype.slice.call((d || document).querySelectorAll(s)); };
  var tenang = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var jepit = function (v, a, b) { return Math.min(b, Math.max(a, v)); }, halus = function (v) { v = jepit(v, 0, 1); return v * v * (3 - 2 * v); }, campur = function (a, b, t) { return a + (b - a) * t; };
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* mode privat */ } } };
  var aktif = 'ojek', warna = 'perak', langkah = 0, kotor = 3;

  /* ================= bahasa, mode, tombol ================= */
  function en() { return root.lang === 'en'; }
  function isiLangkah() { var h = $$('#cara-daftar h3')[langkah]; $('#ke').textContent = langkah + 1; $('#ke-nama').textContent = h.textContent; }
  function setLang(l) {
    $$('[data-en]').forEach(function (el) { if (el.dataset.id === undefined) el.dataset.id = el.textContent; el.textContent = l === 'en' ? el.dataset.en : el.dataset.id; });
    $$('[data-en-html]').forEach(function (el) { if (el.dataset.idHtml === undefined) el.dataset.idHtml = el.innerHTML; el.innerHTML = l === 'en' ? el.dataset.enHtml : el.dataset.idHtml; });
    root.lang = l; $$('#lang [data-l]').forEach(function (x) { x.classList.toggle('off', x.dataset.l !== l); });
    $$('[data-hitung]').forEach(function (e) { e.textContent = angka(e, 1); });
    store.set('ojekbe-lang', l); isiLangkah();
  }
  function setMode(m) { if (m === 'dark') root.dataset.mode = 'dark'; else delete root.dataset.mode; store.set('ojekbe-mode', m); kotor = 3; }
  function angka(e, k) { var n = Math.round(+e.dataset.hitung.replace('.', '') * k); return n.toLocaleString(en() ? 'en-US' : 'id-ID'); }
  setLang(store.get('ojekbe-lang') === 'en' ? 'en' : 'id');
  $('#lang').addEventListener('click', function () { setLang(en() ? 'id' : 'en'); });
  $('#mode').addEventListener('click', function () { setMode(root.dataset.mode === 'dark' ? 'light' : 'dark'); });
  var menu = $('#menu'), buka = $('#buka');
  function bukaMenu(b) { menu.classList.toggle('buka', b); buka.setAttribute('aria-expanded', b); }
  buka.addEventListener('click', function (e) { e.stopPropagation(); bukaMenu(!menu.classList.contains('buka')); });
  document.addEventListener('click', function () { bukaMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') bukaMenu(false); });
  $$('[data-salin]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = $('[data-salin-teks]', b);
      function kabar(i, e) { t.textContent = en() ? e : i; setTimeout(function () { t.textContent = en() ? t.dataset.en : t.dataset.id; }, 1800); }
      var gagal = function () { kabar('Kode: OJEKBE50', 'Code: OJEKBE50'); };
      try { navigator.clipboard.writeText('OJEKBE50').then(function () { kabar('Tersalin', 'Copied'); }, gagal); } catch (e) { gagal(); }
    });
  });
  function pilihLayanan(k) {
    aktif = k; kotor = 3;
    $$('#tukar [data-layanan]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.layanan === k); });
    $$('[data-kolom]').forEach(function (b) { b.classList.toggle('aktif', b.dataset.kolom === k); });
  }
  $$('button[data-layanan]').forEach(function (b) { b.addEventListener('click', function () { pilihLayanan(b.dataset.layanan); }); });
  pilihLayanan('ojek');
  var warnaDipilih = false;
  function pilihWarna(k) { warna = k; kotor = 3; $$('[data-warna]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.warna === k); }); }
  $$('[data-warna]').forEach(function (b) { b.addEventListener('click', function () { warnaDipilih = true; pilihWarna(b.dataset.warna); }); });

  var amatMuncul = new IntersectionObserver(function (e) {
    e.forEach(function (x) {
      if (!x.isIntersecting) return;
      x.target.classList.add('tampak'); amatMuncul.unobserve(x.target);
      $$('[data-hitung]', x.target).forEach(function (h) {
        if (tenang) return; var m = performance.now();
        (function f(n) { var k = jepit((n - m) / 1300, 0, 1); h.textContent = angka(h, 1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(f); })(m);
      });
    });
  }, { threshold: 0.12 });
  $$('[data-muncul]').forEach(function (e) { amatMuncul.observe(e); });
  window.addEventListener('scroll', function () { $('#nav').classList.toggle('turun', window.scrollY > window.innerHeight * 0.6); }, { passive: true });
  function posisiCara() {
    var c = $('#cara'), r = c.getBoundingClientRect(), k = jepit(-r.top / (r.height - window.innerHeight), 0, 1), n = Math.min(2, Math.floor(k * 3));
    $('#garis').style.left = (k * 100).toFixed(1) + '%';
    if (n !== langkah) { langkah = n; $$('#cara-daftar li').forEach(function (l, i) { l.classList.toggle('aktif', i === n); }); isiLangkah(); }
    return k;
  }

  /* ================= cadangan tanpa 3D ================= */
  function cadangan() {
    root.classList.add('tanpa3d'); root.classList.remove('intro'); $('#muat').classList.add('selesai');
    $$('canvas.ikon3d').forEach(function (c) { var g = new Image(); g.className = 'ikon3d'; g.alt = ''; g.src = 'assets/ikon/' + c.dataset.ikon + '.webp'; c.replaceWith(g); });
    window.addEventListener('scroll', posisiCara, { passive: true });
  }
  var R, RI;
  try {
    if (!T || !S || !window.MOTOR_OJEKBE || !window.MODEL) throw 0;
    R = new T.WebGLRenderer({ canvas: $('#kanvas'), antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { cadangan(); return; }

  /* ================= studio ================= */
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.05; R.setClearColor(0, 0); R.autoClear = false;
  var s = new T.Scene(), kam = new T.PerspectiveCamera(26, 1, 0.08, 40), M = S.buatMotor(), pantulan = new T.Group();
  var envTerang = S.cahaya(R, false), envGelap = S.cahaya(R, true);
  s.add(M.akar);

  // layar ponsel di setang memakai tangkapan layar aplikasi
  var gambar = new Image(); gambar.onload = function () {
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 1108; var k = Math.max(512 / gambar.width, 1108 / gambar.height); x.drawImage(gambar, (512 - gambar.width * k) / 2, 0, gambar.width * k, gambar.height * k);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; M.M.ponsel.map = t; M.M.ponsel.needsUpdate = true; kotor = 3;
  }; gambar.src = window.LAYAR_OJEKBE.ojek || window.LAYAR_OJEKBE.beranda;

  // logo Ojekbe di sisi boks dan tas
  var gl = new Image(); gl.onload = function () {
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 256; x.fillStyle = '#f4f6f6'; x.fillRect(0, 0, 512, 256); var k = Math.min(420 / gl.width, 190 / gl.height); x.drawImage(gl, (512 - gl.width * k) / 2, (256 - gl.height * k) / 2, gl.width * k, gl.height * k);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; M.M.merek.map = t; M.M.merek.needsUpdate = true; mini(); kotor = 3;
  }; gl.src = window.LAYAR_OJEKBE.logo;

  // bayangan di lantai
  var bayang = new T.Mesh(new T.PlaneGeometry(3.8, 2.6), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: null }, k: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 u;void main(){vec2 d=abs(u-.5)*2.;float e=smoothstep(1.,.45,d.x)*smoothstep(1.,.4,d.y);float a=max(0.,texture2D(t,u).r-.03)*e;gl_FragColor=vec4(vec3(.02),clamp(a*1.05,0.,.92)*k);}'
  })); bayang.rotation.x = -Math.PI / 2; bayang.position.y = 0.001; bayang.renderOrder = -2; s.add(bayang);
  var gb = new Image(); gb.onload = function () { var t = new T.Texture(gb); t.needsUpdate = true; bayang.material.uniforms.t.value = t; kotor = 3; }; gb.src = window.MOTOR_OJEKBE.bayangan;

  // tulisan raksasa di belakang motor
  var kataMat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), kata = new T.Mesh(new T.PlaneGeometry(4, 1.25), kataMat), kataInduk = new T.Group();
  kata.position.set(0, 0.62, -1.25); kata.renderOrder = -1; kataInduk.add(kata); s.add(kataInduk);
  function tulisKata() {
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2048; c.height = 640; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.font = '400 780px Saira, Arial, sans-serif';
    try { x.fontStretch = 'expanded'; } catch (e) { /* peramban lama */ }
    var m = x.measureText('OJEK'), w = m.width, a = m.actualBoundingBoxAscent; x.setTransform(2000 / w, 0, 0, 610 / a, 24, 625); x.fillText('OJEK', 0, -(m.actualBoundingBoxDescent || 0) * 0.5);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; kataMat.map = t; kataMat.needsUpdate = true; kotor = 3;
  }
  tulisKata(); if (document.fonts && document.fonts.load) document.fonts.load('400 40px Saira', 'OJEK').then(tulisKata, function () {});

  // garis angin yang mengalir di sekeliling motor
  var angin = (function () {
    var P = [], A = [], idx = [], n = 0, N = 90, acak = function (i) { var v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
    var tb = function (x) { return Math.exp(-Math.pow(Math.abs(x + 0.02) / 1.05, 3.2)); };
    for (var i = 0; i < 210; i++) {
      var y0 = 0.05 + Math.pow(acak(i), 0.8) * 1.75, z0 = (acak(i + 500) - 0.5) * 3.0, a0 = acak(i + 900), pj = 0.25 + acak(i + 77) * 0.5;
      for (var j = 0; j < N; j++) {
        var x = 3.6 - j / (N - 1) * 7.6, b = tb(x), dy = (y0 - 0.55) / 0.62, dz = z0 / 0.30, r = Math.sqrt(dy * dy + dz * dz) || 0.01, r2 = Math.sqrt(r * r + 1.25 * b), g = x < -0.9 ? Math.sin((x + i) * 4) * 0.02 * jepit(-x - 0.9, 0, 1) : 0;
        P.push(x, Math.max(0.02, 0.55 + dy / r * r2 * 0.62 + g), dz / r * r2 * 0.30 + g); A.push(j / N, a0, pj, 0);
        if (j) idx.push(n - 1, n); n++;
      }
    }
    var g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g2.setAttribute('a', new T.Float32BufferAttribute(A, 4)); g2.setIndex(idx);
    var m = new T.LineSegments(g2, new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { w: { value: 0 }, k: { value: 0 }, c: { value: new T.Color(0, 0, 0) } },
      vertexShader: 'attribute vec4 a;varying vec4 v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float w,k;uniform vec3 c;varying vec4 v;void main(){float f=fract(v.x*1.15-w*(.16+v.z*.12)+v.y);float d=smoothstep(0.,v.z,f)*smoothstep(v.z+.06,v.z,f);float e=smoothstep(0.,.12,v.x)*smoothstep(1.,.8,v.x);gl_FragColor=vec4(c,(d*.62+.05)*e*k);}'
    })); m.frustumCulled = false; m.visible = false; s.add(m); return m;
  })();

  // pantulan lantai: motor digambar terbalik ke gambar kecil, lalu ditempel samar
  var RT = new T.WebGLRenderTarget(4, 4, { samples: 2 }), layarP = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { t: { value: RT.texture }, k: { value: 0.2 }, p: { value: new T.Vector2() } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'uniform sampler2D t;uniform float k;uniform vec2 p;varying vec2 u;void main(){vec4 c=vec4(0.);float n=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){vec2 d=vec2(float(i),float(j));float w=exp(-dot(d,d)*.16);c+=texture2D(t,u+d*p*1.6)*w;n+=w;}c/=n;gl_FragColor=vec4(c.rgb/max(c.a,.001),c.a*k);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
  })); layarP.frustumCulled = false; var sP = new T.Scene(), kP = new T.PerspectiveCamera(); sP.add(layarP);

  /* ================= urutan kamera ================= */
  // sudut az: 0 dari samping kanan, 90 dari depan; geser: letak motor di layar; hp: pengganti untuk layar tegak
  var K = [
    ['#atas', 0, { az: 36, el: 7, d: 4.9, y: 0.56, gx: 0.005, gy: -0.065, kata: 1, hp: { d: 6.6, gx: 0, gy: -0.10 } }],
    ['#ide', 0, { az: 14, el: 6, d: 4.2, y: 0.6, gx: 0.15, gy: -0.03, hp: { gy: -0.15, gx: 0, d: 6.6 } }],
    ['#angka', 0, { az: 60, el: 7, d: 5.3, y: 0.6, gx: 0.08, gy: -0.14, hp: { gy: -0.17, d: 6.3, gx: 0 } }],
    ['#cara', 0, { az: 52, el: 26, d: 4.1, y: 0.55, gx: 0.15, gy: 0, angin: 1, sapu: 1.15, hp: { gy: -0.05, gx: 0, d: 6.2 } }],
    ['#cara', 1, { az: -34, el: 22, d: 4.1, y: 0.55, gx: 0.15, gy: 0, angin: 1, sapu: -1.25, hp: { gy: -0.05, gx: 0, d: 6.2 } }],
    ['#detail-ponsel', 0, { az: -112, el: 34, d: 1.12, x: 0.29, y: 1.1, z: 0, gx: 0.14, gy: -0.03, hp: { gy: -0.14, gx: 0, d: 1.35 } }],
    ['#detail-helm', 0, { az: 42, el: 9, d: 1.75, x: -0.52, y: 0.94, z: 0, gx: 0.13, gy: -0.04, hp: { gy: -0.18, gx: 0, d: 2.4 } }],
    ['#detail-boks', 0, { az: -44, el: 14, d: 2.5, x: -0.62, y: 0.98, z: 0, gx: 0.15, gy: -0.02, muatan: 'boks', hp: { gy: -0.18, gx: 0, d: 3.2 } }],
    ['#fitur', 0, { az: -18, el: 8, d: 4.4, y: 0.6, gx: 0, gy: 0, kabut: 0.25, hp: { d: 6.4 } }],
    ['#warna', 0, { az: 34, el: 8, d: 4.4, y: 0.58, gx: 0.15, gy: 0, hp: { gy: -0.13, gx: 0, d: 6.6 } }],
    ['#warna', 1, { az: 394, el: 10, d: 4.4, y: 0.58, gx: 0.15, gy: 0, hp: { gy: -0.13, gx: 0, d: 6.6 } }],
    ['#layanan', 0, { az: 372, el: 6, d: 4.9, y: 0.6, gx: 0, gy: 0.13, kabut: 0.3, hp: { d: 6.6, gy: 0.05 } }],
    ['#mitra', 0, { az: 312, el: 8, d: 4.2, y: 0.6, gx: 0.19, gy: 0, hp: { gy: -0.15, gx: 0, d: 6.0 } }],
    ['#mitra-langkah', 0.5, { az: 300, el: 8, d: 4.0, y: 0.6, gx: 0.1, gy: 0, kabut: 0.45 }],
    ['#warung', 0, { az: 396, el: 9, d: 4.9, y: 0.74, gx: 0.2, gy: 0, muatan: 'tas', hp: { gy: -0.13, gx: 0, d: 6.8 } }],
    ['#warung-langkah', 0.5, { az: 410, el: 8, d: 4.4, y: 0.74, gx: 0.1, gy: 0, muatan: 'tas', kabut: 0.45 }],
    ['#kontak', 0, { az: 424, el: 6, d: 4.9, y: 0.62, gx: 0.17, gy: -0.09, hp: { gy: -0.21, gx: 0, d: 6.6 } }]
  ];
  var KUNCI = ['az', 'el', 'd', 'x', 'y', 'z', 'gx', 'gy', 'kata', 'angin', 'sapu', 'kabut'], DASAR = { x: 0, z: 0, kata: 0, angin: 0, sapu: -3, kabut: 0 };
  var W = 0, H = 0, tegak = false, urutan = [], rasio = Math.min(window.devicePixelRatio || 1, 2);
  function ukur() {
    W = root.clientWidth; H = $('.latar').clientHeight; tegak = W / H < 0.9;
    R.setPixelRatio(rasio); R.setSize(W, H, false); RT.setSize(Math.round(W * 0.6), Math.round(H * 0.6)); layarP.material.uniforms.p.value.set(1 / (W * 0.6), 1 / (H * 0.6));
    kam.aspect = W / H; var vh = window.innerHeight, maks = root.scrollHeight - vh;
    urutan = K.map(function (k) {
      var e = $(k[0]), t = e.getBoundingClientRect().top + window.scrollY, o = {}, a = k[2];
      KUNCI.forEach(function (n) { o[n] = tegak && a.hp && a.hp[n] !== undefined ? a.hp[n] : a[n] !== undefined ? a[n] : DASAR[n]; });
      if (!tegak && W / H < 1.35) { o.gx *= 0.7; o.d *= 1.35 / Math.max(W / H, 1.05); }
      if (tegak) o.d *= jepit(0.56 / (W / H), 0.86, 1.35);
      if (tegak && vh < 740 && (k[0] === '#angka' || k[0] === '#kontak')) { o.d *= 1.4; o.gy = k[0] === '#angka' ? -0.27 : -0.33; }
      if (!tegak && vh < 560 && k[0] === '#angka') { o.d *= 1.5; o.gy = -0.3; }
      o.muatan = a.muatan; o.s = Math.min(maks, t + k[1] * (e.offsetHeight - vh)); return o;
    });
    kotor = 3;
  }
  var kini = null;
  function tuju(y) {
    var i = 0; while (i < urutan.length - 1 && urutan[i + 1].s <= y) i++;
    var a = urutan[i], b = urutan[Math.min(i + 1, urutan.length - 1)], t = b.s > a.s ? (y - a.s) / (b.s - a.s) : 0, o = {};
    // di dalam satu bagian gerak rata, antarbagian melambat di ujung
    var hh = K[i][0] === (K[i + 1] || [])[0] ? jepit(t, 0, 1) : halus(t);
    KUNCI.forEach(function (n) { o[n] = campur(a[n], b[n], hh); });
    o.sapu = a.sapu > -3 && b.sapu > -3 ? o.sapu : -3;
    o.muatan = (t < 0.5 ? a : b).muatan; return o;
  }

  /* ================= gambar kecil tombol layanan ================= */
  function mini() {
    var c = R.getSize(new T.Vector2()), k = new T.PerspectiveCamera(20, 132 / 80, 0.1, 20); k.position.set(1.6, 1.1, 5.0); k.lookAt(-0.08, 0.68, 0);
    kataInduk.visible = bayang.visible = false; s.environment = envTerang; s.environmentIntensity = 1; R.setPixelRatio(1); R.setSize(132, 80, false);
    ['ojek', 'barang', 'makan'].forEach(function (n) { M.G.boks.visible = n === 'barang'; M.G.tas.visible = n === 'makan'; M.G.helm.visible = n === 'ojek'; R.clear(); R.render(s, k); $('[data-mini=' + n + ']').getContext('2d').drawImage(R.domElement, 0, 0); });
    M.G.boks.visible = M.G.tas.visible = false; M.G.helm.visible = kataInduk.visible = bayang.visible = true; R.setPixelRatio(rasio); R.setSize(c.x, c.y, false);
  }

  /* ================= ikon kecil 3D ================= */
  RI = new T.WebGLRenderer({ antialias: true, alpha: true }); RI.setSize(128, 128, false); RI.toneMapping = T.NeutralToneMapping; RI.setClearColor(0, 0);
  var envI = S.cahaya(RI, false), kamI = new T.PerspectiveCamera(24, 1, 0.1, 50), modelIkon = {}; kamI.position.z = 6.3;
  var ikon = $$('canvas.ikon3d').map(function (c, i) { return { c: c, x: c.getContext('2d'), lihat: false, putar: 0, i: i, siap: false }; });
  var amatI = new IntersectionObserver(function (e) { e.forEach(function (x) { ikon.forEach(function (k) { if (k.c === x.target) k.lihat = x.isIntersecting; }); }); }, { rootMargin: '40px' });
  ikon.forEach(function (k) { k.c.width = k.c.height = 128; amatI.observe(k.c); (k.c.closest('[data-putar]') || k.c).addEventListener('pointerenter', function () { if (!tenang && k.putar < 0.1) k.putar = 1; }); });
  function ambilIkon(n) {
    if (!modelIkon[n]) { var d = window.MODEL.IKON[n](), q = new T.Scene(), g = new T.Group(), p = new T.Group(), l = new T.DirectionalLight(0xffffff, 1.6); q.environment = envI; q.environmentIntensity = 0.9; l.position.set(3, 5, 6); q.add(l); p.add(d[0]); g.add(p); g.scale.setScalar(d[1]); g.rotation.x = d[3]; q.add(g); modelIkon[n] = { s: q, p: p, y: d[2] }; }
    return modelIkon[n];
  }
  var giliran = 0;
  function gambarIkon(t, dt) {
    var ada = ikon.filter(function (k) { return k.lihat && (!tenang || !k.siap); }), n = Math.min(ada.length, 3);
    ada.forEach(function (k) { if (k.putar > 0) k.putar = Math.max(0, k.putar - dt / 1.1); });
    for (var j = 0; j < n; j++) {
      var k = ada[(giliran + j) % ada.length], d = ambilIkon(k.c.dataset.ikon);
      d.p.rotation.y = d.y + (tenang ? 0 : Math.sin(t * 0.9 + k.i * 1.1) * 0.3) + (k.putar > 0 ? Math.PI * 2 * (1 - Math.pow(k.putar, 3)) : 0);
      RI.render(d.s, kamI); k.x.clearRect(0, 0, 128, 128); k.x.drawImage(RI.domElement, 0, 0); k.siap = true;
    }
    giliran = ada.length ? (giliran + n) % ada.length : 0;
  }

  /* ================= putaran gambar ================= */
  var tetikus = { x: 0, y: 0, hx: 0, hy: 0 }, nyala = 0, mulai = 0, lalu = 0, lambat = 0.016, hitungan = 0, gerakBoks = 0, gerakTas = 0, gerakHelm = 1, cat = new T.Color(), v3 = new T.Vector3(), yTampil = null, sebelum = '';
  window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { tetikus.x = e.clientX / W * 2 - 1; tetikus.y = e.clientY / H * 2 - 1; } }, { passive: true });
  window.addEventListener('resize', ukur); window.addEventListener('load', ukur); if (window.ResizeObserver) new ResizeObserver(ukur).observe($('main'));
  var TITIK = { ponsel: [0.35, 1.20, 0.036], helm: [-0.5, 1.03, 0.13], boks: [-0.80, 1.2, 0.216] }, SISI = { boks: 1 };
  if (tenang) nyala = 1;

  function bingkai(ms) {
    requestAnimationFrame(bingkai);
    var t = ms / 1000, nyata = Math.min(0.3, t - lalu || 0.016), dt = Math.min(0.05, nyata); lalu = t; hitungan++;
    if (!mulai) { mulai = t; }
    var gelap = root.dataset.mode === 'dark', targetNyala = gelap ? 0 : (t - mulai > 1.25 || tenang ? 1 : 0);
    if (t - mulai > 1.25) root.classList.remove('intro');
    nyala += jepit(targetNyala - nyala, -nyata / 1.4, nyata / 1.4);
    var h = 1 - Math.exp(-dt * 7); tetikus.hx += (tetikus.x - tetikus.hx) * h * 0.6; tetikus.hy += (tetikus.y - tetikus.hy) * h * 0.6; if (tenang) tetikus.hx = tetikus.hy = 0;
    var y = window.scrollY; if (yTampil === null || tenang) yTampil = y; else yTampil += (y - yTampil) * h;
    if (Math.abs(y - yTampil) < 0.2) yTampil = y;
    var kc = posisiCara(), o = tuju(yTampil); kini = o;

    // warna berganti sendiri saat bagian warna digulir, sampai pengunjung memilih
    var w = $('#warna').getBoundingClientRect(), kw = -w.top / (w.height - window.innerHeight);
    if (!warnaDipilih) { var DW = ['perak', 'toska', 'hitam', 'putih', 'biru', 'jingga'], baru = kw > 0 && kw < 1 ? DW[Math.min(5, Math.floor(kw * 6))] : 'perak'; if (baru !== warna) pilihWarna(baru); }
    var c = S.WARNA[warna], hc = tenang ? 1 : 1 - Math.exp(-dt * 6); cat.set(c[0]); M.M.cat.color.lerp(cat, hc); M.M.cat.metalness += (c[1] - M.M.cat.metalness) * hc; M.M.cat.roughness += (c[2] - M.M.cat.roughness) * hc;
    var terangCat = cat.r + cat.g + cat.b; M.M.logo.color.set(terangCat > 0.55 ? '#0c1413' : '#e6eaea');

    var muat = o.muatan || (aktif === 'barang' ? 'boks' : aktif === 'makan' ? 'tas' : ''), hm = tenang ? 1 : dt * 2.1;
    gerakBoks += jepit((muat === 'boks' ? 1 : 0) - gerakBoks, -hm, hm); gerakTas += jepit((muat === 'tas' ? 1 : 0) - gerakTas, -hm, hm); gerakHelm += jepit((muat ? 0 : 1) - gerakHelm, -hm, hm);
    [['boks', gerakBoks], ['tas', gerakTas], ['helm', gerakHelm]].forEach(function (a) { var g = M.G[a[0]], q = halus(jepit(a[1] * 2 - 1, 0, 1)); g.visible = q > 0.01; g.position.y = (1 - q) * 0.5; g.scale.setScalar(1); g.rotation.y = 0; });

    var bergerak = [o.az, o.el, o.d, o.gx, o.sapu, o.kabut].map(function (v) { return v.toFixed(4); }).join() + tetikus.hx.toFixed(3) + tetikus.hy.toFixed(3) + nyala.toFixed(3) + M.M.cat.color.getHexString() + gerakBoks.toFixed(2) + gerakTas.toFixed(2) + gerakHelm.toFixed(2) + aktif;
    if (bergerak !== sebelum || (o.angin > 0.01 && !tenang)) kotor = Math.max(kotor, 1); sebelum = bergerak;
    gambarIkon(t, dt);
    if (kotor <= 0) return; kotor--;

    // cahaya
    var g = gelap && nyala < 0.02; s.environment = nyala < 0.3 ? envGelap : envTerang; s.environmentIntensity = nyala < 0.3 ? 1.15 - nyala * 1.5 : campur(0.12, 1, halus((nyala - 0.3) / 0.7));
    bayang.material.uniforms.k.value = campur(0.75, 0.95, nyala);
    M.M.lampu.emissiveIntensity = campur(2.2, 1.1, nyala); M.M.merah.emissiveIntensity = campur(1.1, 0.55, nyala);
    var warnaKata = g || nyala < 0.3 ? 0.085 : campur(0.03, 0.045, nyala); kataMat.color.setRGB(warnaKata / 12, warnaKata / 12, warnaKata / 12); if (gelap) kataMat.color.setRGB(0.012, 0.013, 0.014);
    kataMat.opacity = o.kata; kataInduk.visible = o.kata > 0.01; kata.scale.setScalar(tegak ? 0.46 : 1); kata.position.y = tegak ? 1.5 : 0.68;
    M.u.sapu.value = o.sapu; M.u.sapuKuat.value = o.sapu > -3 ? halus(Math.min(kc, 1 - kc) * 14) : 0;
    angin.visible = o.angin > 0.01; if (angin.visible) { angin.material.uniforms.w.value = tenang ? 0 : t; angin.material.uniforms.k.value = halus((o.angin - 0.35) / 0.65) * (gelap ? 0.5 : 0.8); var ca = gelap ? 0.75 : 0.02; angin.material.uniforms.c.value.setRGB(ca, ca, ca); }
    $('#kabut').style.opacity = o.kabut;

    // kamera
    var az = (o.az + tetikus.hx * 3.2) * Math.PI / 180, el = (o.el - tetikus.hy * 1.4) * Math.PI / 180;
    kataInduk.rotation.y = 36 * Math.PI / 180;
    kam.position.set(o.x + Math.sin(az) * Math.cos(el) * o.d, o.y + Math.sin(el) * o.d, o.z + Math.cos(az) * Math.cos(el) * o.d); kam.lookAt(o.x, o.y, o.z);
    kam.setViewOffset(W, H, -o.gx * W, -o.gy * H, W, H); kam.updateMatrixWorld();

    // pantulan hanya saat lantai terlihat
    R.setRenderTarget(null); R.clear();
    if (o.d > 3 && o.kabut < 0.3) {
      M.akar.scale.y = -1; kataInduk.visible = bayang.visible = false; var an = angin.visible; angin.visible = false;
      R.setRenderTarget(RT); R.clear(); R.render(s, kam); R.setRenderTarget(null);
      M.akar.scale.y = 1; bayang.visible = true; kataInduk.visible = o.kata > 0.01; angin.visible = an;
      layarP.material.uniforms.k.value = campur(0.30, 0.16, nyala); R.render(sP, kP);
    }
    R.render(s, kam);

    // tanda titik pada bagian dekat
    $$('.titik').forEach(function (e) {
      var k = e.dataset.titik, r = e.parentNode.getBoundingClientRect(), a = 1 - Math.abs(r.top) / (window.innerHeight * 0.55), p = TITIK[k]; e.style.opacity = halus(a * 1.6);
      if (a > 0) { v3.set(p[0], p[1], p[2]).project(kam); e.style.transform = 'translate(' + ((v3.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - v3.y) / 2 * H).toFixed(1) + 'px)'; }
    });

    /* perangkat lambat memakai ketajaman lebih rendah */
    if (hitungan > 60) { lambat = lambat * 0.95 + dt * 0.05; if (hitungan % 60 === 0 && lambat > 0.03 && rasio > 0.8) { rasio = Math.max(0.8, rasio - 0.3); lambat = 0.016; ukur(); } }
  }

  ukur(); mini(); R.compile(s, kam);
  requestAnimationFrame(function () { $('#muat').classList.add('selesai'); requestAnimationFrame(bingkai); });
})();
