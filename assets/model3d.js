/* Kumpulan model 3D Ojekbe
   Semua bentuk dibuat dari kode, tidak ada berkas model terpisah
   Sumbu: x ke depan, y ke atas, z ke samping kanan pengendara */
(function () {
  'use strict';
  var T = window.THREE;
  if (!T) return;

  var WARNA = {
    teal: 0x12a3bf, tealTua: 0x0a5670, tealGelap: 0x06384a, kuning: 0xfacc15, oranye: 0xf59e0b,
    putih: 0xffffff, navy: 0x1c3550, hitam: 0x20272c, abu: 0xaab7bd, kulit: 0xe9ad80,
    daun: 0x35a35f, daunMuda: 0x7cc46a, tanah: 0xc58b4e, genteng: 0xd9693f, kardus: 0xd59a55, merah: 0xe0412f
  };

  /* ---------- bahan ---------- */
  var simpanan = {};
  function bahan(warna, kasar, logam, lain) {
    var kunci = [warna, kasar, logam, lain ? JSON.stringify(lain) : ''].join('|');
    if (!simpanan[kunci]) {
      simpanan[kunci] = new T.MeshStandardMaterial(Object.assign({
        color: warna, roughness: kasar === undefined ? 0.38 : kasar, metalness: logam || 0
      }, lain || {}));
    }
    return simpanan[kunci];
  }
  function cat(warna) {
    var kunci = 'cat|' + warna;
    if (!simpanan[kunci]) simpanan[kunci] = new T.MeshPhysicalMaterial({ color: warna, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 });
    return simpanan[kunci];
  }
  var krom = function () { return bahan(0xd8e0e4, 0.2, 1); };

  /* ---------- pembantu bentuk ---------- */
  function mesh(geo, mat, x, y, z) {
    var m = new T.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function bola(r, mat, x, y, z, sx, sy, sz) {
    var m = mesh(new T.SphereGeometry(r, 32, 24), mat, x, y, z);
    m.scale.set(sx || 1, sy || 1, sz || 1);
    return m;
  }
  function kotak(p, t, l, r, mat, x, y, z) { return mesh(new T.RoundedBoxGeometry(p, t, l, 5, r), mat, x, y, z); }
  function tabung(r1, r2, t, mat, x, y, z, seg) { return mesh(new T.CylinderGeometry(r1, r2, t, seg || 40), mat, x, y, z); }
  var ATAS = new T.Vector3(0, 1, 0);
  function ruas(a, b, r, mat, r2) {
    var A = new T.Vector3().fromArray(a), B = new T.Vector3().fromArray(b), d = B.clone().sub(A), n = d.length();
    var geo = r2 ? new T.CylinderGeometry(r2, r, n, 20) : new T.CapsuleGeometry(r, n, 8, 20);
    var m = mesh(geo, mat);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(ATAS, d.normalize());
    return m;
  }
  function pipa(titik, r, mat, tutup) {
    var k = new T.CatmullRomCurve3(titik.map(function (p) { return new T.Vector3().fromArray(p); }), !!tutup);
    return mesh(new T.TubeGeometry(k, 40, r, 14, !!tutup), mat);
  }
  function kotakBulat(w, h, r) {
    var s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
    s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    return s;
  }
  function ekstrusi(bentuk, tebal, tumpul, mat, halus) {
    var g = new T.ExtrudeGeometry(bentuk, { depth: Math.max(tebal - tumpul * 2, 0.001), bevelEnabled: true, bevelThickness: tumpul, bevelSize: tumpul, bevelOffset: -tumpul, bevelSegments: halus || 6, curveSegments: 28 });
    g.translate(0, 0, -Math.max(tebal - tumpul * 2, 0.001) / 2);
    return mesh(g, mat);
  }
  /* profil samping halus dari daftar titik */
  function profil(titik) {
    var k = new T.CatmullRomCurve3(titik.map(function (p) { return new T.Vector3(p[0], p[1], 0); }), true, 'catmullrom', 0.5);
    return new T.Shape(k.getPoints(72).map(function (p) { return new T.Vector2(p.x, p.y); }));
  }
  function putar(titik, mat, seg) {
    return mesh(new T.LatheGeometry(titik.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 56), mat);
  }
  function grup() {
    var g = new T.Group();
    for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]);
    return g;
  }

  /* ---------- helm ---------- */
  function helm(warna, pita, isi) {
    var c = cat(warna || WARNA.teal), g = new T.Group();
    var cangkang = mesh(new T.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.46), c);
    cangkang.scale.set(1.08, 1.04, 0.98); g.add(cangkang);
    /* pelindung telinga dan tengkuk */
    var sisi = mesh(new T.SphereGeometry(1, 48, 24, Math.PI * 1.3, Math.PI * 1.4, Math.PI * 0.45, Math.PI * 0.27), new T.MeshPhysicalMaterial({ color: warna || WARNA.teal, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, side: T.DoubleSide }));
    sisi.scale.set(1.08, 1.04, 0.98); g.add(sisi);
    var garis = mesh(new T.TorusGeometry(1.0, 0.07, 16, 60, Math.PI), cat(pita || WARNA.kuning));
    garis.scale.set(1.085, 1.05, 2.1); garis.rotation.z = 0.12; g.add(garis);
    var lis = mesh(new T.TorusGeometry(0.985, 0.045, 14, 70), bahan(WARNA.hitam, 0.6));
    lis.rotation.x = Math.PI / 2; lis.position.y = 0.12; lis.scale.set(1.09, 0.99, 1); g.add(lis);
    var topi = mesh(new T.SphereGeometry(1.06, 40, 10, Math.PI * 0.68, Math.PI * 0.64, Math.PI * 0.27, Math.PI * 0.19), new T.MeshPhysicalMaterial({ color: 0x0b2f3b, roughness: 0.08, clearcoat: 1, side: T.DoubleSide }));
    topi.scale.set(1.12, 1.06, 1.0); g.add(topi);
    if (isi) { g.add(bola(0.97, bahan(0x10262e, 0.55), 0, -0.02, 0, 1.06, 0.9, 0.96)); var alas = tabung(0.66, 0.6, 0.06, bahan(0x0b1a20, 0.8), 0, -0.74, 0); alas.scale.x = 1.08; g.add(alas); }
    g.add(bola(0.09, krom(), 0.2, 0.2, 1.0, 1, 1, 0.5), bola(0.09, krom(), 0.2, 0.2, -1.0, 1, 1, 0.5));
    return g;
  }

  /* ---------- motor matik dan driver ---------- */
  function roda() {
    var g = new T.Group();
    g.add(mesh(new T.TorusGeometry(0.255, 0.098, 20, 48), bahan(0x1a1f23, 0.78)));
    var pelek = tabung(0.185, 0.185, 0.085, bahan(0xc9d3d8, 0.32, 0.75)); pelek.rotation.x = Math.PI / 2; g.add(pelek);
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * Math.PI * 2, l = tabung(0.042, 0.042, 0.1, bahan(0x2a3338, 0.6), Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0, 18);
      l.rotation.x = Math.PI / 2; g.add(l);
    }
    var as = tabung(0.045, 0.045, 0.15, krom()); as.rotation.x = Math.PI / 2; g.add(as);
    return g;
  }
  function motor(opsi) {
    opsi = opsi || {};
    var g = new T.Group(), c = cat(opsi.warna || WARNA.teal), gelap = bahan(0x252e34, 0.62), badan = new T.Group();
    var rb = roda(), rd = roda();
    rb.position.set(-0.68, 0.353, 0); rd.position.set(0.8, 0.353, 0);
    g.add(rb, rd, badan);

    /* bodi belakang */
    var ekor = ekstrusi(profil([[-1.02, 0.93], [-0.72, 0.98], [-0.2, 0.92], [0.02, 0.72], [0.0, 0.5], [-0.2, 0.46], [-0.42, 0.62], [-0.68, 0.72], [-0.92, 0.78]]), 0.4, 0.11, c, 8);
    badan.add(ekor);
    badan.add(ekstrusi(profil([[-0.4, 0.62], [0.0, 0.62], [0.02, 0.36], [-0.12, 0.28], [-0.5, 0.3], [-0.62, 0.42]]), 0.25, 0.05, gelap));
    /* garis kuning di bodi */
    [1, -1].forEach(function (s) {
      badan.add(pipa([[-0.9, 0.88, 0.17 * s], [-0.55, 0.86, 0.206 * s], [-0.2, 0.76, 0.206 * s], [-0.06, 0.6, 0.19 * s]], 0.017, cat(WARNA.kuning)));
    });
    /* jok */
    badan.add(ekstrusi(profil([[-0.98, 1.0], [-0.7, 1.08], [-0.42, 1.03], [-0.12, 1.02], [0.03, 0.93], [-0.1, 0.88], [-0.5, 0.9], [-0.9, 0.92]]), 0.36, 0.08, bahan(0x232b30, 0.7), 7));
    /* pijakan kaki */
    badan.add(kotak(0.58, 0.1, 0.42, 0.045, gelap, 0.2, 0.41, 0));
    badan.add(kotak(0.6, 0.09, 0.36, 0.04, c, 0.2, 0.33, 0));
    /* tameng depan */
    var tameng = ekstrusi(profil([[0.42, 0.36], [0.5, 0.62], [0.52, 0.95], [0.54, 1.14], [0.64, 1.14], [0.74, 0.92], [0.73, 0.68], [0.6, 0.44], [0.5, 0.32]]), 0.46, 0.09, c, 8);
    badan.add(tameng);
    badan.add(kotak(0.05, 0.5, 0.3, 0.02, gelap, 0.475, 0.78, 0));
    badan.add(kotak(0.05, 0.2, 0.2, 0.02, bahan(WARNA.putih, 0.4), 0.735, 0.78, 0));
    /* lampu sein */
    [1, -1].forEach(function (s) { badan.add(bola(0.052, bahan(0xffa51f, 0.25, 0, { emissive: 0x7a3c00 }), 0.7, 0.98, 0.17 * s, 0.7, 0.55, 1.2)); });

    /* bagian yang ikut stang */
    var stang = new T.Group();
    stang.add(ruas([0.62, 1.12, 0], [0.74, 0.62, 0], 0.05, gelap));
    [1, -1].forEach(function (s) { stang.add(ruas([0.7, 0.72, 0.13 * s], [0.8, 0.353, 0.13 * s], 0.032, krom())); });
    var spak = mesh(new T.TorusGeometry(0.385, 0.05, 14, 40, Math.PI * 0.72), c);
    spak.scale.z = 2.2; spak.position.set(0.8, 0.353, 0); spak.rotation.z = 0.32; stang.add(spak);
    var kepala = ekstrusi(profil([[0.42, 1.24], [0.56, 1.33], [0.72, 1.28], [0.8, 1.16], [0.7, 1.09], [0.5, 1.13]]), 0.38, 0.09, c, 8);
    stang.add(kepala);
    stang.add(bola(0.115, bahan(0xf4fbff, 0.1, 0, { emissive: 0xbfeaff, emissiveIntensity: 0.55 }), 0.745, 1.18, 0, 0.55, 0.72, 1.15));
    [1, -1].forEach(function (s) {
      stang.add(ruas([0.55, 1.23, 0.15 * s], [0.44, 1.25, 0.36 * s], 0.026, krom()));
      stang.add(ruas([0.46, 1.245, 0.33 * s], [0.41, 1.255, 0.45 * s], 0.042, bahan(0x1a1f23, 0.8)));
      stang.add(ruas([0.52, 1.24, 0.25 * s], [0.5, 1.47, 0.36 * s], 0.014, gelap));
      stang.add(bola(0.088, gelap, 0.5, 1.52, 0.38 * s, 0.34, 0.8, 1.15));
      stang.add(bola(0.078, bahan(0xdff3f8, 0.05, 1), 0.48, 1.52, 0.38 * s, 0.28, 0.76, 1.1));
    });
    badan.add(stang);
    /* knalpot, rem, lampu belakang */
    badan.add(ruas([-0.98, 0.42, 0.24], [-0.56, 0.33, 0.24], 0.078, bahan(0x3a444a, 0.35, 0.8)));
    badan.add(ruas([-0.52, 0.32, 0.24], [-0.2, 0.3, 0.16], 0.035, krom()));
    badan.add(ruas([-0.68, 0.353, -0.16], [-0.2, 0.42, -0.16], 0.06, gelap));
    badan.add(bola(0.075, bahan(WARNA.merah, 0.2, 0, { emissive: 0x6b0d05 }), -1.0, 0.87, 0, 0.55, 0.6, 1.5));
    var spakB = mesh(new T.TorusGeometry(0.385, 0.036, 12, 30, Math.PI * 0.42), gelap); spakB.scale.z = 2.4; spakB.position.set(-0.68, 0.353, 0); spakB.rotation.z = Math.PI * 0.62; badan.add(spakB);

    if (opsi.driver !== false) badan.add(driver());
    if (opsi.boks) {
      var bx = new T.Group();
      bx.add(kotak(0.5, 0.46, 0.5, 0.05, cat(WARNA.kuning), 0, 0, 0));
      bx.add(kotak(0.52, 0.06, 0.52, 0.03, bahan(0x252e34, 0.6), 0, 0.12, 0));
      bx.position.set(-0.93, 1.32, 0); badan.add(bx);
      badan.add(kotak(0.5, 0.04, 0.34, 0.02, gelap, -0.93, 1.07, 0));
    }
    g.userData = { roda: [rb, rd], badan: badan };
    return g;
  }
  function driver() {
    var g = new T.Group(), jaket = bahan(WARNA.teal, 0.62), celana = bahan(WARNA.navy, 0.75), kulit = bahan(WARNA.kulit, 0.55), kuning = bahan(WARNA.kuning, 0.55);
    var torso = mesh(new T.CapsuleGeometry(0.2, 0.3, 12, 28), jaket, -0.27, 1.38, 0);
    torso.scale.set(0.9, 1, 1.12); torso.rotation.z = -0.13; g.add(torso);
    var sabuk = mesh(new T.TorusGeometry(0.196, 0.022, 12, 40), kuning, -0.27, 1.36, 0);
    sabuk.rotation.x = Math.PI / 2; sabuk.rotation.y = 0.13; sabuk.scale.set(0.92, 1.14, 1.6); g.add(sabuk);
    g.add(bola(0.2, celana, -0.32, 1.12, 0, 1.05, 0.62, 1.1));
    [1, -1].forEach(function (s) {
      g.add(ruas([-0.3, 1.1, 0.13 * s], [0.14, 1.0, 0.18 * s], 0.092, celana));
      g.add(ruas([0.14, 1.0, 0.18 * s], [0.1, 0.62, 0.17 * s], 0.074, celana));
      g.add(ruas([0.1, 0.515, 0.17 * s], [0.25, 0.505, 0.18 * s], 0.062, bahan(0xf3f7f8, 0.6)));
      g.add(ruas([-0.22, 1.56, 0.21 * s], [-0.02, 1.34, 0.31 * s], 0.075, jaket));
      g.add(ruas([-0.02, 1.34, 0.31 * s], [0.3, 1.29, 0.38 * s], 0.062, jaket));
      g.add(bola(0.066, kulit, 0.41, 1.29, 0.39 * s));
    });
    g.add(ruas([-0.24, 1.62, 0], [-0.22, 1.72, 0], 0.07, kulit));
    var kepala = new T.Group();
    kepala.add(bola(0.215, kulit, 0, 0, 0, 1, 1.02, 0.96));
    [1, -1].forEach(function (s) {
      kepala.add(bola(0.026, bahan(0x1b1410, 0.2), 0.2, 0.0, 0.075 * s, 0.6, 1.3, 1));
      kepala.add(ruas([0.205, 0.066, 0.05 * s], [0.193, 0.068, 0.108 * s], 0.0085, bahan(0x2c1c12, 0.7)));
    });
    kepala.add(bola(0.026, kulit, 0.22, -0.045, 0));
    var senyum = mesh(new T.TorusGeometry(0.055, 0.0105, 10, 24, Math.PI), bahan(0x7a2c22, 0.5), 0.193, -0.085, 0);
    senyum.rotation.set(0, Math.PI / 2, 0); senyum.rotation.order = 'YXZ'; senyum.rotation.x = Math.PI; kepala.add(senyum);
    var h = helm(WARNA.teal); h.scale.setScalar(0.262); h.position.set(-0.015, 0.075, 0); h.rotation.z = 0.1; kepala.add(h);
    kepala.position.set(-0.19, 1.86, 0); g.add(kepala);
    g.userData.kepala = kepala;
    return g;
  }

  /* ---------- ponsel ---------- */
  function tekstur(sumber, siap) {
    var t = new T.Texture(), im = new Image();
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter;
    im.onload = function () { t.image = im; t.needsUpdate = true; if (siap) siap(); };
    im.src = sumber;
    return t;
  }
  var DERAU = [
    'float acak(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float derau(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(acak(i),acak(i+vec2(1,0)),f.x),mix(acak(i+vec2(0,1)),acak(i+vec2(1,1)),f.x),f.y);}',
    'float luntur(vec3 p,float m){float n=derau(p.xy*7.+p.z*5.)*.6+derau(p.xy*19.)*.25;float y=(p.y+1.)*.5;return smoothstep(-.09,.09,m*1.9-.42-y+(n-.42)*.5);}'
  ].join('\n') + '\n';
  function ponsel(layar, logo) {
    var g = new T.Group(), W = 0.966, H = 2, D = 0.12, R = 0.165;
    var u = { uMaju: { value: 0 }, uA: { value: layar }, uB: { value: layar }, uWarnaA: { value: new T.Color(WARNA.tealTua) }, uWarnaB: { value: new T.Color(WARNA.tealTua) } };
    g.add(ekstrusi(kotakBulat(W, H, R), D, 0.026, bahan(0xc4ced3, 0.24, 1), 8));
    var bezel = mesh(new T.ShapeGeometry(kotakBulat(W - 0.03, H - 0.03, R - 0.015), 24), bahan(0x050708, 0.3), 0, 0, D / 2 + 0.001); bezel.castShadow = false; g.add(bezel);

    function uvPenuh(geo, w, h) {
      var p = geo.attributes.position, a = new Float32Array(p.count * 2);
      for (var i = 0; i < p.count; i++) { a[i * 2] = p.getX(i) / w + 0.5; a[i * 2 + 1] = p.getY(i) / h + 0.5; }
      geo.setAttribute('uv', new T.BufferAttribute(a, 2)); return geo;
    }
    var sw = W - 0.075, sh = H - 0.075;
    var matLayar = new T.ShaderMaterial({
      uniforms: u,
      vertexShader: 'varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vUv;varying vec3 vP;uniform sampler2D uA,uB;uniform float uMaju;' + DERAU +
        'void main(){float k=luntur(vP,uMaju);vec3 c=mix(texture2D(uA,vUv).rgb,texture2D(uB,vUv).rgb,k);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'
    });
    var muka = mesh(uvPenuh(new T.ShapeGeometry(kotakBulat(sw, sh, 0.135), 24), sw, sh), matLayar, 0, 0, D / 2 + 0.003);
    muka.castShadow = false; g.add(muka);
    var kaca = mesh(new T.ShapeGeometry(kotakBulat(W - 0.03, H - 0.03, R - 0.015), 24), new T.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, blending: T.AdditiveBlending, depthWrite: false }), 0, 0, D / 2 + 0.006);
    kaca.castShadow = false; g.add(kaca);

    var matBadan = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.25 });
    matBadan.onBeforeCompile = function (s) {
      s.uniforms.uMaju = u.uMaju; s.uniforms.uWarnaA = u.uWarnaA; s.uniforms.uWarnaB = u.uWarnaB;
      s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
      s.fragmentShader = 'varying vec3 vP;uniform float uMaju;uniform vec3 uWarnaA,uWarnaB;\n' + DERAU + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(uWarnaA,uWarnaB,luntur(vec3(-vP.x,vP.y,vP.z),uMaju));');
    };
    var punggung = ekstrusi(kotakBulat(W - 0.02, H - 0.02, R - 0.01), 0.05, 0.022, matBadan, 6);
    punggung.position.z = -D / 2 - 0.004; g.add(punggung);
    var kam = ekstrusi(kotakBulat(0.44, 0.46, 0.12), 0.06, 0.02, matBadan, 6); kam.position.set(0.21, 0.71, -D / 2 - 0.035); g.add(kam);
    [[0.31, 0.81], [0.31, 0.61], [0.12, 0.71]].forEach(function (p) {
      var c = tabung(0.082, 0.082, 0.05, krom(), p[0], p[1], -D / 2 - 0.07); c.rotation.x = Math.PI / 2; g.add(c);
      var l = tabung(0.066, 0.066, 0.056, bahan(0x07131a, 0.05, 0.4), p[0], p[1], -D / 2 - 0.07); l.rotation.x = Math.PI / 2; g.add(l);
    });
    if (logo) {
      var cap = mesh(new T.PlaneGeometry(0.62, 0.31), new T.MeshBasicMaterial({ map: logo, transparent: true, depthWrite: false }), 0, -0.02, -D / 2 - 0.031);
      cap.rotation.y = Math.PI; cap.castShadow = false; g.add(cap);
    }
    [[-W / 2, 0.52, 0.12], [-W / 2, 0.3, 0.2], [-W / 2, 0.05, 0.2], [W / 2, 0.24, 0.3]].forEach(function (p) { g.add(kotak(0.018, p[2], 0.05, 0.008, krom(), p[0], p[1], 0)); });
    g.userData.u = u;
    return g;
  }

  /* ---------- benda kecil ---------- */
  function pin(warna) {
    var t = [], i;
    t.push([0.0001, -1.05]);
    for (i = 0; i <= 26; i++) { var a = -0.62 + i / 26 * (Math.PI / 2 + 0.62); t.push([Math.max(Math.cos(a) * 0.68, 0.0001), 0.35 + Math.sin(a) * 0.68]); }
    var g = grup(putar(t, cat(warna || WARNA.teal)));
    g.add(bola(0.3, bahan(WARNA.putih, 0.35), 0, 0.37, 0.46, 1, 1, 0.9), bola(0.3, bahan(WARNA.putih, 0.35), 0, 0.37, -0.46, 1, 1, 0.9));
    return g;
  }
  function kardus(p, t, l) {
    var g = grup(kotak(p, t, l, 0.035, bahan(WARNA.kardus, 0.8), 0, 0, 0));
    g.add(kotak(p + 0.012, t * 0.22 + 0.01, l * 0.2, 0.012, bahan(0xf3d9a4, 0.45), 0, t * 0.396, 0));
    g.add(kotak(p + 0.014, 0.02, l * 0.2, 0.008, bahan(0xf3d9a4, 0.45), 0, t / 2, 0));
    g.add(kotak(p * 0.34, t * 0.3, 0.02, 0.008, bahan(WARNA.putih, 0.6), -p * 0.2, -t * 0.16, l / 2));
    return g;
  }
  function amplop() {
    var g = grup(kotak(1.7, 1.15, 0.24, 0.09, bahan(WARNA.putih, 0.5), 0, 0, 0));
    var s = new T.Shape(); s.moveTo(-0.78, 0.5); s.lineTo(0.78, 0.5); s.lineTo(0, -0.12); s.closePath();
    var f = ekstrusi(s, 0.08, 0.03, cat(WARNA.teal), 4); f.position.z = 0.13; g.add(f);
    g.add(bola(0.13, cat(WARNA.kuning), 0, -0.06, 0.17, 1, 1, 0.5));
    return g;
  }
  function cabai(warna) {
    var k = new T.CatmullRomCurve3([[0, 0.9, 0], [0.12, 0.45, 0], [0.1, -0.1, 0], [-0.16, -0.62, 0], [-0.5, -0.95, 0]].map(function (p) { return new T.Vector3().fromArray(p); }));
    var geo = new T.TubeGeometry(k, 44, 0.2, 18, false), p = geo.attributes.position, v = new T.Vector3();
    for (var i = 0; i <= 44; i++) {
      var pusat = k.getPointAt(i / 44), t = i / 44, s = Math.max(0.02, Math.pow(1 - t, 0.62) * (t < 0.06 ? 0.72 + t * 4.6 : 1));
      for (var j = 0; j <= 18; j++) { var n = i * 19 + j; v.fromBufferAttribute(p, n).sub(pusat).multiplyScalar(s).add(pusat); p.setXYZ(n, v.x, v.y, v.z); }
    }
    geo.computeVertexNormals();
    return grup(mesh(geo, cat(warna || WARNA.merah)), bola(0.17, bahan(WARNA.daun, 0.6), 0, 0.9, 0, 1, 0.55, 1), pipa([[0, 0.93, 0], [-0.03, 1.12, 0], [-0.14, 1.28, 0]], 0.04, bahan(WARNA.daun, 0.6)));
  }
  function jeruk() {
    var g = grup(bola(0.62, bahan(0x7fc241, 0.45), 0, 0, 0, 1, 0.94, 1));
    g.add(bola(0.07, bahan(0x4c7f2a, 0.7), 0, 0.57, 0, 1, 0.6, 1)); return g;
  }
  function jerukBelah() {
    var g = new T.Group();
    var b = mesh(new T.SphereGeometry(0.62, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bahan(0x7fc241, 0.45)); g.add(b);
    g.add(tabung(0.62, 0.62, 0.03, bahan(0xf3f7d6, 0.5), 0, 0.005, 0));
    for (var i = 0; i < 8; i++) {
      var s = new T.Shape(), a = Math.PI / 8 - 0.045; s.moveTo(0.06, 0); s.lineTo(Math.cos(a) * 0.53, Math.sin(a) * 0.53); s.absarc(0, 0, 0.53, a, -a, true); s.closePath();
      var m = ekstrusi(s, 0.05, 0.018, bahan(0xbfe05c, 0.25), 3); m.rotation.set(-Math.PI / 2, 0, i / 8 * Math.PI * 2); m.position.y = 0.025; g.add(m);
    }
    return g;
  }
  function tomat() {
    var g = grup(bola(0.62, cat(0xe5482f), 0, 0, 0, 1, 0.84, 1));
    for (var i = 0; i < 5; i++) { var a = i / 5 * Math.PI * 2; g.add(ruas([0, 0.53, 0], [Math.cos(a) * 0.3, 0.49, Math.sin(a) * 0.3], 0.035, bahan(WARNA.daun, 0.6))); }
    g.add(ruas([0, 0.52, 0], [0.04, 0.7, 0], 0.035, bahan(WARNA.daun, 0.6))); return g;
  }
  function tudung() {
    var g = new T.Group(), c = cat(WARNA.teal);
    g.add(putar([[0.0001, -0.6], [0.9, -0.6], [1.22, -0.5], [1.26, -0.42], [1.2, -0.38], [0.95, -0.42], [0.0001, -0.42]], bahan(0xe9f1f4, 0.18, 0.7)));
    var kubah = mesh(new T.SphereGeometry(0.98, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, -0.4, 0); kubah.scale.y = 0.96; g.add(kubah);
    var lis = mesh(new T.TorusGeometry(0.98, 0.05, 14, 70), cat(WARNA.kuning), 0, -0.38, 0); lis.rotation.x = Math.PI / 2; g.add(lis);
    g.add(tabung(0.07, 0.1, 0.12, krom(), 0, 0.58, 0), bola(0.15, cat(WARNA.kuning), 0, 0.73, 0));
    return g;
  }
  function gelembung(warna) {
    var g = new T.Group(), b = ekstrusi(kotakBulat(1.75, 1.25, 0.42), 0.46, 0.17, cat(warna || WARNA.teal), 9); b.position.y = 0.14; g.add(b);
    var s = new T.Shape(); s.moveTo(-0.5, 0.1); s.lineTo(0.12, 0.1); s.lineTo(-0.56, -0.5); s.closePath();
    var e = ekstrusi(s, 0.34, 0.07, cat(warna || WARNA.teal), 6); e.position.set(0, -0.42, 0); g.add(e);
    [-0.42, 0, 0.42].forEach(function (x) { g.add(bola(0.125, bahan(WARNA.putih, 0.35), x, 0.14, 0.24)); });
    return g;
  }
  function koin(r) {
    var g = new T.Group(), k = tabung(r, r, 0.14, cat(0xf7b916)), l = mesh(new T.TorusGeometry(r * 0.96, 0.07, 14, 56), cat(WARNA.kuning));
    k.rotation.x = Math.PI / 2; g.add(k, l);
    [1, -1].forEach(function (s) { var b = mesh(new T.TorusGeometry(r * 0.46, 0.055, 12, 40), bahan(0xfff0b0, 0.4), 0, 0, 0.07 * s); g.add(b); });
    return g;
  }
  function qris() {
    var g = grup(kotak(1.5, 1.5, 0.2, 0.09, bahan(WARNA.putih, 0.4), 0, 0, 0)), t = bahan(WARNA.tealTua, 0.4), u = 0.158;
    var pola = ['1110111', '1010101', '1110111', '0001010', '1110110', '1010011', '1110101'];
    pola.forEach(function (b, y) { b.split('').forEach(function (v, x) { if (v === '1') g.add(kotak(u * 0.98, u * 0.98, 0.09, 0.02, t, (x - 3) * u, (3 - y) * u, 0.11)); }); });
    return g;
  }
  function bayar() {
    var q = qris(), k = koin(0.52); q.rotation.y = -0.1; q.position.set(-0.12, 0.14, 0); k.position.set(0.66, -0.56, 0.34); k.rotation.y = -0.3;
    return grup(q, k);
  }
  function label() {
    var s = new T.Shape(); s.moveTo(-0.95, 0.5); s.lineTo(0.42, 0.5); s.lineTo(0.95, 0); s.lineTo(0.42, -0.5); s.lineTo(-0.95, -0.5); s.closePath();
    var g = new T.Group(), b = ekstrusi(s, 0.34, 0.11, cat(WARNA.kuning), 7), t = bahan(WARNA.tealTua, 0.4); g.add(b);
    var l = mesh(new T.TorusGeometry(0.12, 0.045, 12, 30), krom(), 0.56, 0, 0.17); g.add(l);
    [1, -1].forEach(function (z) {
      var d = 0.18 * z;
      g.add(mesh(new T.TorusGeometry(0.115, 0.045, 12, 28), t, -0.52, 0.17, d), mesh(new T.TorusGeometry(0.115, 0.045, 12, 28), t, -0.08, -0.17, d), ruas([-0.47, -0.25, d], [-0.13, 0.25, d], 0.045, t));
    });
    g.rotation.z = 0.5; return grup(g);
  }
  function gembok() {
    var g = grup(kotak(1.32, 1.06, 0.62, 0.2, cat(WARNA.teal), 0, -0.36, 0));
    g.add(pipa([[-0.4, 0.05, 0], [-0.4, 0.42, 0], [-0.3, 0.75, 0], [0, 0.9, 0], [0.3, 0.75, 0], [0.4, 0.42, 0], [0.4, 0.05, 0]], 0.115, krom()));
    g.add(bola(0.15, bahan(WARNA.kuning, 0.35), 0, -0.26, 0.31, 1, 1, 0.4), ruas([0, -0.3, 0.32], [0, -0.56, 0.32], 0.06, bahan(WARNA.kuning, 0.35)));
    return g;
  }
  function bintang() {
    var s = [], i;
    for (i = 0; i < 10; i++) { var a = Math.PI / 2 + i / 10 * Math.PI * 2, r = i % 2 ? 0.56 : 1.08; s.push([Math.cos(a) * r, Math.sin(a) * r]); }
    var b = new T.Shape(), n = s.length;
    for (i = 0; i < n; i++) {
      var p = s[i], q = s[(i + 1) % n], o = s[(i + n - 1) % n], f = i % 2 ? 0.12 : 0.24;
      var m = [p[0] + (o[0] - p[0]) * f, p[1] + (o[1] - p[1]) * f], k = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
      if (!i) b.moveTo(m[0], m[1]); else b.lineTo(m[0], m[1]);
      b.quadraticCurveTo(p[0], p[1], k[0], k[1]);
    }
    b.closePath(); return grup(ekstrusi(b, 0.5, 0.1, cat(WARNA.kuning), 10));
  }
  function papan() {
    var g = grup(kotak(1.3, 1.7, 0.16, 0.1, cat(WARNA.teal), 0, 0, 0), kotak(1.06, 1.38, 0.08, 0.05, bahan(WARNA.putih, 0.6), 0, -0.06, 0.09), kotak(0.52, 0.2, 0.18, 0.07, krom(), 0, 0.8, 0.07));
    [0.34, 0.02, -0.3].forEach(function (y, i) {
      g.add(bola(0.075, cat(i < 2 ? WARNA.daun : WARNA.kuning), -0.33, y, 0.14, 1, 1, 0.5), ruas([-0.14, y, 0.14], [i === 1 ? 0.2 : 0.36, y, 0.14], 0.035, bahan(0xb5cbd2, 0.6)));
    });
    return g;
  }
  function telepon() {
    var g = grup(kotak(0.98, 1.86, 0.2, 0.17, bahan(0x24333b, 0.35), 0, 0, 0), kotak(0.86, 1.72, 0.04, 0.02, bahan(0xeaf7fa, 0.3), 0, 0, 0.1));
    var t = bola(0.17, cat(WARNA.daun), 0, -0.5, 0.11, 1, 1, 0.35); g.add(t);
    g.add(bola(0.2, bahan(WARNA.kulit, 0.5), 0, 0.36, 0.12, 1, 1, 0.35), bola(0.2, cat(WARNA.teal), 0, 0.45, 0.13, 1.12, 0.72, 0.4));
    [1, -1].forEach(function (s) {
      var a = mesh(new T.TorusGeometry(0.42, 0.045, 12, 24, 1), cat(WARNA.kuning), 0.36 * s, 0.72, 0); a.rotation.z = s > 0 ? -0.1 : Math.PI - 0.9; g.add(a);
    });
    return g;
  }
  function kartuSim() {
    var g = grup(kotak(1.86, 1.2, 0.14, 0.12, cat(WARNA.teal), 0, 0, 0), kotak(1.86, 0.2, 0.15, 0.03, cat(WARNA.kuning), 0, 0.3, 0.002));
    g.add(kotak(0.5, 0.56, 0.05, 0.05, bahan(0xe6f4f7, 0.5), -0.56, -0.18, 0.08), bola(0.115, bahan(WARNA.kulit, 0.6), -0.56, -0.1, 0.11, 1, 1, 0.4), bola(0.2, bahan(WARNA.navy, 0.6), -0.56, -0.38, 0.1, 1, 0.55, 0.25));
    [[0, 0.62], [-0.18, 0.42], [-0.36, 0.52]].forEach(function (p) { g.add(ruas([-0.12, p[0], 0.09], [-0.12 + p[1], p[0], 0.09], 0.034, bahan(WARNA.putih, 0.5))); });
    return g;
  }
  function warung() {
    var g = grup(kotak(1.7, 0.95, 0.9, 0.05, bahan(0xf6fafb, 0.6), 0, -0.4, -0.1), kotak(1.95, 0.12, 1.15, 0.05, bahan(0xa9c4cc, 0.6), 0, -0.92, 0));
    g.add(kotak(0.86, 0.5, 0.06, 0.03, bahan(0x174657, 0.25), -0.28, -0.28, 0.35), kotak(0.4, 0.72, 0.06, 0.03, cat(WARNA.tealTua), 0.52, -0.5, 0.35), kotak(0.96, 0.09, 0.22, 0.03, bahan(WARNA.kardus, 0.7), -0.28, -0.58, 0.42));
    for (var i = 0; i < 6; i++) {
      var m = bahan(i % 2 ? WARNA.putih : WARNA.teal, 0.5), x = (i - 2.5) * 0.32;
      var a = kotak(0.315, 0.07, 0.86, 0.03, m, x, 0.24, 0.3); a.rotation.x = 0.5; g.add(a);
      var b = mesh(new T.CylinderGeometry(0.158, 0.158, 0.07, 24, 1, false, -Math.PI / 2, Math.PI), m, x, 0.03, 0.68); b.rotation.set(Math.PI / 2, 0, 0); g.add(b);
    }
    g.add(kotak(1.86, 0.2, 0.3, 0.06, cat(WARNA.kuning), 0, 0.42, -0.14));
    return g;
  }
  function menu() {
    var g = new T.Group();
    [1, -1].forEach(function (s) {
      var h = new T.Group(); h.add(kotak(0.92, 1.4, 0.1, 0.05, cat(WARNA.teal), 0.46 * s, 0, 0), kotak(0.8, 1.26, 0.06, 0.03, bahan(WARNA.putih, 0.6), 0.44 * s, 0, 0.05));
      [0.4, 0.14, -0.12, -0.38].forEach(function (y, i) {
        h.add(ruas([(s > 0 ? 0.18 : -0.72), y, 0.085], [(s > 0 ? 0.18 : -0.72) + 0.28 + (i % 2) * 0.06, y, 0.085], 0.028, bahan(0xb5cbd2, 0.6)), bola(0.05, cat(WARNA.kuning), s > 0 ? 0.72 : -0.18, y, 0.085, 1, 1, 0.5));
      });
      h.rotation.y = -0.32 * s; g.add(h);
    });
    return g;
  }
  function kantong() {
    var g = grup(kotak(1.15, 1.2, 0.72, 0.07, bahan(WARNA.kardus, 0.85), 0, -0.22, 0), kotak(1.17, 0.34, 0.74, 0.07, cat(WARNA.teal), 0, -0.2, 0));
    [0.24, -0.24].forEach(function (z) { g.add(pipa([[-0.26, 0.34, z], [-0.22, 0.66, z], [0, 0.78, z], [0.22, 0.66, z], [0.26, 0.34, z]], 0.045, bahan(0xf3e3c3, 0.7))); });
    g.add(bola(0.1, bahan(WARNA.putih, 0.4), 0, -0.2, 0.37, 1, 1, 0.4));
    return g;
  }
  function kamera() {
    var g = grup(kotak(1.6, 1.6, 0.42, 0.2, cat(WARNA.teal), 0, 0, 0));
    var l = mesh(new T.TorusGeometry(0.4, 0.09, 16, 48), bahan(WARNA.putih, 0.35), 0, 0, 0.22), k = tabung(0.33, 0.33, 0.1, bahan(0x0b2f3b, 0.08), 0, 0, 0.2); k.rotation.x = Math.PI / 2;
    g.add(l, k, bola(0.1, cat(WARNA.kuning), 0.5, 0.5, 0.21, 1, 1, 0.5)); return g;
  }
  function peta() {
    var g = new T.Group(), s = kotak(1.9, 0.16, 1.5, 0.07, bahan(0xdff0e6, 0.7), 0, -0.72, 0); g.add(s);
    g.add(kotak(0.24, 0.03, 1.48, 0.01, bahan(WARNA.putih, 0.7), 0.42, -0.635, 0), kotak(1.88, 0.03, 0.24, 0.01, bahan(WARNA.putih, 0.7), 0, -0.633, 0.24), kotak(0.5, 0.05, 0.42, 0.02, bahan(WARNA.daunMuda, 0.7), -0.55, -0.62, -0.38), kotak(0.36, 0.05, 0.3, 0.02, bahan(0xf4dda3, 0.7), 0.76, -0.62, -0.34));
    var p = pin(WARNA.teal); p.scale.setScalar(0.66); p.position.set(-0.05, 0.1, 0.18); g.add(p); return g;
  }
  function pohon(jenis) {
    var g = new T.Group();
    if (jenis === 'kelapa') {
      g.add(pipa([[0, 0, 0], [0.05, 0.7, 0], [0.16, 1.4, 0], [0.34, 2.05, 0]], 0.065, bahan(0x9a7146, 0.9)));
      for (var i = 0; i < 7; i++) {
        var a = i / 7 * Math.PI * 2, h = mesh(new T.SphereGeometry(0.5, 14, 8), bahan(i % 2 ? 0x2f9a5a : 0x43b06a, 0.7));
        h.scale.set(1, 0.09, 0.26); h.position.set(0.34 + Math.cos(a) * 0.42, 2.02, Math.sin(a) * 0.42); h.rotation.set(0, -a, -0.42, 'YXZ'); g.add(h);
      }
      g.add(bola(0.09, bahan(0x7a5a2e, 0.8), 0.4, 1.95, 0.08), bola(0.09, bahan(0x7a5a2e, 0.8), 0.28, 1.94, -0.06));
    } else {
      g.add(tabung(0.06, 0.09, 0.7, bahan(0x8a6038, 0.9), 0, 0.35, 0, 14));
      g.add(bola(0.46, bahan(0x3aa765, 0.8), 0, 1.0, 0, 1, 0.95, 1), bola(0.32, bahan(0x56bd78, 0.8), 0.24, 0.84, 0.16), bola(0.3, bahan(0x2f9a5a, 0.8), -0.26, 0.86, -0.06));
    }
    return g;
  }
  function rumah(warna, atap) {
    var g = grup(kotak(1.1, 0.8, 0.95, 0.03, bahan(warna, 0.8), 0, 0.4, 0));
    var s = new T.Shape(); s.moveTo(-0.7, 0); s.lineTo(0.7, 0); s.lineTo(0, 0.52); s.closePath();
    var a = ekstrusi(s, 1.16, 0.04, bahan(atap || WARNA.genteng, 0.75), 3); a.position.y = 0.78; g.add(a);
    g.add(kotak(0.26, 0.48, 0.05, 0.02, bahan(0x0a5670, 0.5), 0.24, 0.26, 0.48), kotak(0.32, 0.28, 0.05, 0.02, bahan(0xffe9a6, 0.4, 0, { emissive: 0x6b4c00 }), -0.24, 0.46, 0.48));
    return g;
  }
  /* pita jalan mengikuti kurva pada bidang x-y */
  function jalan(kurva, lebar, tebal, bagian) {
    var P = [], N = [], C = [], I = [], hitam = new T.Color(0x33434b), putih = new T.Color(0xf7fbfc), tepi = new T.Color(0x5b6f78), i, j;
    var lajur = [[-1, 1, tepi], [-0.9, 1, tepi], [-0.9, 1, hitam], [-0.05, 1, hitam], [-0.05, 1, null], [0.05, 1, null], [0.05, 1, hitam], [0.9, 1, hitam], [0.9, 1, tepi], [1, 1, tepi], [1, 0, tepi], [-1, 0, tepi], [-1, 1, tepi]];
    var n = lajur.length;
    for (i = 0; i <= bagian; i++) {
      var t = i / bagian, p = kurva.getPointAt(t), d = kurva.getTangentAt(t), nx = -d.y, ny = d.x, garis = Math.floor(t * 26) % 2 === 0;
      for (j = 0; j < n; j++) {
        var l = lajur[j], o = l[1] ? 0 : -tebal, w = l[2] || (garis ? putih : hitam);
        P.push(p.x + nx * o, p.y + ny * o, l[0] * lebar / 2); C.push(w.r, w.g, w.b);
        if (j < 10) N.push(nx, ny, 0); else if (j < 12) N.push(-nx, -ny, 0); else N.push(0, 0, -1);
      }
    }
    for (i = 0; i < bagian; i++) for (j = 0; j < n - 1; j++) { var a = i * n + j, b = a + n; I.push(a, a + 1, b, a + 1, b + 1, b); }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
    var m = mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }));
    m.userData.perBagian = (n - 1) * 6; m.userData.bagian = bagian;
    return m;
  }
  function kertasPeta(i) {
    var g = new T.PlaneGeometry(1.7, 1.15, 18, 12), p = g.attributes.position;
    for (var k = 0; k < p.count; k++) { var x = p.getX(k), y = p.getY(k); p.setZ(k, Math.sin(x * 2.1 + i) * 0.17 + Math.sin(y * 2.6 + i * 2) * 0.12 + x * y * 0.12); }
    g.computeVertexNormals();
    var c = document.createElement('canvas'); c.width = 340; c.height = 230; var q = c.getContext('2d');
    q.fillStyle = '#fbfdfe'; q.fillRect(0, 0, 340, 230); q.lineCap = 'round';
    q.strokeStyle = '#c2d6de'; q.lineWidth = 7;
    for (k = 0; k < 6; k++) { q.beginPath(); q.moveTo(k * 70 - 30, 0); q.quadraticCurveTo(k * 60 + 40 * Math.sin(i + k), 120, k * 74 + 20, 230); q.stroke(); }
    q.lineWidth = 4; for (k = 0; k < 5; k++) { q.beginPath(); q.moveTo(0, 20 + k * 50); q.lineTo(340, 40 + k * 44 + 20 * Math.sin(i * 2 + k)); q.stroke(); }
    q.strokeStyle = '#12a3bf'; q.lineWidth = 8; q.beginPath(); q.moveTo(50, 190); q.bezierCurveTo(120, 60 + i * 12, 200, 210, 280, 50); q.stroke();
    q.fillStyle = '#facc15'; q.beginPath(); q.arc(280, 50, 14, 0, 7); q.fill();
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    return mesh(g, new T.MeshStandardMaterial({ map: t, roughness: 0.85, side: T.DoubleSide }));
  }

  /* ---------- daftar ikon kecil: [model, ukuran, putaran awal y, kemiringan x] ---------- */
  var IKON = {
    motor: function () { var m = motor(); m.position.set(0, -1.02, 0); return [grup(m), 0.9, -0.62, 0.14]; },
    kurir: function () { var m = motor({ boks: true }); m.position.set(0.05, -1.02, 0); return [grup(m), 0.88, -0.62, 0.14]; },
    helm: function () { var h = helm(WARNA.kuning, WARNA.tealTua, true); h.position.y = -0.1; return [grup(h), 0.95, -0.75, 0.12]; },
    makanoranye: function () { var o = tudung(), t = new T.Color(WARNA.teal).getHex(); o.traverse(function (x) { if (x.isMesh && x.material.color.getHex() === t) { x.material = x.material.clone(); x.material.color.set(0xf0762b); } }); return [grup(o), 1.02, 0.2, 0.26]; },
    kardus: function () { return [kardus(1.5, 1.2, 1.3), 0.82, -0.6, 0.42]; },
    tudung: function () { return [tudung(), 0.88, 0.2, 0.26]; },
    pin: function () { return [pin(WARNA.teal), 0.95, -0.16, 0.02]; },
    chat: function () { return [gelembung(), 0.98, -0.42, 0.12]; },
    bayar: function () { return [bayar(), 0.92, -0.4, 0.14]; },
    promo: function () { return [label(), 0.98, -0.36, 0.1]; },
    gembok: function () { return [gembok(), 0.95, -0.45, 0.14]; },
    bintang: function () { return [bintang(), 0.95, -0.45, 0.1]; },
    peta: function () { return [peta(), 0.86, -0.5, 0.42]; },
    papan: function () { return [papan(), 0.94, -0.45, 0.1]; },
    telepon: function () { return [telepon(), 0.92, -0.45, 0.1]; },
    sim: function () { return [kartuSim(), 0.96, -0.42, 0.14]; },
    warung: function () { return [warung(), 0.88, -0.48, 0.22]; },
    menu: function () { return [menu(), 0.94, -0.28, 0.16]; },
    kantong: function () { return [kantong(), 0.98, -0.5, 0.2]; },
    amplop: function () { return [amplop(), 0.98, -0.42, 0.14]; },
    kamera: function () { return [kamera(), 0.92, -0.45, 0.14]; }
  };

  window.MODEL = {
    WARNA: WARNA, IKON: IKON, bahan: bahan, cat: cat, grup: grup, kotak: kotak, bola: bola, tabung: tabung, mesh: mesh,
    motor: motor, helm: helm, ponsel: ponsel, tekstur: tekstur, pin: pin, kardus: kardus, amplop: amplop, cabai: cabai,
    jeruk: jeruk, jerukBelah: jerukBelah, tomat: tomat, pohon: pohon, rumah: rumah, jalan: jalan, kertasPeta: kertasPeta, koin: koin
  };
})();
