/* Al Curry Inc. building designer: original code, three.js r149 (MIT).
   Units are feet. x = width, y = up, z = length (front end at +z). */
(function () {
  'use strict';
  const T = window.THREE;
  const root = document.getElementById('builder');
  if (!root) return;
  const $ = (s, el = root) => el.querySelector(s);
  const SITE = window.SITE || {};
  const LOCK = root.dataset.lock || '';
  const EMAIL = SITE.email || '';
  const STORE = 'alcurry-design-' + (LOCK || 'all');

  /* ---------- catalog (from the makers' own websites, Dec 2026) ---------- */
  const CC_COLORS = [
    ['Black', '#262625'], ['Vintage Burgundy', '#4b3033'], ['True Burgundy', '#74252d'], ['Cardinal Red', '#941e1a'],
    ['Barn Red', '#8d3c2d'], ['Tan', '#b59a78'], ['Sandstone', '#c3b99e'], ['P Beige', '#deceb1'],
    ['White', '#f2f2f2'], ['Clay', '#a09484'], ['P Gray', '#87847f'], ['Q Gray', '#5f5e59'],
    ['Blue', '#4c7184'], ['King Blue', '#1482b8'], ['E Green', '#405f51'], ['E Brown', '#674232']
  ];
  const WK_PAINT = [
    ['Almond', '#e6d8bd'], ['Auburn', '#7b3a2c'], ['Avocado', '#6d6a3b'], ['Barn Red', '#7d2a22'], ['Belmont Blue', '#3f5b74'],
    ['Black Brown', '#302824'], ['Butter Cup', '#ecd48a'], ['Caramel', '#a66e3e'], ['Clay', '#a58e72'], ['Dark Gray', '#56585a'],
    ['Light Gray', '#b8bab6'], ['Navy', '#27334a'], ['Pequea Green', '#40593c'], ['Sea Green', '#6e9b89'], ['Tan', '#c8b089'],
    ['Taupe', '#8a7c6a'], ['White', '#f3f3f0'], ['Green', '#3f6a3a']
  ];
  const WK_STAIN = [['Cedar', '#a2643a'], ['Mahogany', '#6c3022'], ['Driftwood', '#8b8478'], ['Chestnut', '#6f4529']];
  const WK_METAL = [
    ['Alamo White', '#f0eee6'], ['Brite White', '#fafafa'], ['Ash Gray', '#a0a2a1'], ['Fern Green', '#3f5c3b'], ['Rustic Red', '#7e2f23'],
    ['Charcoal', '#3c3d3f'], ['Gallery Blue', '#2f5e8b'], ['Burgundy', '#5f2229'], ['Brown', '#4f3b2d'], ['Burnished Slate', '#4b4339'],
    ['Matte Black', '#1f1f1f'], ['Hunter Green', '#25412f'], ['Ocean Blue', '#2c5d87'], ['Brite Red', '#b3241e'], ['Ivory', '#ebe2c6'],
    ['Pewter Gray', '#8a8d8c'], ['Copper', '#9b5b37'], ['Tan', '#c4ac85'], ['Light Stone', '#d7d1bf'], ['Taupe', '#8a7c6a'], ['Acrylic Galvalume', '#b9bdbe']
  ];
  const WK_SHINGLE = [['Black', '#2b2b2b'], ['Weathered Wood', '#6e675c'], ['Green Cedar', '#4b5a46'], ['Rustic Brown', '#5b4131']];

  const CC_TYPES = {
    carport: { label: 'Carport', w: 20, l: 25, h: 8, sides: 'open', front: 'open', back: 'open', lean: 'none', roll: 0, walk: 0, win: 0 },
    rv: { label: 'RV cover', w: 18, l: 40, h: 14, sides: 'partial', panel: 3, front: 'gable', back: 'gable', lean: 'none', roll: 0, walk: 0, win: 0 },
    garage: { label: 'Metal garage', w: 24, l: 30, h: 10, sides: 'closed', front: 'closed', back: 'closed', lean: 'none', roll: 1, rollSize: '9x9', rollWall: 'front', walk: 1, win: 1 },
    barn: { label: 'Barn building', w: 24, l: 30, h: 12, sides: 'closed', front: 'closed', back: 'closed', lean: 'both', leanW: 12, roll: 1, rollSize: '10x10', rollWall: 'front', walk: 1, win: 2 }
  };
  const CC_WIDTHS = [12, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 50, 60];
  const ROLL_SIZES = ['8x7', '8x8', '9x9', '10x8', '10x10', '10x12', '12x12', '14x14'];

  const WK_STYLES = {
    'standard-barn': { label: 'Standard Barn', group: 'Barns', roof: 'gambrel', door: 'end', porch: null, sizes: { 8: [8, 12], 10: [10, 16] }, note: 'Classic barn storage with a front entry.' },
    'lofted-barn': { label: 'Lofted Barn', group: 'Barns', roof: 'gambrel', door: 'end', porch: null, lofts: true, sizes: { 8: [10, 20], 10: [12, 30], 12: [12, 32], 14: [20, 40] }, note: 'Lofts at both ends for extra storage.' },
    'side-lofted-barn': { label: 'Side Lofted Barn', group: 'Barns', roof: 'gambrel', door: 'side', porch: null, lofts: true, sizes: { 8: [10, 20], 10: [12, 30], 12: [12, 32], 14: [20, 40] }, note: 'Lofts at both ends with doors on the side wall.' },
    'lofted-barn-cabin': { label: 'Lofted Barn Cabin', group: 'Cabins', roof: 'gambrel', door: 'end', porch: 'front', lofts: true, sizes: { 8: [12, 20], 10: [12, 30], 12: [14, 32], 14: [20, 40] }, note: 'Barn roof, front porch and lofts at both ends.' },
    'side-lofted-barn-cabin': { label: 'Side Lofted Barn Cabin', group: 'Cabins', roof: 'gambrel', door: 'side', porch: 'side', lofts: true, sizes: { 10: [16, 30], 12: [16, 32], 14: [20, 40] }, note: 'Side porch with twin lofts.' },
    'standard-cabin': { label: 'Standard Cabin', group: 'Cabins', roof: 'gable', door: 'end', porch: 'front', sizes: { 8: [12, 20], 10: [12, 30], 12: [14, 32], 14: [20, 40] }, note: '4\' full-width front porch, 11-lite door and three 2x3 windows.' },
    'deluxe-side-cabin': { label: 'Deluxe Side Cabin', group: 'Cabins', roof: 'gable', door: 'side', porch: 'side', sizes: { 10: [16, 30], 12: [16, 32], 14: [20, 40] }, note: 'Side entry with an upgraded porch.' },
    'portable-garage': { label: 'Portable Garage', group: 'Garages', roof: 'gable', door: 'garage', porch: null, sizes: { 12: [20, 32], 14: [20, 40] }, note: 'One 9\' roll-up door, a 36x80 walk-in door and a 2x3 window.' },
    'standard-utility': { label: 'Standard Utility', group: 'Utility', roof: 'gable', door: 'end', porch: null, pitch: true, sizes: { 8: [8, 20], 10: [10, 30], 12: [12, 40], 14: [20, 40] }, note: 'Gable roof with end-wall doors.' },
    'side-utility': { label: 'Side Utility', group: 'Utility', roof: 'gable', door: 'side', porch: null, pitch: true, sizes: { 8: [8, 20], 10: [10, 30], 12: [12, 40], 14: [20, 40] }, note: 'Side entry with balanced windows.' }
  };

  const PRESETS = {
    'cc-24x25': { brand: 'cc', cc: { type: 'garage', roof: 'vertical', w: 24, l: 25, h: 10, sides: 'closed', panel: 3, front: 'closed', back: 'closed', lean: 'none', leanW: 12, roll: 1, rollSize: '9x9', rollWall: 'front', walk: 1, win: 0, winSize: '30x36', roofColor: 'Black', wallColor: 'Black', trimColor: 'Black', doorColor: 'White', gauge: '12', anchor: 'Concrete' } },
    'cc-30x70': { brand: 'cc', cc: { type: 'garage', roof: 'vertical', w: 30, l: 70, h: 16, sides: 'closed', panel: 3, front: 'closed', back: 'closed', lean: 'none', leanW: 12, roll: 1, rollSize: '14x14', rollWall: 'front', walk: 2, win: 4, winSize: '30x36', roofColor: 'White', wallColor: 'Tan', trimColor: 'White', doorColor: 'White', gauge: '12', anchor: 'Concrete' } },
    'cc-24x35': { brand: 'cc', cc: { type: 'carport', roof: 'vertical', w: 24, l: 35, h: 14, sides: 'partial', panel: 6, front: 'gable', back: 'partial', lean: 'none', leanW: 12, roll: 0, rollSize: '9x9', rollWall: 'front', walk: 0, win: 0, winSize: '30x36', roofColor: 'White', wallColor: 'White', trimColor: 'White', doorColor: 'White', gauge: '12', anchor: 'Concrete' } }
  };

  const DEFAULT = {
    brand: 'cc',
    cc: { type: 'garage', roof: 'vertical', w: 24, l: 30, h: 10, sides: 'closed', panel: 3, front: 'closed', back: 'closed', lean: 'none', leanW: 12, roll: 1, rollSize: '9x9', rollWall: 'front', walk: 1, win: 1, winSize: '30x36', roofColor: 'Cardinal Red', wallColor: 'White', trimColor: 'Cardinal Red', doorColor: 'White', gauge: '12', anchor: 'Concrete' },
    wk: { style: 'lofted-barn', w: 12, l: 20, pitch: '5/12', roofType: 'metal', metal: 'Charcoal', shingle: 'Weathered Wood', finish: 'paint', paint: 'Barn Red', stain: 'Cedar', trim: 'White', win: 2 }
  };

  let S = JSON.parse(JSON.stringify(DEFAULT));
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved && saved.cc && saved.wk) S = Object.assign(S, saved);
  } catch (e) { /* private mode */ }
  try {
    const m = location.hash.match(/^#design=(.+)$/);
    if (m) { const d = JSON.parse(decodeURIComponent(escape(atob(m[1])))); if (d.cc && d.wk) S = d; }
  } catch (e) { /* bad link */ }

  if (LOCK) S.brand = LOCK;
  const hex = (list, name) => (list.find(c => c[0] === name) || list[0])[1];
  const feet = v => (Math.round(v * 10) / 10) + '′';

  /* ---------- renderer ---------- */
  const stage = $('.bv-stage');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-label', '3D view of your building. Drag sideways to turn it.');
  canvas.setAttribute('role', 'img');
  stage.prepend(canvas);
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  } catch (e) {
    stage.classList.add('no3d');
    $('.bv-fallback').hidden = false;
  }
  const scene = new T.Scene();
  scene.background = new T.Color('#cfe3ef');
  scene.fog = new T.Fog('#cfe3ef', 120, 330);
  const camera = new T.PerspectiveCamera(36, 1, 0.5, 1200);
  if (renderer) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
  }
  scene.add(new T.HemisphereLight('#ffffff', '#6b7a55', 0.75));
  const sun = new T.DirectionalLight('#fff6e6', 0.95);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);
  const ground = new T.Mesh(new T.CircleGeometry(400, 48), new T.MeshLambertMaterial({ color: '#5d7d3c' }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const padMat = new T.MeshLambertMaterial({ color: '#c9c7c1' });
  let model = new T.Group();
  scene.add(model);

  /* ---------- textures: drawn on canvas, scaled by UVs in feet ---------- */
  const texCache = new Map();
  function tex(kind, color) {
    const key = kind + color;
    if (texCache.has(key)) return texCache.get(key);
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const base = new T.Color(color);
    const shade = f => '#' + base.clone().multiplyScalar(f).getHexString();
    const lift = f => '#' + base.clone().lerp(new T.Color('#ffffff'), f).getHexString();
    if (kind === 'rib') {
      c.width = 64; c.height = 8;
      g.fillStyle = color; g.fillRect(0, 0, 64, 8);
      g.fillStyle = shade(0.72); g.fillRect(0, 0, 4, 8);
      g.fillStyle = lift(0.18); g.fillRect(4, 0, 3, 8);
      g.fillStyle = shade(0.86); g.fillRect(30, 0, 2, 8);
    } else if (kind === 'smart') {
      c.width = 64; c.height = 8;
      g.fillStyle = color; g.fillRect(0, 0, 64, 8);
      g.fillStyle = shade(0.62); g.fillRect(0, 0, 3, 8);
      g.fillStyle = lift(0.12); g.fillRect(3, 0, 2, 8);
    } else if (kind === 'shingle') {
      c.width = 128; c.height = 64;
      g.fillStyle = color; g.fillRect(0, 0, 128, 64);
      g.fillStyle = shade(0.6);
      g.fillRect(0, 30, 128, 3); g.fillRect(0, 62, 128, 2);
      for (let i = 0; i < 4; i++) { g.fillRect(i * 32 + 4, 0, 2, 31); g.fillRect(i * 32 + 20, 33, 2, 30); }
      g.fillStyle = lift(0.08); g.fillRect(0, 0, 128, 4); g.fillRect(0, 33, 128, 4);
    } else if (kind === 'slat') {
      c.width = 32; c.height = 8;
      g.fillStyle = color; g.fillRect(0, 0, 32, 8);
      g.fillStyle = shade(0.8); g.fillRect(0, 0, 3, 8);
      g.fillStyle = lift(0.2); g.fillRect(3, 0, 2, 8);
    } else {
      c.width = c.height = 4; g.fillStyle = color; g.fillRect(0, 0, 4, 4);
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.encoding = T.sRGBEncoding;
    t.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1;
    texCache.set(key, t);
    return t;
  }
  const matCache = new Map();
  function mat(kind, color, opts) {
    const key = kind + color + (opts ? JSON.stringify(opts) : '');
    if (matCache.has(key)) return matCache.get(key);
    const m = new T.MeshStandardMaterial(Object.assign({ map: tex(kind, color), roughness: kind === 'rib' || kind === 'slat' ? 0.55 : 0.85, metalness: kind === 'rib' ? 0.15 : 0 }, opts || {}));
    matCache.set(key, m);
    return m;
  }
  /* rewrite UVs from local x/y so one texture tile = one rib (spacing ft). across=true turns the stripes 90 degrees */
  function feetUV(geom, spacing, across, vs) {
    vs = vs || 4;
    const p = geom.attributes.position, uv = geom.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      if (across) uv.setXY(i, y / spacing, x / vs); else uv.setXY(i, x / spacing, y / vs);
    }
    uv.needsUpdate = true;
    return geom;
  }
  function solid(color) { return mat('flat', color); }
  function shadowed(m) { m.castShadow = true; m.receiveShadow = true; return m; }

  /* a flat panel w x h, centred at its own origin in local XY, facing +z */
  function panel(w, h, kind, color, spacing, across, opts) {
    const g = feetUV(new T.PlaneGeometry(w, h), spacing, across);
    return shadowed(new T.Mesh(g, mat(kind, color, Object.assign({ side: T.DoubleSide }, opts || {}))));
  }
  /* polygon in XY (array of [x,y]) */
  function poly(points, kind, color, spacing, across) {
    const sh = new T.Shape(points.map(p => new T.Vector2(p[0], p[1])));
    const g = feetUV(new T.ShapeGeometry(sh), spacing, across);
    return shadowed(new T.Mesh(g, mat(kind, color, { side: T.DoubleSide })));
  }
  function box(w, h, d, color) { return shadowed(new T.Mesh(new T.BoxGeometry(w, h, d), solid(color))); }
  /* a beam from a to b ([x,y,z]) with a square section */
  function beam(a, b, size, color) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b);
    const len = A.distanceTo(B);
    const m = box(size, size, len, color);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.lookAt(B);
    return m;
  }
  /* roof from a cross-section profile (points left eave to right eave), length L, ends overhang oh */
  function roof(group, prof, L, oh, kind, color, spacing, across, trimColor, vs) {
    for (let i = 0; i < prof.length - 1; i++) {
      const [x1, y1] = prof[i], [x2, y2] = prof[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const g = feetUV(new T.PlaneGeometry(len, L + oh * 2), spacing, across, vs);
      g.rotateX(-Math.PI / 2);
      const m = shadowed(new T.Mesh(g, mat(kind, color, { side: T.DoubleSide })));
      m.rotation.z = Math.atan2(y2 - y1, x2 - x1);
      m.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0);
      group.add(m);
      if (trimColor) {
        [1, -1].forEach(s => group.add(beam([x1, y1 + 0.05, s * (L / 2 + oh)], [x2, y2 + 0.05, s * (L / 2 + oh)], 0.22, trimColor)));
      }
    }
    if (trimColor) {
      const r = prof.reduce((a, p) => (p[1] > a[1] ? p : a));
      group.add(beam([r[0], r[1] + 0.08, -L / 2 - oh], [r[0], r[1] + 0.08, L / 2 + oh], 0.3, trimColor));
      [prof[0], prof[prof.length - 1]].forEach(p => group.add(beam([p[0], p[1], -L / 2 - oh], [p[0], p[1], L / 2 + oh], 0.2, trimColor)));
    }
  }
  /* place a flat object on a wall. wall: front|back|left|right, u = position along wall from its centre, y = bottom */
  function onWall(obj, wall, W, L, u, y, inset) {
    const e = 0.04 + (inset || 0);
    if (wall === 'front') { obj.position.set(u, y, L / 2 + e); }
    else if (wall === 'back') { obj.position.set(-u, y, -L / 2 - e); obj.rotation.y = Math.PI; }
    else if (wall === 'right') { obj.position.set(W / 2 + e, y, -u); obj.rotation.y = Math.PI / 2; }
    else { obj.position.set(-W / 2 - e, y, u); obj.rotation.y = -Math.PI / 2; }
    return obj;
  }
  function rollDoor(w, h, color, trim) {
    const g = new T.Group();
    const p = panel(w, h, 'slat', color, 0.28, true); p.position.y = h / 2; g.add(p);
    const f = box(w + 0.4, 0.25, 0.08, trim); f.position.y = h + 0.12; g.add(f);
    [-1, 1].forEach(s => { const b = box(0.2, h, 0.08, trim); b.position.set(s * (w / 2 + 0.1), h / 2, 0); g.add(b); });
    return g;
  }
  function walkDoor(color, trim, glass) {
    const g = new T.Group();
    const p = panel(3, 6.67, 'flat', color); p.position.y = 3.335; g.add(p);
    if (glass) { const gl = panel(1.9, 3, 'flat', '#33414d', 1, false, { roughness: 0.15, metalness: 0.3 }); gl.position.set(0, 4.7, 0.02); g.add(gl); }
    const k = box(0.15, 0.15, 0.15, '#c9a24a'); k.position.set(1.15, 3.3, 0.08); g.add(k);
    [-1, 1].forEach(s => { const b = box(0.18, 6.85, 0.06, trim); b.position.set(s * 1.59, 3.42, 0); g.add(b); });
    const t = box(3.36, 0.18, 0.06, trim); t.position.y = 6.76; g.add(t);
    return g;
  }
  function windowUnit(w, h, trim, shutters) {
    const g = new T.Group();
    const gl = panel(w, h, 'flat', '#2f3c47', 1, false, { roughness: 0.12, metalness: 0.35 }); gl.position.y = h / 2; g.add(gl);
    const fr = [[w + 0.3, 0.18, 0, h + 0.09], [w + 0.3, 0.18, 0, -0.09], [0.18, h, -w / 2 - 0.06, h / 2], [0.18, h, w / 2 + 0.06, h / 2], [0.08, h, 0, h / 2], [w, 0.08, 0, h / 2]];
    fr.forEach(([a, b, x, y]) => { const m = box(a, b, 0.06, trim); m.position.set(x, y, 0.03); g.add(m); });
    if (shutters) [-1, 1].forEach(s => { const sh = panel(w * 0.45, h, 'smart', shutters, 0.25); sh.position.set(s * (w / 2 + w * 0.3), h / 2, 0.02); g.add(sh); });
    return g;
  }
  function barnDoors(w, h, color, trim) {
    const g = new T.Group();
    const p = panel(w, h, 'smart', color, 0.667); p.position.y = h / 2; g.add(p);
    const leaves = w > 4.5 ? 2 : 1, lw = w / leaves;
    for (let i = 0; i < leaves; i++) {
      const cx = -w / 2 + lw * (i + 0.5);
      [[cx - lw / 2 + 0.12, h / 2, 0.24, h], [cx + lw / 2 - 0.12, h / 2, 0.24, h], [cx, h - 0.12, lw, 0.24], [cx, 0.12, lw, 0.24], [cx, h / 2, lw, 0.24]].forEach(([x, y, a, b]) => {
        const m = box(a, b, 0.07, trim); m.position.set(x, y, 0.04); g.add(m);
      });
      [[cx - lw / 2, 0.2, cx + lw / 2, h / 2], [cx - lw / 2, h - 0.2, cx + lw / 2, h / 2]].forEach(([x1, y1, x2, y2]) => {
        const d = beam([x1 + 0.15, y1, 0.05], [x2 - 0.15, y2, 0.05], 0.2, trim); g.add(d);
      });
    }
    return g;
  }
  /* ---------- Carolina Carports metal building ---------- */
  function buildMetal(c, warn) {
    const g = new T.Group();
    const W = c.w, L = c.l, H = c.h, pitch = 3 / 12, rise = W / 2 * pitch, oh = 0.6;
    const roofC = hex(CC_COLORS, c.roofColor), wallC = hex(CC_COLORS, c.wallColor), trimC = hex(CC_COLORS, c.trimColor), doorC = hex(CC_COLORS, c.doorColor);
    const vertical = c.roof === 'vertical';
    const prof = [[-W / 2 - oh, H - oh * pitch], [0, H + rise], [W / 2 + oh, H - oh * pitch]];
    roof(g, prof, L, 0.4, 'rib', roofC, 0.75, vertical, trimC);
    // frame: legs and trusses every ~5 ft
    const bays = Math.max(1, Math.ceil(L / 5)), frame = '#9da1a4';
    for (let i = 0; i <= bays; i++) {
      const z = -L / 2 + L * i / bays;
      [-1, 1].forEach(s => {
        const leg = box(0.22, H, 0.22, frame); leg.position.set(s * (W / 2 - 0.12), H / 2, z); g.add(leg);
        g.add(beam([s * (W / 2 - 0.12), H - 0.1, z], [0, H + rise - 0.25, z], 0.2, frame));
      });
      if (W >= 18) g.add(beam([-W / 2 + 0.3, H - 0.1, z], [W / 2 - 0.3, H - 0.1, z], 0.14, frame));
    }
    [-1, 1].forEach(s => g.add(beam([s * (W / 2 - 0.12), 0.1, -L / 2], [s * (W / 2 - 0.12), 0.1, L / 2], 0.24, frame)));
    // walls
    const across = !vertical; // boxed eave = horizontal panels
    const sideH = c.sides === 'closed' ? H : c.sides === 'partial' ? Math.min(c.panel, H) : 0;
    if (sideH > 0) [-1, 1].forEach(s => {
      const p = panel(L, sideH, 'rib', wallC, 0.75, across);
      p.rotation.y = s * Math.PI / 2;
      p.position.set(s * W / 2, H - sideH / 2, 0);
      g.add(p);
    });
    const gableTop = [[-W / 2, H], [0, H + rise], [W / 2, H]];
    ['front', 'back'].forEach(end => {
      const mode = c[end], z = end === 'front' ? L / 2 : -L / 2;
      if (mode === 'open') return;
      const low = mode === 'closed' ? 0 : mode === 'partial' ? H - Math.min(c.panel, H) : H;
      const pts = low < H ? [[-W / 2, low], ...gableTop, [W / 2, low]] : gableTop;
      const m = poly(pts, 'rib', wallC, 0.75, across);
      m.position.z = z;
      g.add(m);
    });
    // corner trim
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => {
      const lowSide = sideH > 0 ? H - sideH : H, lowEnd = c[sz > 0 ? 'front' : 'back'] === 'closed' ? 0 : H;
      const low = Math.min(lowSide, lowEnd);
      if (low < H) { const t = box(0.3, H - low, 0.3, trimC); t.position.set(sx * W / 2, low + (H - low) / 2, sz * L / 2); g.add(t); }
    });
    // lean-tos
    const leanSides = c.lean === 'both' ? [-1, 1] : c.lean === 'left' ? [-1] : c.lean === 'right' ? [1] : [];
    leanSides.forEach(s => {
      const lw = c.leanW, top = H - 0.8, low = Math.max(top - lw * pitch, 6.5);
      const lp = s > 0 ? [[W / 2, top], [W / 2 + lw + 0.4, low - 0.1]] : [[-W / 2 - lw - 0.4, low - 0.1], [-W / 2, top]];
      roof(g, lp, L, 0.2, 'rib', roofC, 0.75, vertical, null);
      const ex = s * (W / 2 + lw);
      for (let i = 0; i <= bays; i++) {
        const z = -L / 2 + L * i / bays;
        const leg = box(0.22, low, 0.22, frame); leg.position.set(ex, low / 2, z); g.add(leg);
      }
      g.add(beam([ex, low - 0.1, -L / 2 - 0.2], [ex, low - 0.1, L / 2 + 0.2], 0.25, trimC));
    });
    // openings
    const [rw, rh] = c.rollSize.split('x').map(Number);
    const ends = { front: c.front === 'closed', back: c.back === 'closed', right: c.sides === 'closed', left: c.sides === 'closed' };
    const plan = { front: [], back: [], right: [], left: [] };
    if (c.roll > 0) {
      const walls = c.rollWall === 'side' ? ['right', 'left'] : ['front'];
      if (rh > H - 0.6) warn.push('A ' + c.rollSize + ' door needs legs taller than ' + (rh + 0.6).toFixed(0) + '′. Raise the leg height or pick a smaller door.');
      for (let i = 0; i < c.roll; i++) plan[walls[i % walls.length]].push({ k: 'roll', w: rw, h: Math.min(rh, H - 0.6) });
    }
    const walkWalls = ['right', 'front', 'left', 'back'].filter(w => ends[w]);
    const winWalls = ['right', 'left', 'back', 'front'].filter(w => ends[w]);
    if ((c.walk || c.win) && !walkWalls.length) warn.push('Enclose the sides or an end to add walk-in doors and windows.');
    else {
      for (let i = 0; i < c.walk; i++) plan[walkWalls[i % walkWalls.length]].push({ k: 'walk', w: 3 });
      const [ww, wh] = c.winSize.split('x').map(n => Number(n) / 12);
      for (let i = 0; i < c.win; i++) plan[winWalls[i % winWalls.length]].push({ k: 'win', w: ww, h: wh });
    }
    Object.keys(plan).forEach(wall => {
      const items = plan[wall];
      if (!items.length) return;
      if (!ends[wall]) { warn.push('Close the ' + (wall === 'left' || wall === 'right' ? 'sides' : wall + ' end') + ' to fit the doors or windows you picked there.'); return; }
      const len = wall === 'front' || wall === 'back' ? W : L;
      const total = items.reduce((a, it) => a + it.w + 1.5, 0);
      if (total > len - 2) { warn.push('That many doors and windows won’t fit on the ' + wall + ' wall. Make it longer or use fewer.'); return; }
      let u = -total / 2;
      items.forEach(it => {
        const cx = u + (it.w + 1.5) / 2; u += it.w + 1.5;
        let o;
        if (it.k === 'roll') o = rollDoor(it.w, it.h, doorC, trimC);
        else if (it.k === 'walk') o = walkDoor(doorC, trimC, false);
        else { o = windowUnit(it.w, it.h, trimC); o.position.y = 0; }
        g.add(onWall(o, wall, W, L, cx, it.k === 'win' ? Math.min(4, H - it.h - 1) : 0));
      });
    });
    const pad = new T.Mesh(new T.BoxGeometry(W + (leanSides.length ? 0 : 1) + leanSides.reduce(a => a + c.leanW, 0), 0.3, L + 1), padMat);
    pad.position.set(leanSides.length === 1 ? leanSides[0] * c.leanW / 2 : 0, 0.15, 0);
    pad.receiveShadow = true; g.add(pad);
    g.position.y = 0.3;
    return { g, size: { x: W + leanSides.length * c.leanW, y: H + rise, z: L } };
  }

  /* ---------- Weather King shed ---------- */
  function buildShed(c, warn) {
    const st = WK_STYLES[c.style];
    const g = new T.Group();
    const W = c.w, L = c.l, base = 0.55;
    const steep = st.pitch && c.pitch === '7/12';
    const Hw = (st.roof === 'gambrel' ? 6.2 : steep ? 6.25 : 7.67);
    const top = base + Hw;
    const sid = c.finish === 'stain' ? hex(WK_STAIN, c.stain) : hex(WK_PAINT, c.paint);
    const trim = hex(WK_PAINT, c.trim);
    const roofC = c.roofType === 'shingle' ? hex(WK_SHINGLE, c.shingle) : hex(WK_METAL, c.metal);
    let inner;
    if (st.roof === 'gambrel') {
      const kx = W * 0.3, ky = top + W * 0.34, ry = ky + W * 0.12;
      inner = [[-W / 2, top], [-kx, ky], [0, ry], [kx, ky], [W / 2, top]];
    } else {
      inner = [[-W / 2, top], [0, top + W / 2 * (steep ? 7 / 12 : 5 / 12)], [W / 2, top]];
    }
    // roof profile with eave overhang
    const oh = 0.5;
    const a0 = inner[0], a1 = inner[1], n = inner.length;
    const dx = a1[0] - a0[0], dy = a1[1] - a0[1], dl = Math.hypot(dx, dy);
    const eaveL = [a0[0] - dx / dl * oh, a0[1] - dy / dl * oh];
    const eaveR = [-eaveL[0], eaveL[1]];
    const prof = [eaveL, ...inner.slice(1, n - 1), eaveR];
    if (c.roofType === 'shingle') roof(g, prof, L, 0.5, 'shingle', roofC, 3, true, trim, 0.84);
    else roof(g, prof, L, 0.5, 'rib', roofC, 0.75, true, trim);
    // porch plan
    const porch = st.porch, pd = 4;
    const front = porch === 'front' ? L / 2 - pd : L / 2;
    const sideSpan = porch === 'side' ? Math.min(L * 0.5, 12) : 0;
    const wallPts = [[-W / 2, base], ...inner, [W / 2, base]];
    // end walls
    const fw = poly(wallPts, 'smart', sid, 0.667, false); fw.position.z = front; g.add(fw);
    const bw = poly(wallPts, 'smart', sid, 0.667, false); bw.position.z = -L / 2; g.add(bw);
    if (porch === 'front') { const gb = poly(inner.concat([[-W / 2, top]]), 'smart', sid, 0.667, false); gb.position.z = L / 2; g.add(gb); }
    const bodyL = front + L / 2, bodyZ = (front - L / 2) / 2;
    // side walls
    const side = (s, z0, z1, x) => { const p = panel(z1 - z0, Hw, 'smart', sid, 0.667); p.rotation.y = s * Math.PI / 2; p.position.set(x, base + Hw / 2, (z0 + z1) / 2); g.add(p); };
    side(-1, -L / 2, front, -W / 2);
    if (porch === 'side') {
      const z0 = -sideSpan / 2, z1 = sideSpan / 2, xin = W / 2 - pd;
      side(1, -L / 2, z0, W / 2); side(1, z1, front, W / 2); side(1, z0, z1, xin);
      [z0, z1].forEach(z => { const r = panel(pd, Hw, 'smart', sid, 0.667); r.position.set(W / 2 - pd / 2, base + Hw / 2, z); g.add(r); });
      porchDeck(g, W / 2 - pd / 2, (z0 + z1) / 2, pd, sideSpan, base, top, trim, 'side');
    } else side(1, -L / 2, front, W / 2);
    if (porch === 'front') porchDeck(g, 0, L / 2 - pd / 2, W, pd, base, top, trim, 'front');
    // corner boards and base skirt
    const corners = [[-W / 2, front], [W / 2, front], [-W / 2, -L / 2], [W / 2, -L / 2]];
    corners.forEach(([x, z]) => { const t = box(0.32, Hw, 0.32, trim); t.position.set(x, base + Hw / 2, z); g.add(t); });
    const skirt = box(W + 0.1, base, bodyL + 0.1, '#5b4a3a'); skirt.position.set(0, base / 2, bodyZ); g.add(skirt);
    // doors & windows
    const doorWall = st.door === 'side' ? 'right' : 'front';
    const wallLen = doorWall === 'front' ? W : L;
    const frontZ = front;
    const place = (o, wall, u, y) => {
      if (wall === 'front') { o.position.set(u, y, frontZ + 0.04); }
      else if (wall === 'right') {
        const inPorch = porch === 'side' && Math.abs(u) < sideSpan / 2;
        o.position.set((inPorch ? W / 2 - pd : W / 2) + 0.04, y, -u); o.rotation.y = Math.PI / 2;
      } else onWall(o, wall, W, L, u, y);
      g.add(o);
    };
    const used = [];
    if (st.door === 'garage') {
      place(rollDoor(9, 7, '#f2f2f2', trim), 'front', 0, base);
      place(walkDoor(sid, trim, false), 'right', L / 4, base);
      used.push(['right', L / 4]);
    } else if (porch) {
      place(walkDoor(trim, trim, true), doorWall, 0, base);
      used.push([doorWall, 0]);
    } else {
      const dw = W >= 10 ? 6 : 3.83;
      place(barnDoors(dw, Math.min(6.25, Hw - 0.3), sid, trim), doorWall, 0, base);
      used.push([doorWall, 0]);
    }
    const winH = 3, winW = 2;
    const slots = [];
    const sideSlots = porch === 'side' ? [-(sideSpan / 2 + (L / 2 - sideSpan / 2) / 2), sideSpan / 2 + (L / 2 - sideSpan / 2) / 2] : st.door === 'side' ? [-L / 4 - 1, L / 4 + 1] : [-L / 4, L / 4];
    if (porch === 'front' || porch === 'side') { slots.push(['front', porch === 'front' ? W / 4 + 0.5 : 0]); }
    sideSlots.forEach(u => slots.push(['right', u]));
    [-L / 4, L / 4, 0].forEach(u => slots.push(['left', u]));
    slots.push(['back', 0]);
    const free = slots.filter(([w, u]) => !used.some(([uw, uu]) => uw === w && Math.abs(uu - u) < 4.5));
    if (c.win > free.length) warn.push('This size fits up to ' + free.length + ' windows in this layout.');
    free.slice(0, c.win).forEach(([w, u]) => place(windowUnit(winW, winH, trim, c.finish === 'paint' && st.porch ? trim : null), w, u, base + Math.min(3.2, Hw - winH - 0.75)));
    const runners = box(W + 0.4, 0.2, L + 0.2, '#4a3b2f'); runners.position.y = 0.1; g.add(runners);
    return { g, size: { x: W, y: prof.reduce((a, p) => Math.max(a, p[1]), 0), z: L } };
  }
  function porchDeck(g, cx, cz, w, d, base, top, trim, kind) {
    const deck = new T.Mesh(feetUV(new T.PlaneGeometry(w, d), 0.5, kind === 'front'), mat('smart', '#9b7b58'));
    deck.rotation.x = -Math.PI / 2; deck.position.set(cx, base + 0.02, cz); deck.receiveShadow = true; g.add(deck);
    const posts = kind === 'front' ? [[-w / 2 + 0.2, cz + d / 2 - 0.2], [w / 2 - 0.2, cz + d / 2 - 0.2]] : [[cx + w / 2 - 0.2, cz - d / 2 + 0.2], [cx + w / 2 - 0.2, cz + d / 2 - 0.2]];
    if (kind === 'front' && w >= 12) posts.push([0, cz + d / 2 - 0.2]);
    posts.forEach(([x, z]) => { const p = box(0.35, top - base, 0.35, trim); p.position.set(x, base + (top - base) / 2, z); g.add(p); });
    // railing with a 4 ft gap for the steps
    const rail = (a, b) => { g.add(beam([a[0], base + 3, a[1]], [b[0], base + 3, b[1]], 0.18, trim)); g.add(beam([a[0], base + 0.4, a[1]], [b[0], base + 0.4, b[1]], 0.14, trim));
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(len / 0.5);
      for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; const s = box(0.1, 2.6, 0.1, trim); s.position.set(x, base + 1.7, z); g.add(s); } };
    if (kind === 'front') { const e = cz + d / 2 - 0.2; rail([-w / 2 + 0.2, e], [-2, e]); rail([2, e], [w / 2 - 0.2, e]); }
    else { const x = cx + w / 2 - 0.2; rail([x, cz - d / 2 + 0.2], [x, cz - 2]); rail([x, cz + 2], [x, cz + d / 2 - 0.2]); }
    const step = box(kind === 'front' ? 4 : 1.2, base, kind === 'front' ? 1.2 : 4, '#8a6c4c');
    if (kind === 'front') step.position.set(0, base / 2, cz + d / 2 + 0.6); else step.position.set(cx + w / 2 + 0.6, base / 2, cz);
    g.add(step);
  }

  /* ---------- camera / orbit ---------- */
  const orbit = { theta: 0.65, phi: 1.2, r: 60, target: new T.Vector3(0, 6, 0), spin: !matchMedia('(prefers-reduced-motion: reduce)').matches, fitR: 60 };
  function placeCamera() {
    const { theta, phi, r, target } = orbit;
    camera.position.set(target.x + r * Math.sin(phi) * Math.sin(theta), target.y + r * Math.cos(phi), target.z + r * Math.sin(phi) * Math.cos(theta));
    camera.lookAt(target);
  }
  function fit(size) {
    const diag = Math.hypot(size.x, size.y, size.z);
    const aspect = camera.aspect || 1.4;
    orbit.fitR = Math.max(18, diag * (aspect < 1 ? 1.75 : 1.25) + 6);
    orbit.r = orbit.fitR;
    orbit.target.set(0, Math.min(size.y * 0.42, 10), 0);
    const s = Math.max(size.x, size.z) * 0.75 + 10;
    Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 400 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(s * 0.9, s * 1.6, s * 1.1);
  }
  let dragging = null, pinch = null;
  const pts = new Map();
  canvas.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); orbit.spin = false; syncSpin(); if (pts.size === 1) dragging = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) orbit.r = Math.min(orbit.fitR * 2.2, Math.max(orbit.fitR * 0.35, orbit.r * pinch / d));
      pinch = d; draw(); return;
    }
    if (!dragging) return;
    orbit.theta -= (e.clientX - dragging[0]) * 0.008;
    if (e.pointerType === 'mouse') orbit.phi = Math.min(1.5, Math.max(0.25, orbit.phi - (e.clientY - dragging[1]) * 0.006));
    dragging = [e.clientX, e.clientY]; draw();
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) dragging = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && document.activeElement !== canvas) return; e.preventDefault(); orbit.r = Math.min(orbit.fitR * 2.2, Math.max(orbit.fitR * 0.35, orbit.r * (1 + Math.sign(e.deltaY) * 0.08))); draw(); }, { passive: false });
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', e => {
    const k = e.key;
    if (k === 'ArrowLeft') orbit.theta += 0.15; else if (k === 'ArrowRight') orbit.theta -= 0.15;
    else if (k === 'ArrowUp') orbit.phi = Math.max(0.25, orbit.phi - 0.1); else if (k === 'ArrowDown') orbit.phi = Math.min(1.5, orbit.phi + 0.1);
    else if (k === '+' || k === '=') orbit.r *= 0.9; else if (k === '-') orbit.r *= 1.1; else return;
    e.preventDefault(); orbit.spin = false; syncSpin(); draw();
  });
  root.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.view;
    orbit.spin = false; syncSpin(); orbit.r = orbit.fitR;
    if (v === 'front') { orbit.theta = 0; orbit.phi = 1.38; }
    else if (v === 'side') { orbit.theta = Math.PI / 2; orbit.phi = 1.38; }
    else if (v === 'top') { orbit.theta = 0.6; orbit.phi = 0.35; }
    else { orbit.theta = 0.65; orbit.phi = 1.2; }
    draw();
  }));
  const spinBtn = $('[data-spin]');
  function syncSpin() { if (spinBtn) { spinBtn.setAttribute('aria-pressed', String(orbit.spin)); spinBtn.textContent = orbit.spin ? 'Stop turning' : 'Turn it'; } }
  if (spinBtn) spinBtn.addEventListener('click', () => { orbit.spin = !orbit.spin; syncSpin(); loop(); });

  function resize() {
    if (!renderer) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    draw();
  }
  const ro = new ResizeObserver(resize); ro.observe(stage);
  let raf = 0, visible = true;
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); });
  io.observe(stage);
  function draw() { if (!renderer) return; placeCamera(); renderer.render(scene, camera); }
  function loop() {
    cancelAnimationFrame(raf);
    if (!orbit.spin || !visible) return;
    const step = () => { orbit.theta += 0.0035; draw(); if (orbit.spin && visible) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }

  /* ---------- rebuild ---------- */
  function dispose(o) { o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
  let lastKey = '';
  function rebuild() {
    normalize();
    const warn = [];
    const out = S.brand === 'cc' ? buildMetal(S.cc, warn) : buildShed(S.wk, warn);
    scene.remove(model); dispose(model);
    model = out.g;
    model.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    scene.add(model);
    const key = S.brand + (S.brand === 'cc' ? [S.cc.w, S.cc.l, S.cc.h, S.cc.lean, S.cc.leanW] : [S.wk.style, S.wk.w, S.wk.l]).join();
    if (key !== lastKey) { fit(out.size); lastKey = key; }
    draw();
    const wbox = $('.bv-warn');
    wbox.hidden = !warn.length;
    wbox.textContent = warn.join(' ');
    $('.bv-dims').textContent = S.brand === 'cc'
      ? S.cc.w + '′ W × ' + S.cc.l + '′ L × ' + S.cc.h + '′ legs'
      : S.wk.w + '′ × ' + S.wk.l + '′ ' + WK_STYLES[S.wk.style].label;
    $('.bv-brand').textContent = S.brand === 'cc' ? 'Carolina Carports' : 'Weather King';
    summary();
    try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { }
    try { history.replaceState(null, '', '#design=' + btoa(unescape(encodeURIComponent(JSON.stringify(S))))); } catch (e) { }
  }

  /* ---------- controls ---------- */
  const panelCC = $('[data-panel=cc]'), panelWK = $('[data-panel=wk]');
  function seg(name, opts, cur, ctx) {
    return '<div class="seg" role="radiogroup" aria-label="' + name + '">' + opts.map(([v, l]) =>
      '<button type="button" role="radio" aria-checked="' + (String(cur) === String(v)) + '" data-set="' + ctx + '" data-v="' + v + '">' + l + '</button>').join('') + '</div>';
  }
  function swatches(name, list, cur, ctx) {
    return '<div class="sw" role="radiogroup" aria-label="' + name + '">' + list.map(([n, h]) =>
      '<button type="button" role="radio" aria-checked="' + (n === cur) + '" data-set="' + ctx + '" data-v="' + n + '" title="' + n + '" aria-label="' + n + '" style="--c:' + h + '"></button>').join('') +
      '</div><p class="sw-name">' + cur + '</p>';
  }
  function range(id, label, min, max, step, val, ctx, unit, shown) {
    return '<div class="rng"><label for="' + id + '">' + label + '</label><output for="' + id + '">' + (shown !== undefined ? shown : val) + unit + '</output>' +
      '<input id="' + id + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" data-set="' + ctx + '" data-unit="' + unit + '"></div>';
  }
  function select(id, label, opts, cur, ctx) {
    return '<label class="sel" for="' + id + '"><span>' + label + '</span><select id="' + id + '" data-set="' + ctx + '">' +
      opts.map(([v, l]) => '<option value="' + v + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>';
  }
  const field = (title, body, open) => '<details class="grp"' + (open ? ' open' : '') + '><summary>' + title + '</summary><div class="grp-in">' + body + '</div></details>';
  const openState = {};
  function rememberOpen(p) { p.querySelectorAll('details').forEach((d, i) => { openState[p.dataset.panel + i] = d.open; }); }
  function restoreOpen(p) { p.querySelectorAll('details').forEach((d, i) => { const k = p.dataset.panel + i; if (k in openState) d.open = openState[k]; }); }

  function renderCC() {
    const c = S.cc;
    rememberOpen(panelCC);
    const wIdx = Math.max(0, CC_WIDTHS.indexOf(c.w));
    panelCC.innerHTML =
      field('1. Type and roof',
        seg('Building type', Object.entries(CC_TYPES).map(([k, v]) => [k, v.label]), c.type, 'cc.type') +
        '<p class="hint">Roof style</p>' + seg('Roof style', [['vertical', 'Vertical roof'], ['boxed', 'Boxed eave']], c.roof, 'cc.roof'), true) +
      field('2. Size',
        range('cc-w', 'Width', 0, CC_WIDTHS.length - 1, 1, wIdx, 'cc.wIdx', '\u2032', c.w) +
        range('cc-l', 'Length', 20, 120, 5, c.l, 'cc.l', '′') +
        range('cc-h', 'Leg height', 6, 20, 1, c.h, 'cc.h', '′') +
        '<p class="hint">Wider than 60′ or longer than 120′? Call us, they go much bigger.</p>', true) +
      field('3. Sides and ends',
        '<p class="hint">Sides</p>' + seg('Sides', [['open', 'Open'], ['partial', 'Panels from top'], ['closed', 'Enclosed']], c.sides, 'cc.sides') +
        '<p class="hint">Front end</p>' + seg('Front end', [['open', 'Open'], ['gable', 'Gable'], ['partial', 'Panels'], ['closed', 'Enclosed']], c.front, 'cc.front') +
        '<p class="hint">Back end</p>' + seg('Back end', [['open', 'Open'], ['gable', 'Gable'], ['partial', 'Panels'], ['closed', 'Enclosed']], c.back, 'cc.back') +
        (c.sides === 'partial' || c.front === 'partial' || c.back === 'partial' ? range('cc-p', 'Panel depth from the top', 3, Math.min(12, c.h), 3, Math.min(c.panel, c.h), 'cc.panel', '′') : '') +
        '<p class="hint">Lean-to</p>' + seg('Lean-to', [['none', 'None'], ['left', 'Left'], ['right', 'Right'], ['both', 'Both sides']], c.lean, 'cc.lean') +
        (c.lean !== 'none' ? seg('Lean-to width', [[10, '10′ wide'], [12, '12′ wide']], c.leanW, 'cc.leanW') : '')) +
      field('4. Doors and windows',
        range('cc-roll', 'Roll-up doors', 0, 4, 1, c.roll, 'cc.roll', '') +
        (c.roll ? select('cc-rs', 'Roll-up size (W x H, ft)', ROLL_SIZES.map(s => [s, s]), c.rollSize, 'cc.rollSize') + seg('Roll-up doors go on', [['front', 'Front end'], ['side', 'Sides']], c.rollWall, 'cc.rollWall') : '') +
        range('cc-walk', 'Walk-in doors (36 x 80)', 0, 4, 1, c.walk, 'cc.walk', '') +
        range('cc-win', 'Windows', 0, 8, 1, c.win, 'cc.win', '') +
        (c.win ? seg('Window size', [['30x30', '30 x 30'], ['30x36', '30 x 36']], c.winSize, 'cc.winSize') : '')) +
      field('5. Colors',
        '<p class="hint">Roof</p>' + swatches('Roof color', CC_COLORS, c.roofColor, 'cc.roofColor') +
        '<p class="hint">Walls</p>' + swatches('Wall color', CC_COLORS, c.wallColor, 'cc.wallColor') +
        '<p class="hint">Trim</p>' + swatches('Trim color', CC_COLORS, c.trimColor, 'cc.trimColor') +
        '<p class="hint">Doors</p>' + swatches('Door color', CC_COLORS, c.doorColor, 'cc.doorColor')) +
      field('6. Frame and anchors',
        '<p class="hint">Frame gauge</p>' + seg('Frame gauge', [['12', '12 gauge'], ['14', '14 gauge']], c.gauge, 'cc.gauge') +
        '<p class="hint">Anchored to</p>' + seg('Anchors', [['Concrete', 'Concrete'], ['Ground (rebar)', 'Ground'], ['Asphalt', 'Asphalt'], ['Mobile home', 'Mobile home']], c.anchor, 'cc.anchor') +
        '<p class="hint">Concrete and permits aren’t in our prices. Ask us what your county needs.</p>');
    restoreOpen(panelCC);
  }
  function renderWK() {
    const c = S.wk, st = WK_STYLES[c.style];
    rememberOpen(panelWK);
    const groups = {};
    Object.entries(WK_STYLES).forEach(([k, v]) => { (groups[v.group] = groups[v.group] || []).push([k, v.label]); });
    const widths = Object.keys(st.sizes).map(Number);
    const [lmin, lmax] = st.sizes[c.w];
    panelWK.innerHTML =
      field('1. Style',
        Object.entries(groups).map(([gname, list]) => '<p class="hint">' + gname + '</p>' + seg(gname, list, c.style, 'wk.style')).join('') +
        '<p class="note-line">' + st.note + (st.lofts ? ' Lofts are inside.' : '') + '</p>', true) +
      field('2. Size',
        '<p class="hint">Width</p>' + seg('Width', widths.map(w => [w, w + '′']), c.w, 'wk.w') +
        range('wk-l', 'Length', lmin, lmax, 2, c.l, 'wk.l', '′') +
        (st.pitch ? '<p class="hint">Roof pitch</p>' + seg('Roof pitch', [['5/12', '5/12 (7′8″ walls)'], ['7/12', '7/12 (6′3″ walls)']], c.pitch, 'wk.pitch') : ''), true) +
      field('3. Windows',
        range('wk-win', '2 x 3 windows', 0, 6, 1, c.win, 'wk.win', '') +
        '<p class="hint">Doors come with the style: ' + (st.door === 'garage' ? 'a 9′ roll-up and a 36 x 80 walk-in door.' : st.porch ? 'an 11-lite door on the porch.' : (c.w >= 10 ? '72″ double doors.' : 'a 46″ single door.')) + '</p>') +
      field('4. Siding and trim',
        seg('Siding finish', [['paint', 'Painted'], ['stain', 'Urethane stain']], c.finish, 'wk.finish') +
        (c.finish === 'paint' ? swatches('Siding color', WK_PAINT, c.paint, 'wk.paint') : swatches('Stain color', WK_STAIN, c.stain, 'wk.stain')) +
        '<p class="hint">Trim</p>' + swatches('Trim color', WK_PAINT, c.trim, 'wk.trim')) +
      field('5. Roof',
        seg('Roof type', [['metal', '29-gauge metal'], ['shingle', 'Shingles']], c.roofType, 'wk.roofType') +
        (c.roofType === 'metal' ? swatches('Metal roof color', WK_METAL, c.metal, 'wk.metal') : swatches('Shingle color', WK_SHINGLE, c.shingle, 'wk.shingle')));
    restoreOpen(panelWK);
  }
  function renderAll() {
    root.querySelectorAll('[data-brand]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.brand === S.brand)));
    panelCC.hidden = S.brand !== 'cc'; panelWK.hidden = S.brand !== 'wk';
    $('.bv-maker').href = S.brand === 'cc' ? 'https://carolinacarportsinc.com/color-planner' : 'https://designer.weatherking.biz/';
    if (S.brand === 'cc') renderCC(); else renderWK();
    rebuild();
  }
  function clampWK() {
    const st = WK_STYLES[S.wk.style];
    const ws = Object.keys(st.sizes).map(Number);
    if (!ws.includes(S.wk.w)) S.wk.w = ws.includes(12) ? 12 : ws[0];
    const [a, b] = st.sizes[S.wk.w];
    S.wk.l = Math.min(b, Math.max(a, S.wk.l - (S.wk.l % 2)));
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('button[data-set]');
    if (b) {
      const [ns, key] = b.dataset.set.split('.');
      let v = b.dataset.v;
      if (/^\d+$/.test(v)) v = Number(v);
      if (ns === 'cc' && key === 'type') Object.assign(S.cc, CC_TYPES[v], { type: v });
      else S[ns][key] = v;
      if (ns === 'wk') clampWK();
      if (ns === 'wk' && key === 'style' && !WK_STYLES[v].pitch) S.wk.pitch = '5/12';
      renderAll();
      const again = root.querySelector('[data-set="' + b.dataset.set + '"][data-v="' + b.dataset.v + '"]');
      if (again) again.focus({ preventScroll: true });
      return;
    }
    const br = e.target.closest('[data-brand]');
    if (br) { S.brand = br.dataset.brand; renderAll(); }
  });
  root.addEventListener('keydown', e => {
    const b = e.target.closest('[role=radio]');
    if (!b || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    const sibs = [...b.parentElement.querySelectorAll('[role=radio]')];
    const i = sibs.indexOf(b) + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1);
    const n = sibs[(i + sibs.length) % sibs.length];
    e.preventDefault(); n.click();
  });
  let rangeTimer = 0;
  const RERENDER = ['cc.h', 'cc.roll', 'cc.win', 'cc.walk', 'cc.panel'];
  root.addEventListener('input', e => {
    const r = e.target;
    if (!r.dataset || !r.dataset.set) return;
    const [ns, key] = r.dataset.set.split('.');
    let v = r.type === 'range' ? Number(r.value) : r.value;
    if (key === 'wIdx') { S.cc.w = CC_WIDTHS[v]; v = S.cc.w; } else S[ns][key] = v;
    const out = r.parentElement.querySelector('output');
    if (out) out.textContent = v + (r.dataset.unit || '');
    clearTimeout(rangeTimer);
    rangeTimer = setTimeout(rebuild, r.type === 'range' ? 25 : 0);
  });
  root.addEventListener('change', e => {
    const r = e.target;
    if (!r.dataset || !RERENDER.includes(r.dataset.set)) return;
    const id = r.id;
    renderAll();
    const n = document.getElementById(id); if (n) n.focus({ preventScroll: true });
  });
  /* keep choices consistent: doors need a closed wall */
  function normalize() {
    const c = S.cc;
    if (c.roll > 0) { if (c.rollWall === 'front') c.front = 'closed'; else c.sides = 'closed'; }
    c.panel = Math.min(c.panel, c.h);
  }

  /* ---------- summary and quote ---------- */
  function lines() {
    if (S.brand === 'cc') {
      const c = S.cc, endName = { open: 'open', gable: 'gable only', partial: c.panel + '′ panels from top', closed: 'enclosed' };
      const L = [
        ['Brand', 'Carolina Carports'],
        ['Building', CC_TYPES[c.type].label + ', ' + (c.roof === 'vertical' ? 'vertical roof' : 'boxed eave roof')],
        ['Size', c.w + '′ W x ' + c.l + '′ L x ' + c.h + '′ leg height'],
        ['Sides', c.sides === 'partial' ? c.panel + '′ panels from top' : c.sides],
        ['Front end', endName[c.front]], ['Back end', endName[c.back]]
      ];
      if (c.lean !== 'none') L.push(['Lean-to', (c.lean === 'both' ? 'both sides' : c.lean + ' side') + ', ' + c.leanW + '′ wide']);
      if (c.roll) L.push(['Roll-up doors', c.roll + ' x ' + c.rollSize + ' on the ' + (c.rollWall === 'side' ? 'sides' : 'front end')]);
      if (c.walk) L.push(['Walk-in doors', c.walk + ' x 36 x 80']);
      if (c.win) L.push(['Windows', c.win + ' x ' + c.winSize.replace('x', ' x ')]);
      L.push(['Colors', 'roof ' + c.roofColor + ', walls ' + c.wallColor + ', trim ' + c.trimColor + ', doors ' + c.doorColor]);
      L.push(['Frame', c.gauge + ' gauge, anchored to ' + c.anchor.toLowerCase()]);
      return L;
    }
    const c = S.wk, st = WK_STYLES[c.style];
    const L = [
      ['Brand', 'Weather King'],
      ['Style', st.label],
      ['Size', c.w + '′ x ' + c.l + '′' + (st.pitch ? ', ' + c.pitch + ' roof pitch' : '')],
      ['Windows', String(c.win) + ' x 2 x 3'],
      ['Siding', 'LP SmartSide, ' + (c.finish === 'paint' ? c.paint + ' paint' : c.stain + ' stain')],
      ['Trim', c.trim],
      ['Roof', c.roofType === 'metal' ? '29-gauge metal, ' + c.metal : 'Shingles, ' + c.shingle]
    ];
    return L;
  }
  function summary() {
    $('.bq-list').innerHTML = lines().map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v.replace(/</g, '&lt;') + '</dd></div>').join('');
  }
  function quoteText() {
    const f = id => (document.getElementById(id).value || '').trim();
    return 'Hi Al Curry Inc., I’d like a price on this building.\n\n' +
      lines().map(([k, v]) => k + ': ' + v).join('\n') +
      '\n\nName: ' + f('q-name') + '\nPhone: ' + f('q-phone') + '\nEmail: ' + f('q-email') + '\nWhere it’s going: ' + f('q-where') +
      (f('q-notes') ? '\nNotes: ' + f('q-notes') : '') + '\n\nDesign link: ' + location.href;
  }
  if (!EMAIL) {
    const form = $('.bq-form');
    form.hidden = true;
    const call = document.createElement('p');
    call.className = 'bq-call';
    call.innerHTML = 'Ready? <a href="tel:+18635176300">Call Julie at 863-517-6300</a> and tell her your design above, or tap Copy my design and keep it handy.';
    form.after(call);
  }
  $('.bq-form').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target;
    if (!form.reportValidity() || !EMAIL) return;
    const subject = 'Building quote: ' + lines()[1][1] + ', ' + lines()[2][1];
    const href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(quoteText());
    const done = $('.bq-done');
    done.hidden = false;
    done.innerHTML = 'Your email app should open with your design filled in. Press send there. Nothing opened? Call <a href="tel:+18635176300">863-517-6300</a> or email <a href="' + href + '">' + EMAIL + '</a>.';
    location.href = href;
  });
  const copyBtn = $('[data-copy]');
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(quoteText()); copyBtn.textContent = 'Copied'; }
    catch (e) { copyBtn.textContent = 'Couldn’t copy'; }
    setTimeout(() => { copyBtn.textContent = 'Copy my design'; }, 2200);
  });
  const picBtn = $('[data-pic]');
  picBtn.addEventListener('click', () => {
    if (!renderer) return;
    draw();
    const a = document.createElement('a');
    a.download = 'my-al-curry-building.png';
    a.href = renderer.domElement.toDataURL('image/png');
    document.body.appendChild(a); a.click(); a.remove();
  });

  /* presets from elsewhere on the page */
  window.alCurryLoad = function (key) {
    if (PRESETS[key]) { S.brand = PRESETS[key].brand; Object.assign(S.cc, PRESETS[key].cc); }
    else if (key === 'cc' || key === 'wk') S.brand = key;
    else if (key.indexOf('wk:') === 0 && WK_STYLES[key.slice(3)]) { S.brand = 'wk'; S.wk.style = key.slice(3); if (!WK_STYLES[S.wk.style].pitch) S.wk.pitch = '5/12'; clampWK(); }
    if (LOCK) S.brand = LOCK;
    renderAll();
    orbit.spin = false; syncSpin();
    document.getElementById('build').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  document.querySelectorAll('[data-load]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); window.alCurryLoad(b.dataset.load); }));

  clampWK();
  syncSpin();
  renderAll();
  resize();
  loop();
})();
