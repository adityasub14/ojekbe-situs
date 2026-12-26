// Studio 3D: membaca data motor, bahan, cahaya, dan lantai
(function () {
  'use strict';
  var T = window.THREE;
  var WARNA = {
    toska: ['#066a80', .62, .30], perak: ['#b9bec2', .85, .30], hitam: ['#16181a', .55, .28],
    putih: ['#eceeee', .10, .26], biru: ['#123f7a', .62, .30], jingga: ['#c9531a', .50, .30]
  };

  function tulisan() {
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 128;
    x.fillStyle = '#fff'; x.font = '600 100px Saira, Arial, sans-serif'; x.textBaseline = 'middle';
    try { x.fontStretch = 'expanded'; x.letterSpacing = '26px'; } catch (e) { /* peramban lama */ }
    var w = x.measureText('OJEKBE').width; x.setTransform(Math.min(1000 / w, 1.5), 0, 0, 1, 12, 0); x.fillText('OJEKBE', 0, 68);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }

  function bahan(n) {
    var P = function (o) { return new T.MeshPhysicalMaterial(o); }, S = function (o) { return new T.MeshStandardMaterial(o); };
    switch (n) {
      case 'cat': case 'cathelm': return P({ color: '#055a6e', metalness: .72, roughness: .30, clearcoat: 1, clearcoatRoughness: .04 });
      case 'hitamkilap': return P({ color: '#060708', metalness: .1, roughness: .16, clearcoat: 1, clearcoatRoughness: .03 });
      case 'hitam': return S({ color: '#17191a', metalness: .05, roughness: .52 });
      case 'kulit': return S({ color: '#151617', metalness: 0, roughness: .60 });
      case 'jahit': return S({ color: '#33383a', metalness: 0, roughness: .7 });
      case 'karet': return S({ color: '#111213', metalness: 0, roughness: .72 });
      case 'ban': return S({ color: '#131415', metalness: 0, roughness: .78 });
      case 'alur': return S({ color: '#050505', metalness: 0, roughness: .95 });
      case 'velg': return P({ color: '#1a1c1e', metalness: .7, roughness: .34, clearcoat: .6, clearcoatRoughness: .2 });
      case 'velgterang': return S({ color: '#c3c8cb', metalness: 1, roughness: .26 });
      case 'cakram': return S({ color: '#aeb3b6', metalness: 1, roughness: .32 });
      case 'krom': return S({ color: '#d9dde0', metalness: 1, roughness: .13 });
      case 'hitamlogam': return S({ color: '#2a2d2f', metalness: .75, roughness: .42 });
      case 'kaliper': return P({ color: '#12a3bf', metalness: .4, roughness: .32, clearcoat: 1 });
      case 'perak': return S({ color: '#c6cbce', metalness: .95, roughness: .24 });
      case 'merah': return P({ color: '#8e0f14', metalness: 0, roughness: .18, clearcoat: 1, emissive: '#e3141c', emissiveIntensity: .55 });
      case 'lampu': return P({ color: '#f4f8fa', metalness: 0, roughness: .12, clearcoat: 1, emissive: '#eef8ff', emissiveIntensity: 1.1 });
      case 'sein': return P({ color: '#e08a1e', metalness: 0, roughness: .2, clearcoat: 1, emissive: '#d46a00', emissiveIntensity: .25 });
      case 'layar': return P({ color: '#0b1517', metalness: 0, roughness: .1, clearcoat: 1, emissive: '#0f5f74', emissiveIntensity: .35 });
      case 'cermin': return S({ color: '#e6ebee', metalness: 1, roughness: .03 });
      case 'ponsel': return new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
      case 'logo': return S({ color: '#0c1413', metalness: .2, roughness: .3, map: tulisan(), transparent: true, polygonOffset: true, polygonOffsetFactor: -1 });
      case 'merek': return S({ color: '#ffffff', metalness: 0, roughness: .4, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 });
      case 'plat': return S({ color: '#24282a', metalness: 0, roughness: .5 });
      case 'boks': return P({ color: '#0b7b94', metalness: .05, roughness: .42, clearcoat: .5, clearcoatRoughness: .3 });
      case 'tas': return S({ color: '#0b7b94', metalness: 0, roughness: .82 });
      case 'reflektor': return S({ color: '#dfe5e6', metalness: .3, roughness: .35 });
      case 'visor': return P({ color: '#0b0e10', metalness: .4, roughness: .06, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: .86 });
    }
    return S({ color: '#888' });
  }

  // bayangan halus yang sudah dihitung di tiap titik model
  function pasangAO(m, u) {
    if (m.isMeshBasicMaterial) return m;
    m.onBeforeCompile = function (s) {
      s.uniforms.uSapu = u.sapu; s.uniforms.uSapuKuat = u.sapuKuat;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao;varying float vAo;varying vec3 vDunia;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvAo=ao;vDunia=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo;varying vec3 vDunia;uniform float uSapu;uniform float uSapuKuat;')
        .replace('#include <aomap_fragment>', [
          '#include <aomap_fragment>',
          'float aoN=clamp(vAo,0.,1.);float aoS=mix(aoN*aoN,1.,.12);',
          'reflectedLight.indirectDiffuse*=aoN;reflectedLight.indirectSpecular*=aoS;reflectedLight.directDiffuse*=mix(aoN,1.,.45);reflectedLight.directSpecular*=mix(aoS,1.,.3);',
          '#ifdef USE_CLEARCOAT',
          'clearcoatSpecularIndirect*=aoS;clearcoatSpecularDirect*=aoS;',
          '#endif'].join('\n'))
        .replace('#include <opaque_fragment>', [
          'float pita=exp(-pow((vDunia.x-uSapu)/.09,2.))*uSapuKuat;',
          'outgoingLight=mix(outgoingLight,vec3(.02,.52,.70)*(.55+.6*pow(1.-abs(dot(normal,normalize(vViewPosition))),1.5)),pita*.38);',
          '#include <opaque_fragment>'].join('\n'));
    };
    return m;
  }

  function buatMotor() {
    var D = window.MOTOR_OJEKBE, b = atob(D.data), n = b.length, a = new Uint8Array(n), i;
    for (i = 0; i < n; i++) a[i] = b.charCodeAt(i);
    D.data = null;
    var u = { sapu: { value: -3 }, sapuKuat: { value: 0 } }, M = {}, G = {}, akar = new T.Group();
    ['badan', 'kemudi', 'rodadepan', 'rodabelakang', 'boks', 'tas', 'helm'].forEach(function (k) { G[k] = new T.Group(); akar.add(G[k]); });
    G.rodadepan.position.fromArray(D.poros.depan); G.rodabelakang.position.fromArray(D.poros.belakang);
    D.bagian.forEach(function (e) {
      var g = new T.BufferGeometry(), p = new Int16Array(a.buffer, e.p, e.n * 4), nn = new Int8Array(a.buffer, e.nn, e.n * 4), P = new Int16Array(e.n * 3), N = new Int8Array(e.n * 3), A = new Uint8Array(e.n), q = new Uint8Array(a.buffer, e.nn, e.n * 4);
      for (var j = 0; j < e.n; j++) { for (var k = 0; k < 3; k++) { P[j * 3 + k] = p[j * 4 + k]; N[j * 3 + k] = nn[j * 4 + k]; } A[j] = q[j * 4 + 3]; }
      var F = new Float32Array(e.n * 3); for (j = 0; j < F.length; j++) F[j] = P[j] / 32767 * 2;
      g.setAttribute('position', new T.BufferAttribute(F, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('ao', new T.BufferAttribute(A, 1, true));
      if (e.m === 'ponsel') g.setAttribute('uv', new T.BufferAttribute(new Float32Array([1, 0, 0, 0, 0, 1, 1, 1]), 2));
      if (e.m === 'merek') g.setAttribute('uv', new T.BufferAttribute(new Float32Array([1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1]), 2));
      if (e.m === 'logo') { var U = new Float32Array(e.n * 2); for (j = 0; j < e.n; j++) { var i2 = j % 960, sisi = j >= 960; U[j * 2] = sisi ? 1 - (i2 % 40) / 39 : (i2 % 40) / 39; U[j * 2 + 1] = 1 - Math.floor(i2 / 40) / 23; } g.setAttribute('uv', new T.BufferAttribute(U, 2)); }
      g.setIndex(new T.BufferAttribute(new Uint32Array(a.buffer, e.ix, e.i), 1));
      M[e.m] = M[e.m] || pasangAO(bahan(e.m), u);
      if (e.m === 'cermin' || e.m === 'plat' || e.m === 'ponsel') M[e.m].side = T.DoubleSide;
      G[e.g].add(new T.Mesh(g, M[e.m]));
    });
    G.boks.visible = G.tas.visible = false;
    return { akar: akar, G: G, M: M, u: u };
  }

  // ruang cahaya: kotak lampu besar di atas dan samping, seperti studio foto
  function cahaya(r, gelap) {
    var s = new T.Scene(), g = new T.BoxGeometry(1, 1, 1);
    function k(w, h, d, x, y, z, v, kelabu) { var c = kelabu || [1, 1, 1], m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c[0] * v, c[1] * v, c[2] * v), side: T.DoubleSide })); m.scale.set(w, h, d); m.position.set(x, y, z); s.add(m); return m; }
    if (gelap) {
      k(30, 16, 30, 0, 5, 0, .012);
      k(9, .1, .7, 0, 7.5, 0, 16); k(.1, 3.5, .8, -9, 3, -6, 9); k(.1, 3.5, .8, 9, 3, 6, 9); k(12, .5, .1, 0, 3.5, -10, 5); k(12, .3, .1, 0, 3.2, 10, 2.2);
    } else {
      k(30, 16, 30, 0, 5, 0, .30); k(30, .1, 30, 0, -2.9, 0, .55);
      k(11, .1, 3.0, 0, 8, 0, 10); k(9, .1, 1.1, 0, 7.6, 5.2, 4); k(9, .1, 1.1, 0, 7.6, -5.2, 4);
      k(.1, 5, 4, -13, 4, 3, 2.6); k(.1, 5, 4, 13, 4, -3, 2.6);
      k(14, 1.5, .1, 0, 1.0, 13, .05); k(14, 1.5, .1, 0, 1.0, -13, .05); k(.1, 1.5, 10, 13.5, .8, 5, .05); k(.1, 1.5, 10, -13.5, .8, -5, .05);
    }
    var p = new T.PMREMGenerator(r), t = p.fromScene(s, .012).texture; p.dispose(); return t;
  }
  window.STUDIO = { WARNA: WARNA, buatMotor: buatMotor, cahaya: cahaya };
})();
