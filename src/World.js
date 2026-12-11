import * as THREE from 'three';

// -----------------------------------------------------------------------------
// Palabuhanratu Life — procedural coastal environment.
// All textures are generated locally at runtime; no Google Earth imagery is
// copied into the game. Coordinates form a fictionalized playable district.
// -----------------------------------------------------------------------------

const TAU = Math.PI * 2;
// Shared four-step toon ramp for soft illustrated lighting on all world props.
const toonRamp = (() => {
  const data = new Uint8Array([94, 148, 205, 255]);
  const texture = new THREE.DataTexture(data, 4, 1, THREE.RedFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
})();
const seeded = (seed = 1) => {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function canvasTexture(kind, size = 512, seed = 41) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
  const c = canvas.getContext('2d'); const rnd = seeded(seed);
  const palettes = {
    sand: ['#cbb58c', '#d5c29c', '#bfa77c', '#dfcda9'],
    asphalt: ['#343b3d', '#41494a', '#2b3032', '#596061'],
    grass: ['#496d40', '#5a7e48', '#6b8951', '#3f613b'],
    concrete: ['#918f83', '#aaa89b', '#7f8179', '#b8b3a4'],
    wood: ['#765035', '#906443', '#65462f', '#a27950'],
    roof: ['#704b39', '#87563e', '#9a6245', '#603e31']
  };
  const colors = palettes[kind] || palettes.concrete;
  c.fillStyle = colors[0]; c.fillRect(0, 0, size, size);
  const grainCount = kind === 'grass' ? 2600 : kind === 'sand' ? 5200 : 3400;
  for (let i = 0; i < grainCount; i++) {
    const x = rnd() * size, y = rnd() * size;
    const r = kind === 'sand' ? .4 + rnd() * 1.8 : .35 + rnd() * 1.2;
    c.globalAlpha = .08 + rnd() * .18; c.fillStyle = colors[Math.floor(rnd() * colors.length)];
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  if (kind === 'sand') {
    for (let i = 0; i < 90; i++) {
      c.strokeStyle = i % 2 ? 'rgba(255,245,220,.12)' : 'rgba(111,88,54,.08)';
      c.lineWidth = .5 + rnd() * 1.5; c.beginPath();
      const y = rnd() * size; c.moveTo(0, y);
      for (let x = 0; x <= size; x += 32) c.lineTo(x, y + Math.sin(x * .025 + i) * (1 + rnd() * 3));
      c.stroke();
    }
    // Scattered tiny shell and pebble marks.
    for (let i = 0; i < 180; i++) {
      c.fillStyle = i % 3 ? 'rgba(245,235,210,.48)' : 'rgba(91,81,66,.28)';
      c.beginPath(); c.ellipse(rnd() * size, rnd() * size, 1 + rnd() * 2.8, .6 + rnd() * 1.4, rnd() * TAU, 0, TAU); c.fill();
    }
  } else if (kind === 'asphalt') {
    for (let i = 0; i < 25; i++) {
      const x = rnd() * size, y = rnd() * size;
      c.strokeStyle = 'rgba(15,20,20,.30)'; c.lineWidth = .8 + rnd() * 1.2;
      c.beginPath(); c.moveTo(x, y);
      let px = x, py = y;
      for (let j = 0; j < 4; j++) { px += (rnd() - .5) * 36; py += 8 + rnd() * 25; c.lineTo(px, py); }
      c.stroke();
    }
    for (let i = 0; i < 45; i++) {
      c.fillStyle = 'rgba(20,24,25,.12)'; c.beginPath(); c.ellipse(rnd() * size, rnd() * size, 8 + rnd() * 24, 2 + rnd() * 7, rnd() * TAU, 0, TAU); c.fill();
    }
  } else if (kind === 'grass') {
    for (let i = 0; i < 130; i++) {
      const x = rnd() * size, y = rnd() * size;
      c.fillStyle = i % 2 ? 'rgba(29,68,34,.11)' : 'rgba(174,190,103,.12)';
      c.beginPath(); c.ellipse(x, y, 5 + rnd() * 22, 3 + rnd() * 16, rnd() * TAU, 0, TAU); c.fill();
    }
  } else if (kind === 'concrete') {
    for (let i = 0; i < 45; i++) {
      c.strokeStyle = 'rgba(44,48,44,.16)'; c.lineWidth = .7; c.beginPath();
      const x = rnd() * size, y = rnd() * size; c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 80, y + (rnd() - .5) * 60); c.stroke();
    }
  } else if (kind === 'wood' || kind === 'roof') {
    for (let i = 0; i < 110; i++) {
      c.strokeStyle = i % 3 ? 'rgba(35,22,12,.13)' : 'rgba(247,204,143,.10)'; c.lineWidth = .7 + rnd() * 2;
      const y = rnd() * size; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(size * .25, y - 8, size * .7, y + 8, size, y + (rnd() - .5) * 10); c.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4; return tex;
}

const TEX = {
  sand: canvasTexture('sand', 512, 11), asphalt: canvasTexture('asphalt', 512, 12),
  grass: canvasTexture('grass', 512, 13), concrete: canvasTexture('concrete', 512, 14),
  wood: canvasTexture('wood', 512, 15), roof: canvasTexture('roof', 512, 16)
};
const material = (color, roughness = .82, extra = {}) => {
  const { bumpMap, bumpScale, roughness: ignoredRoughness, metalness, ...toonProps } = extra;
  return new THREE.MeshToonMaterial({ color, ...toonProps, gradientMap: toonRamp });
};
const M = {
  grass: material('#ffffff', 1, { map: TEX.grass }), grassTrim: material('#557448', 1, { map: TEX.grass }),
  sand: material('#ffffff', .96, { map: TEX.sand, bumpMap: TEX.sand, bumpScale: .055 }),
  asphalt: material('#ffffff', .94, { map: TEX.asphalt, bumpMap: TEX.asphalt, bumpScale: .028 }),
  concrete: material('#ffffff', .92, { map: TEX.concrete, bumpMap: TEX.concrete, bumpScale: .035 }),
  wood: material('#ffffff', .9, { map: TEX.wood, bumpMap: TEX.wood, bumpScale: .025 }),
  roof: material('#ffffff', .88, { map: TEX.roof, bumpMap: TEX.roof, bumpScale: .035 }),
  woodDark: material('#513a29', .94), bamboo: material('#b59663', .94), roofEdge: material('#56392c', .96),
  wallCream: material('#d7cbb4', .9), wallWhite: material('#e9e3d5', .91), wallBlue: material('#b8d0d0', .88),
  wallGreen: material('#b2bf9a', .9), wallPeach: material('#d7b39a', .9), wallGrey: material('#9d9c91', .9),
  window: new THREE.MeshToonMaterial({ color: '#8bbbc2', gradientMap: toonRamp, transparent: true, opacity: .9 }),
  glassDark: material('#283a40', .22, { metalness: .12 }), white: material('#f4f0e5', .8), black: material('#20292a', .65),
  yellow: material('#e0ba4c', .72), blue: material('#1e70a0', .68), red: material('#ad5144', .72),
  leaf: material('#315b36', .92), leafBright: material('#527e42', .92), leafLight: material('#779451', .92),
  rock: material('#66645c', .98), foam: material('#edf2ec', .5),
  water: new THREE.MeshToonMaterial({ color: '#2b8392', gradientMap: toonRamp, transparent: true, opacity: .96, side: THREE.DoubleSide }),
  waterShallow: new THREE.MeshToonMaterial({ color: '#74b6ad', gradientMap: toonRamp, transparent: true, opacity: .82, side: THREE.DoubleSide }),
  cloth: material('#e9e1ce', .95), coconut: material('#60432d', .92)
};

function addMesh(parent, geometry, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], shadow = true) {
  const o = new THREE.Mesh(geometry, mat); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = shadow; o.receiveShadow = true; parent.add(o); return o;
}
const box = (p, s, m, v, r = [0, 0, 0]) => addMesh(p, new THREE.BoxGeometry(...s), m, v, r);
const sphere = (p, r, m, v, s = [1, 1, 1], seg = 16) => addMesh(p, new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * .65))), m, v, [0, 0, 0], s);
const cylinder = (p, rt, rb, h, m, v, n = 16, r = [0, 0, 0]) => addMesh(p, new THREE.CylinderGeometry(rt, rb, h, n, 1), m, v, r);

function label(parent, text, pos, width = 3.3, color = '#173c43') {
  const canvas = document.createElement('canvas'); canvas.width = 768; canvas.height = 192;
  const c = canvas.getContext('2d'); c.fillStyle = 'rgba(247,244,231,.96)'; c.roundRect(5, 5, 758, 182, 30); c.fill();
  c.strokeStyle = 'rgba(62,73,63,.32)'; c.lineWidth = 5; c.stroke();
  c.fillStyle = color; c.font = '700 64px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 384, 96, 720);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
  const sign = addMesh(parent, new THREE.PlaneGeometry(width, width * .25), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }), pos, [0, 0, 0], [1, 1, 1], false);
  sign.userData.billboard = true; sign.userData.texture = tex; return sign;
}

function addPitchedRoof(group, width, depth, baseY, ridgeY, tone = M.roof) {
  const w = width / 2, d = depth / 2;
  const geo = new THREE.BufferGeometry();
  const v = [-w, baseY, -d, 0, ridgeY, -d, 0, ridgeY, d, -w, baseY, d,
    0, ridgeY, -d, w, baseY, -d, w, baseY, d, 0, ridgeY, d];
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); geo.computeVertexNormals();
  addMesh(group, geo, new THREE.MeshToonMaterial({ color: '#ffffff', map: TEX.roof, gradientMap: toonRamp, side: THREE.DoubleSide }), [0, 0, 0]);
  // Overhanging fascia and ridge cap.
  box(group, [width + .6, .15, .18], M.roofEdge, [0, baseY - .02, d + .06]);
  box(group, [width + .6, .15, .18], M.roofEdge, [0, baseY - .02, -d - .06]);
  cylinder(group, .1, .1, depth + .28, tone, [0, ridgeY, 0], 10, [Math.PI / 2, 0, 0]);
  // Repeated terracotta tile ribs make the silhouette read as a tiled roof.
  for (let i = 0; i <= 14; i++) {
    const x = -w + i * width / 14;
    const angle = Math.atan2(ridgeY - baseY, w);
    const rib = cylinder(group, .025, .025, Math.hypot(w, ridgeY - baseY) * 1.08, M.roofEdge, [x, (baseY + ridgeY) / 2 + .025, 0], 6, [0, 0, -angle]);
    rib.castShadow = false;
  }
}

function makeWindow(group, x, y, z, w = .92, h = 1.15) {
  box(group, [w + .18, h + .18, .13], M.woodDark, [x, y, z]);
  box(group, [w, h, .1], M.window, [x, y, z + .045]);
  box(group, [.07, h + .08, .16], M.white, [x, y, z + .1]);
  box(group, [w + .08, .07, .16], M.white, [x, y, z + .1]);
  box(group, [.045, h, .15], M.woodDark, [x, y, z + .12]);
  box(group, [w, .045, .15], M.woodDark, [x, y, z + .12]);
  // Slight sill and rain hood.
  box(group, [w + .32, .09, .24], M.concrete, [x, y - h / 2 - .12, z + .12]);
  box(group, [w + .22, .07, .21], M.woodDark, [x, y + h / 2 + .13, z + .05]);
}

function buildHouse(scene, x, z, cfg = {}) {
  const width = cfg.width ?? 7.2, depth = cfg.depth ?? 6.4, height = cfg.height ?? 3.2;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.name = cfg.name || 'Rumah warga pesisir'; scene.add(g);
  const wall = cfg.wall || M.wallCream; const front = depth / 2;
  box(g, [width + .35, .25, depth + .35], M.concrete, [0, .12, 0]);
  box(g, [width, height, depth], wall, [0, height / 2 + .22, 0]);
  // Foundation band, front porch and two concrete steps.
  box(g, [width + .1, .25, depth + .1], M.wallGrey, [0, .34, 0]);
  box(g, [Math.min(width - 1, 4.2), .18, 1.5], M.concrete, [0, .24, front + .65]);
  box(g, [2.6, .12, .35], M.concrete, [0, .17, front + 1.52]);
  box(g, [2.9, .12, .34], M.concrete, [0, .08, front + 1.82]);
  // Wooden front door with inset panels and handle.
  box(g, [1.0, 2.16, .14], M.wood, [0, 1.38, front + .09]);
  box(g, [.7, .85, .045], M.woodDark, [0, 1.66, front + .18]);
  box(g, [.7, .75, .045], M.woodLight, [0, .91, front + .18]);
  sphere(g, .055, M.yellow, [.36, 1.36, front + .23], [.55, .55, .45], 12);
  makeWindow(g, -width * .29, 1.85, front + .08, 1.12, 1.25);
  makeWindow(g, width * .29, 1.85, front + .08, 1.12, 1.25);
  // Side ventilation blocks.
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    box(g, [.07, .08, .12], M.woodDark, [side * (width / 2 + .025), 2.65 + i * .105, -1.55 + i * .1]);
  }
  addPitchedRoof(g, width + .9, depth + .9, height + .25, height + 1.65, M.roof);
  // Gutters, rain downpipe and small wall-mounted AC for some houses.
  box(g, [width + .3, .08, .1], M.black, [0, height + .27, front + .48]);
  cylinder(g, .045, .045, height - .4, M.concrete, [width / 2 - .25, height / 2, front + .38], 8);
  if (cfg.ac) {
    box(g, [.9, .48, .38], M.white, [width / 2 - .75, 2.5, front + .16]);
    box(g, [.65, .045, .05], M.black, [width / 2 - .75, 2.43, front + .36]);
  }
  // Porch posts and roof shade.
  box(g, [width * .68, .12, 1.45], cfg.awning || M.roof, [0, height - .1, front + .9]);
  for (const sx of [-1, 1]) cylinder(g, .065, .08, height - .25, M.woodDark, [sx * width * .33, (height - .25) / 2 + .15, front + 1.4], 8);
  if (cfg.sign) label(g, cfg.sign, [0, height + 2.05, front + .18], Math.min(width - .6, 4.6));
  if (cfg.fence) {
    for (let i = 0; i < 10; i++) box(g, [.08, .7, .08], M.woodDark, [-width / 2 + i * width / 9, .48, front + 2.25]);
    box(g, [width, .08, .08], M.wood, [0, .72, front + 2.25]);
  }
  return g;
}

function buildHut(scene) {
  const g = new THREE.Group(); g.name = 'Rumah Awal Razka'; g.position.set(-12, 0, -10); scene.add(g);
  box(g, [6.4, .2, 5.0], M.wood, [0, .08, 0]);
  // Timber posts and dense woven bamboo wall panels.
  for (const x of [-2.85, 2.85]) for (const z of [-2.18, 2.18]) box(g, [.17, 2.62, .17], M.woodDark, [x, 1.35, z]);
  for (let i = 0; i < 36; i++) {
    const x = -2.72 + i * .155;
    box(g, [.07, 2.24, .06], i % 3 ? M.bamboo : M.wood, [x, 1.27, -2.1]);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 27; i++) {
    const z = -2.0 + i * .15;
    box(g, [.07, 2.2, .06], i % 4 ? M.bamboo : M.woodLight, [side * 2.78, 1.27, z], [0, Math.PI / 2, 0]);
  }
  // Front bilik walls leave a broad door and window opening.
  for (const side of [-1, 1]) for (let i = 0; i < 10; i++) {
    const x = side * (1.8 + i * .095);
    box(g, [.06, 2.22, .06], i % 2 ? M.bamboo : M.woodLight, [x, 1.27, 2.15]);
  }
  addPitchedRoof(g, 7.25, 5.9, 2.52, 3.85, M.roof);
  // Bamboo cross-bracing and rafters.
  for (let i = 0; i < 16; i++) {
    const x = -3.25 + i * .43;
    cylinder(g, .025, .025, 5.25, M.woodDark, [x, 2.75 + (1 - Math.abs(x) / 3.6) * .84, 0], 6, [Math.PI / 2, 0, 0]);
  }
  // Interior: woven mat, low bed, shelf, kitchen counter, stove, TV and water bucket.
  box(g, [2.15, .06, 1.55], M.cloth, [-1.25, .25, -.8]);
  box(g, [1.85, .4, 1.1], M.wood, [-1.25, .48, -.8]);
  box(g, [1.95, .08, 1.16], M.white, [-1.25, .72, -.8]);
  box(g, [1.6, .72, .55], M.wood, [1.65, .48, -.9]);
  box(g, [1.5, .08, .5], M.woodLight, [1.65, .88, -.9]);
  box(g, [.95, .65, .5], M.woodDark, [1.65, .42, 1.25]);
  cylinder(g, .24, .24, .32, M.black, [1.65, .92, 1.25], 20);
  cylinder(g, .18, .18, .06, M.woodLight, [1.65, 1.11, 1.25], 20);
  box(g, [.76, .47, .1], M.black, [-.1, 1.0, -2.0]);
  box(g, [.7, .4, .03], M.glassDark, [-.1, 1.02, -1.93]);
  cylinder(g, .24, .2, .5, M.blue, [-2.25, .42, 1.25], 16);
  // Door jamb, porch and name board.
  box(g, [.14, 2.35, .14], M.woodDark, [-.78, 1.28, 2.2]);
  box(g, [.14, 2.35, .14], M.woodDark, [.78, 1.28, 2.2]);
  box(g, [1.8, .12, .72], M.woodLight, [0, .08, 2.58]);
  label(g, 'RUMAH RAZKA', [0, 4.24, .18], 3.2);
  // Yard, small fruit garden and water drain.
  box(g, [12, .05, 9], M.grass, [0, -.04, 7.3]);
  for (let i = 0; i < 4; i++) makeFruitTree(g, -4.1 + i * 2.6, 0, 7.0 + (i % 2) * 1.8, ['mango', 'banana', 'papaya', 'coconut'][i]);
  box(g, [12, .08, .16], M.concrete, [0, .01, 3.8]);
  g.userData.interact = { type: 'home', label: 'Rumah Razka', position: new THREE.Vector3(-12, 0, -7.4) };
  return g;
}

function makePalm(parent, x, z, height = 8.5, lean = .35) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  // One tapered trunk mesh instead of dozens of cylinders.
  const trunkGeo = new THREE.CylinderGeometry(.14, .31, height, 14, 10, false);
  const trunkPos = trunkGeo.attributes.position;
  for (let i = 0; i < trunkPos.count; i++) {
    const y = trunkPos.getY(i);
    const t = (y + height / 2) / height;
    trunkPos.setX(i, trunkPos.getX(i) + lean * t * t);
  }
  trunkGeo.computeVertexNormals();
  addMesh(g, trunkGeo, M.wood, [0, height / 2, 0], [0, 0, -lean / height], [1, 1, 1]);
  // Thin growth rings, merged into one BufferGeometry.
  const ringPositions = [], ringIndices = [];
  for (let r = 0; r < 9; r++) {
    const yy = .35 + r * height / 10, rad = .28 * (1 - yy / height * .68);
    const base = ringPositions.length / 3;
    for (let j = 0; j <= 24; j++) {
      const a = j / 24 * TAU;
      ringPositions.push(lean * (yy / height) ** 2 + Math.cos(a) * (rad + .012), yy, Math.sin(a) * (rad + .012));
    }
    for (let j = 0; j < 24; j++) ringIndices.push(base + j, base + j + 1);
  }
  const ringGeo = new THREE.BufferGeometry();
  ringGeo.setAttribute('position', new THREE.Float32BufferAttribute(ringPositions, 3));
  ringGeo.setIndex(ringIndices);
  const rings = new THREE.LineSegments(ringGeo, new THREE.LineBasicMaterial({ color: '#a17a50', transparent: true, opacity: .6 }));
  g.add(rings);

  const crown = new THREE.Group(); crown.position.set(lean, height, 0); g.add(crown);
  const rnd = seeded(Math.round((x + 200) * 18 + (z + 200) * 53));
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * TAU + rnd() * .16;
    const length = 3.6 + rnd() * 1.8;
    const frond = new THREE.Group(); frond.rotation.y = a; frond.rotation.z = -.18 + rnd() * .34; crown.add(frond);
    const pts = [];
    for (let j = 0; j <= 8; j++) { const t = j / 8; pts.push(new THREE.Vector3(0, -t * t * 1.3, t * length)); }
    const stem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .032, 5, false), M.leaf);
    stem.castShadow = false; frond.add(stem);
    // All leaflets for a frond are one indexed mesh: far fewer draw calls.
    const verts = [], indices = [];
    for (let j = 1; j < 18; j++) {
      const t = j / 19, zz = t * length, down = -t * t * 1.3;
      for (const side of [-1, 1]) {
        const leafletLength = Math.sin(t * Math.PI) * (.8 + rnd() * .55);
        const start = [0, down, zz];
        const end = [side * leafletLength, down - leafletLength * .48, zz + leafletLength * .38];
        const mid = [side * leafletLength * .54, down - leafletLength * .28 - .08, zz + leafletLength * .23];
        const halfWidth = .105 * (1 - t * .55), base = verts.length / 3;
        verts.push(...start, mid[0] - halfWidth, mid[1], mid[2], ...end, ...start, ...end, mid[0] + halfWidth, mid[1], mid[2]);
        indices.push(base, base + 1, base + 2, base + 3, base + 4, base + 5);
      }
    }
    const leafGeo = new THREE.BufferGeometry();
    leafGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); leafGeo.setIndex(indices); leafGeo.computeVertexNormals();
    const leafMesh = addMesh(frond, leafGeo, i % 3 ? M.leaf : M.leafBright, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
    leafMesh.material.side = THREE.DoubleSide;
  }
  for (let i = 0; i < 3; i++) sphere(g, .17, M.coconut, [lean + Math.cos(i * TAU / 3) * .2, height - .18, Math.sin(i * TAU / 3) * .2], [1, 1.08, 1], 12);
  return g;
}

function makeFruitTree(parent, x, y, z, type = 'mango') {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const trunkH = type === 'banana' ? 3.4 : 2.3;
  cylinder(g, .13, .22, trunkH, M.wood, [0, trunkH / 2, 0], 10);
  const rnd = seeded(Math.round(x * 17 + z * 7 + type.length * 53));
  if (type === 'banana') {
    for (let i = 0; i < 8; i++) {
      const leaf = new THREE.Group(); leaf.rotation.y = i * TAU / 8; leaf.rotation.z = -.35 - rnd() * .2; g.add(leaf);
      const geom = new THREE.BufferGeometry(); const len = 2.5 + rnd();
      geom.setAttribute('position', new THREE.Float32BufferAttribute([0, trunkH, 0, -.25, trunkH + .3, len * .5, 0, trunkH - .4, len, 0, trunkH, 0, 0, trunkH - .4, len, .25, trunkH + .3, len * .5], 3)); geom.computeVertexNormals();
      addMesh(leaf, geom, M.leafBright, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
    }
  } else {
    for (let i = 0; i < 9; i++) sphere(g, .8 + rnd() * .25, i % 2 ? M.leaf : M.leafBright,
      [(rnd() - .5) * 2.1, trunkH + rnd() * 1.25, (rnd() - .5) * 2.1], [1.25, .72, 1.1], 12);
  }
  if (type === 'mango' || type === 'papaya') {
    const fruitMat = type === 'mango' ? M.yellow : M.red;
    for (let i = 0; i < 5; i++) sphere(g, .16, fruitMat, [(rnd() - .5) * 1.6, trunkH + .35 + rnd() * .9, (rnd() - .5) * 1.6], [.7, 1.15, .7], 12);
  }
  return g;
}

function makeRock(parent, x, z, scale = 1, seed = 3) {
  const g = new THREE.Group(); g.position.set(x, .03, z); g.rotation.y = seed * .713; g.scale.setScalar(scale); parent.add(g);
  const rnd = seeded(seed);
  for (let i = 0; i < 4; i++) {
    const r = .5 + rnd() * .65;
    const rock = addMesh(g, new THREE.DodecahedronGeometry(r, 1), i % 2 ? M.rock : M.concrete,
      [(rnd() - .5) * .85, r * .48, (rnd() - .5) * .85], [rnd() * .4, rnd() * TAU, rnd() * .3], [1.15, .65 + rnd() * .5, 1.0]);
    rock.castShadow = true;
  }
}

function makeUmbrella(parent, x, z, color = '#cf684d') {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cylinder(g, .045, .06, 2.25, M.woodDark, [0, 1.08, 0], 10);
  const canopy = addMesh(g, new THREE.ConeGeometry(1.55, .58, 12, 1), material(color, .84, { side: THREE.DoubleSide }), [0, 2.23, 0]);
  canopy.scale.z = .92;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    cylinder(g, .012, .012, 1.45, M.white, [Math.cos(a) * .58, 2.33, Math.sin(a) * .58], 5, [0, 0, -Math.cos(a) * .15]);
  }
  box(g, [1.85, .1, .85], M.blue, [1.9, .18, 0]);
  return g;
}

function buildBaksoCart(parent, x, z) {
  const g = new THREE.Group(); g.name = 'Gerobak Bakso Ikan'; g.position.set(x, 0, z); parent.add(g);
  box(g, [2.0, .2, 1.06], M.woodDark, [0, .64, 0]);
  for (const side of [-1, 1]) {
    cylinder(g, .35, .35, .13, M.black, [side * .76, .38, 0], 24, [0, 0, Math.PI / 2]);
    cylinder(g, .14, .14, .14, M.concrete, [side * .76, .38, 0], 20, [0, 0, Math.PI / 2]);
  }
  box(g, [1.75, .17, .98], M.wood, [0, 1.0, 0]);
  box(g, [1.48, .63, .72], M.woodDark, [0, 1.38, -.03]);
  cylinder(g, .39, .39, .3, M.black, [0, 1.62, -.04], 28);
  cylinder(g, .35, .35, .25, M.concrete, [0, 1.77, -.04], 28);
  cylinder(g, .31, .31, .05, M.white, [0, 1.92, -.04], 28);
  box(g, [1.85, .13, .98], M.red, [0, 2.06, 0]);
  // canopy supports and striped valance.
  for (const sx of [-.78, .78]) cylinder(g, .045, .045, 1.25, M.woodDark, [sx, 2.55, -.38], 8);
  box(g, [1.95, .12, 1.1], M.yellow, [0, 3.2, -.4]);
  for (let i = 0; i < 8; i++) box(g, [.24, .23, .08], i % 2 ? M.red : M.white, [-.84 + i * .24, 3.02, .13]);
  label(g, 'BAKSO IKAN', [0, 2.45, .57], 1.85, '#913c26');
  return g;
}

function buildWarung(parent, x, z, name = 'WARUNG PANTAI') {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, [6.2, .2, 4.4], M.woodDark, [0, .1, 0]);
  box(g, [5.8, .12, 4.1], M.wood, [0, 1.05, 0]);
  for (const sx of [-2.55, 2.55]) for (const sz of [-1.65, 1.65]) cylinder(g, .075, .09, 3.15, M.woodDark, [sx, 1.65, sz], 10);
  box(g, [6.4, .16, 4.8], M.roof, [0, 3.25, 0]);
  box(g, [6.3, .12, 1.15], M.red, [0, 2.45, 2.18]);
  box(g, [5.2, .95, .65], M.woodLight, [0, .65, 1.85]);
  for (const x2 of [-1.6, 0, 1.6]) {
    cylinder(g, .23, .23, .08, M.white, [x2, 1.18, 1.8], 20);
    cylinder(g, .18, .18, .12, M.black, [x2, 1.27, 1.8], 20);
  }
  box(g, [1.3, .9, .1], M.black, [-1.75, 1.4, -.45]);
  box(g, [1.2, .78, .03], M.glassDark, [-1.75, 1.42, -.38]);
  label(g, name, [0, 3.95, 2.3], 4.3);
  // Benches and seats.
  for (let i = 0; i < 4; i++) {
    const px = -2.1 + (i % 2) * 4.2, pz = -2.4 + Math.floor(i / 2) * 4.6;
    box(g, [1.45, .12, .42], M.wood, [px, .55, pz]);
    for (const s of [-1, 1]) box(g, [.08, .52, .08], M.woodDark, [px + s * .58, .3, pz]);
  }
  return g;
}

function buildMosque(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.name = 'Masjid lingkungan pesisir'; parent.add(g);
  box(g, [10, .35, 9], M.concrete, [0, .18, 0]);
  box(g, [9, 4.2, 8], M.wallWhite, [0, 2.25, 0]);
  box(g, [9.3, .25, 8.3], M.wallGreen, [0, .48, 0]);
  // Arched entrance approximation with layered arch moulding.
  box(g, [2.2, 2.8, .3], M.wallGreen, [0, 1.9, 4.12]);
  box(g, [1.4, 2.3, .16], M.woodDark, [0, 1.6, 4.31]);
  sphere(g, .72, M.wallGreen, [0, 2.93, 4.3], [1, .6, .28], 20);
  for (const sx of [-3.25, 3.25]) {
    box(g, [.12, 2.75, .14], M.white, [sx, 2.0, 4.18]);
    box(g, [1.2, .12, .14], M.white, [sx, 3.34, 4.18]);
    for (let y = 1.2; y < 3.25; y += .52) sphere(g, .12, M.yellow, [sx, y, 4.34], [.7, 1.15, .35], 12);
  }
  // Central dome and crescent.
  sphere(g, 2.15, material('#4e827d', .48, { metalness: .12 }), [0, 5.0, 0], [1, .7, 1], 28);
  cylinder(g, .12, .12, .8, M.yellow, [0, 6.75, 0], 10);
  const crescent = new THREE.TorusGeometry(.22, .05, 8, 24, Math.PI * 1.65);
  addMesh(g, crescent, M.yellow, [0, 7.2, 0], [Math.PI / 2, 0, 0]);
  // Minaret.
  cylinder(g, .52, .7, 6.2, M.wallWhite, [4.9, 3.2, -3.0], 16);
  cylinder(g, .8, .8, .22, M.wallGreen, [4.9, 5.1, -3.0], 16);
  cylinder(g, .42, .42, .25, M.yellow, [4.9, 6.4, -3.0], 16);
  const minaretTop = new THREE.ConeGeometry(.56, 1.4, 12);
  addMesh(g, minaretTop, M.wallGreen, [4.9, 7.15, -3.0]);
  cylinder(g, .06, .06, .7, M.yellow, [4.9, 8.1, -3.0], 8);
  label(g, 'MASJID', [0, 6.55, 4.35], 2.8, '#285b4c');
  return g;
}

function buildFishPort(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.name = 'Kawasan pelabuhan perikanan'; parent.add(g);
  // Concrete quay and loading apron.
  box(g, [42, .55, 18], M.concrete, [0, .1, 0]);
  box(g, [42, .4, 1.5], M.wallGrey, [0, .1, 9.2]);
  for (let i = 0; i < 7; i++) {
    box(g, [2.8, .1, 1.3], M.wood, [-17 + i * 5.6, .42, -2.8]);
  }
  // Auction shed.
  box(g, [22, 4.6, 8], M.wallGrey, [-5, 2.45, -4.2]);
  box(g, [23, .18, 8.6], M.roof, [-5, 4.85, -4.2]);
  for (const sx of [-14, 4]) {
    box(g, [.3, 4.5, .3], M.woodDark, [sx, 2.4, -.05]);
    box(g, [.3, 4.5, .3], M.woodDark, [sx, 2.4, -8.3]);
  }
  label(g, 'PELELANGAN IKAN', [-5, 5.75, .1], 6.4);
  // Stacked fish crates and ice tubs.
  for (let i = 0; i < 16; i++) {
    const px = -18 + (i % 8) * 4.7, pz = 2.3 + Math.floor(i / 8) * 3;
    box(g, [1.25, .62, .9], i % 3 ? M.blue : M.red, [px, .68, pz]);
    for (let k = 0; k < 4; k++) box(g, [.035, .56, .04], M.white, [px - .45 + k * .3, .68, pz + .48]);
  }
  // Mooring posts and fishing boats beyond the quay.
  for (let i = 0; i < 11; i++) cylinder(g, .18, .22, 1.1, M.woodDark, [-19 + i * 3.8, .52, 9.1], 10);
  return g;
}

function makeFishingBoat(parent, x, z, scale = 1, seed = 3) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); g.rotation.y = seed * .29; parent.add(g);
  // Hull built from bevelled body with raised bow and stern.
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(.72, 4.6, 4, 10), material(seed % 2 ? '#e3e0d2' : '#d5cbb3', .6));
  hull.rotation.z = Math.PI / 2; hull.position.y = .35; hull.scale.set(.72, .75, .78); hull.castShadow = true; g.add(hull);
  box(g, [4.6, .16, 1.1], M.blue, [0, .82, 0]);
  box(g, [1.5, .8, 1.0], M.white, [-.5, 1.15, 0]);
  box(g, [.85, .65, .75], M.red, [-1.1, 1.55, 0]);
  cylinder(g, .045, .05, 3.0, M.woodDark, [.6, 2.1, 0], 8);
  // Outriggers typical of small Indonesian fishing craft.
  for (const side of [-1, 1]) {
    cylinder(g, .07, .07, 4.5, M.wood, [0, .28, side * 1.35], 8, [0, 0, Math.PI / 2]);
    for (const end of [-1, 1]) cylinder(g, .045, .045, 1.4, M.wood, [end * 1.5, .24, side * .75], 8, [Math.PI / 2, 0, 0]);
  }
  return g;
}

function makeHill(parent, x, z, sx, sy, sz, seed = 5) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const rnd = seeded(seed);
  for (let i = 0; i < 4; i++) {
    const s = .72 + rnd() * .4;
    sphere(g, 1, i % 2 ? M.grass : M.grassTrim,
      [(rnd() - .5) * sx * .5, sy * (.22 + rnd() * .16), (rnd() - .5) * sz * .35],
      [sx * s, sy * (.68 + rnd() * .45), sz * s], 24);
  }
}

function roadRibbon(points, width, y = .02) {
  const verts = [], idx = [];
  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)], next = points[Math.min(points.length - 1, i + 1)];
    const dx = next[0] - prev[0], dz = next[1] - prev[1], len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len * width / 2, nz = dx / len * width / 2;
    verts.push(points[i][0] + nx, y, points[i][1] + nz, points[i][0] - nx, y, points[i][1] - nz);
    if (i < points.length - 1) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

function addRoad(parent, points, width = 8) {
  const meshRoad = addMesh(parent, roadRibbon(points, width, .035), M.asphalt, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
  // Raised curbs on each edge.
  for (let i = 0; i < points.length; i += 2) {
    const p = points[i], prev = points[Math.max(0, i - 1)], next = points[Math.min(points.length - 1, i + 1)];
    const dx = next[0] - prev[0], dz = next[1] - prev[1], l = Math.hypot(dx, dz) || 1;
    const nx = -dz / l, nz = dx / l;
    for (const s of [-1, 1]) box(parent, [1.8, .12, .22], M.concrete, [p[0] + nx * width * .52 * s, .1, p[1] + nz * width * .52 * s]);
  }
  // Road edge lines and intermittent centre markings.
  for (const side of [-1, 1]) {
    const edge = points.map(p => [p[0], p[1] + side * (width / 2 - .22)]);
    addMesh(parent, roadRibbon(edge, .1, .055), M.white, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
  }
  for (let i = 0; i < points.length - 1; i += 3) {
    const a = points[i], b = points[i + 1];
    const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
    box(parent, [Math.max(1.0, Math.hypot(b[0] - a[0], b[1] - a[1]) * .48), .018, .12], M.yellow, [x, .065, z]);
  }
  return meshRoad;
}

function buildFence(parent, x, z, length, angle = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = angle; parent.add(g);
  for (let i = 0; i <= length / .75; i++) box(g, [.09, 1.0, .09], M.woodDark, [-length / 2 + i * .75, .5, 0]);
  box(g, [length, .1, .1], M.wood, [0, .82, 0]); box(g, [length, .1, .1], M.wood, [0, .3, 0]); return g;
}

function createTerrain(parent) {
  const width = 260, depth = 210, cols = 130, rows = 105;
  const geo = new THREE.PlaneGeometry(width, depth, cols, rows); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    // Land rises gently inland, while the playable coastal plain remains walkable.
    const inland = smooth(5, 92, -z);
    const hills = Math.sin(x * .028) * Math.cos(z * .032) * 3.0 + Math.sin(x * .071 + z * .037) * 1.2;
    const gullies = Math.sin((x + z) * .09) * .24;
    const h = -0.08 + inland * (4.8 + hills) + gullies * (0.25 + inland);
    pos.setY(i, h);
  }
  geo.computeVertexNormals();
  const terrain = addMesh(parent, geo, M.grass, [0, 0, -12], [0, 0, 0], [1, 1, 1], false);
  terrain.receiveShadow = true;
  return terrain;
}


function buildVillagePlayground(parent) {
  const field = new THREE.Group();
  field.name = 'Lapangan Kampung — rumput, gawang dan bangku';
  field.position.set(-12, .11, 10);
  parent.add(field);

  // Soft rectangular grass clearing like the small village pitch in the reference.
  addMesh(field, new THREE.PlaneGeometry(34, 20, 1, 1), M.grassTrim, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  const lineMat = M.white;
  box(field, [34, .025, .105], lineMat, [0, .018, -9.65]);
  box(field, [34, .025, .105], lineMat, [0, .018, 9.65]);
  box(field, [.105, .025, 19.3], lineMat, [-16.95, .018, 0]);
  box(field, [.105, .025, 19.3], lineMat, [16.95, .018, 0]);
  box(field, [.08, .023, 19.3], lineMat, [0, .02, 0]);
  addMesh(field, new THREE.RingGeometry(2.45, 2.53, 36), lineMat, [0, .025, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  addMesh(field, new THREE.CircleGeometry(.09, 12), lineMat, [0, .03, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);

  // Two individually assembled goal frames and light painted net lines.
  const buildGoal = (x, direction) => {
    const goal = new THREE.Group();
    goal.position.set(x, 0, 0);
    field.add(goal);
    const postMat = M.white;
    for (const z of [-3.15, 3.15]) {
      cylinder(goal, .075, .09, 2.15, postMat, [0, 1.08, z], 10);
    }
    cylinder(goal, .075, .075, 6.3, postMat, [0, 2.15, 0], 10, [Math.PI / 2, 0, 0]);
    const net = new THREE.Group(); net.position.x = direction * .52; goal.add(net);
    const pts = [], idx = [];
    for (let row = 0; row <= 5; row++) {
      const y = .1 + row * .39;
      pts.push(-.02, y, -3.05, -.02, y, 3.05);
    }
    for (let col = 0; col <= 8; col++) {
      const z = -3.05 + col * .7625;
      pts.push(-.02, .1, z, -.02, 2.05, z);
    }
    const positions = new Float32Array(pts);
    const netGeo = new THREE.BufferGeometry();
    netGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const netLines = new THREE.LineSegments(netGeo, new THREE.LineBasicMaterial({ color: '#f4f0dc', transparent: true, opacity: .55 }));
    net.add(netLines);
    return goal;
  };
  buildGoal(-16.45, 1);
  buildGoal(16.45, -1);

  // Two wooden benches with legs, seat boards and a back rest.
  const makeBench = (x, z, angle = 0) => {
    const bench = new THREE.Group();
    bench.position.set(x, .02, z); bench.rotation.y = angle; field.add(bench);
    for (let i = 0; i < 3; i++) box(bench, [3.2, .12, .17], i === 1 ? M.woodLight : M.wood, [0, .58 + i * .015, -.12 + i * .14]);
    for (const sx of [-1.25, 1.25]) {
      box(bench, [.13, .62, .13], M.woodDark, [sx, .31, 0]);
      box(bench, [.13, .12, .45], M.woodDark, [sx, .39, -.12]);
    }
    box(bench, [3.2, .12, .16], M.wood, [0, .95, -.27]);
    box(bench, [3.2, .12, .16], M.woodLight, [0, .78, -.27]);
  };
  makeBench(-5.3, -11.1, .12);
  makeBench(7.2, 11.25, Math.PI - .12);

  // Bushes and little flowers share instanced geometry/materials: many visible props, few draw calls.
  const bushGeometry = new THREE.SphereGeometry(.5, 9, 7);
  const bushCount = 26;
  const bushes = new THREE.InstancedMesh(bushGeometry, M.leaf, bushCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < bushCount; i++) {
    const angle = i / bushCount * TAU;
    const radius = 11.1 + (i % 3) * .55;
    const x = Math.cos(angle) * (14.5 + (i % 4) * .28);
    const z = Math.sin(angle) * radius;
    dummy.position.set(x, .24 + (i % 3) * .05, z);
    dummy.scale.set(.85 + (i % 4) * .12, .58 + (i % 3) * .12, .75 + (i % 2) * .15);
    dummy.rotation.set(0, angle, 0);
    dummy.updateMatrix(); bushes.setMatrixAt(i, dummy.matrix);
  }
  bushes.instanceMatrix.needsUpdate = true; bushes.castShadow = true; bushes.receiveShadow = true; field.add(bushes);

  const flowerGeometry = new THREE.SphereGeometry(.085, 8, 6);
  for (const [material, offset] of [[M.yellow, 0], [M.red, 1], [M.white, 2]]) {
    const flowers = new THREE.InstancedMesh(flowerGeometry, material, 8);
    for (let i = 0; i < 8; i++) {
      const x = -13 + i * 3.7 + offset * .38;
      const z = (i % 2 ? -1 : 1) * (9.9 + offset * .3);
      dummy.position.set(x, .12, z);
      dummy.scale.set(1.2, .52, 1);
      dummy.rotation.set(0, i * .7, 0);
      dummy.updateMatrix(); flowers.setMatrixAt(i, dummy.matrix);
    }
    flowers.instanceMatrix.needsUpdate = true; field.add(flowers);
  }

  // A small ball is a recognizable, separate prop beside the center circle.
  const ball = new THREE.Group(); ball.position.set(3.7, .28, -1.7); field.add(ball);
  sphere(ball, .27, M.white, [0, 0, 0], [1, 1, 1], 12);
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5;
    sphere(ball, .075, M.black, [Math.cos(a) * .19, .08, Math.sin(a) * .19], [.9, .65, .55], 8);
  }

  // Pebbles and a worn earth footpath soften the edge of the pitch.
  for (let i = 0; i < 7; i++) {
    const x = -15 + i * 4.7;
    sphere(field, .12 + (i % 3) * .045, M.rock, [x, .08, 11.7 + (i % 2) * .4], [1.3, .55, .9], 9);
  }
  return field;
}

export function buildWorld(scene) {
  const world = new THREE.Group(); world.name = 'Palabuhanratu Coastal District — procedural world'; scene.add(world);
  const colliders = [];
  const addCollider = (x, z, w, d, name) => colliders.push({ type: 'box', x, z, halfW: w / 2, halfD: d / 2, name });
  const addCircleCollider = (x, z, radius, name) => colliders.push({ type: 'circle', x, z, radius, name });
  createTerrain(world);

  // Broad beach from the compact village down to the surf; layered sand tones.
  addMesh(world, new THREE.PlaneGeometry(250, 42, 80, 16), M.sand, [0, .02, 18], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  addMesh(world, new THREE.PlaneGeometry(250, 8, 30, 4), M.sand, [0, .08, 42], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  // Pebble bands and rock outcrops on the margins.
  for (let i = 0; i < 120; i++) {
    const rnd = seeded(900 + i * 11), x = -118 + rnd() * 236, z = 22 + rnd() * 15;
    const r = .08 + rnd() * .24;
    sphere(world, r, i % 3 ? M.rock : M.white, [x, .08 + r * .2, z], [1.2, .5, .75], 10);
  }
  for (let i = 0; i < 32; i++) makeRock(world, (i < 16 ? -1 : 1) * (91 + (i % 5) * 4.5), 12 + (i % 8) * 4.2, .8 + (i % 3) * .22, 200 + i);

  // Ocean: dense vertex grid, physically-based water and multiple wave directions.
  const oceanWidth = 280, oceanDepth = 155, cols = 120, rows = 70;
  const oceanGeo = new THREE.PlaneGeometry(oceanWidth, oceanDepth, cols, rows); oceanGeo.rotateX(-Math.PI / 2);
  const oceanPos = oceanGeo.attributes.position; const waveBase = new Float32Array(oceanPos.array);
  for (let i = 0; i < oceanPos.count; i++) oceanPos.setY(i, -.16);
  oceanGeo.computeVertexNormals();
  const ocean = addMesh(world, oceanGeo, M.water, [0, -.04, 121], [0, 0, 0], [1, 1, 1], false);
  ocean.userData.waveBase = waveBase;
  // Turquoise shallow-water shelf over the first several metres of surf.
  const shelf = addMesh(world, new THREE.PlaneGeometry(260, 18, 100, 8), M.waterShallow, [0, .015, 51], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  // Thin foam lace lines with uneven crest segments.
  const foamLines = [];
  for (let i = 0; i < 18; i++) {
    const pts = [];
    for (let j = 0; j <= 24; j++) {
      const x = -122 + j * 10.2;
      const z = 43 + i * 1.12 + Math.sin(j * .53 + i * .7) * .8;
      pts.push(new THREE.Vector3(x, .04 + Math.sin(j * .78 + i) * .035, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, .026 + (i % 3) * .012, 4, false), M.foam);
    line.material.transparent = true; line.material.opacity = .18 + (i % 4) * .035; line.userData.phase = i * .38; world.add(line); foamLines.push(line);
  }
  // Breaking-wave whitewater patches.
  for (let i = 0; i < 45; i++) {
    const rnd = seeded(1300 + i), x = -120 + rnd() * 240, z = 39 + rnd() * 12;
    const patch = addMesh(world, new THREE.CircleGeometry(.3 + rnd() * .8, 12), M.foam, [x, .055 + rnd() * .03, z], [-Math.PI / 2, 0, rnd() * TAU], [1.3, .5 + rnd() * .5, 1], false);
    patch.userData.phase = rnd() * TAU; patch.userData.originX = x; patch.userData.originZ = z;
  }

  // Main paved road and branching local streets.
  addMesh(world, new THREE.PlaneGeometry(250, 10), M.concrete, [0, .01, -3.1], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  addRoad(world, [[-126, -8], [-90, -8], [-55, -7.5], [-20, -7], [20, -7], [55, -6.4], [92, -6], [126, -6]], 8.6);
  addRoad(world, [[-62, -6], [-62, -22], [-61, -38], [-55, -54]], 6.2);
  addRoad(world, [[-8, -6], [-8, -23], [-7, -42], [-4, -61]], 6.0);
  addRoad(world, [[48, -6.5], [50, -22], [54, -37], [62, -50]], 6.4);
  addRoad(world, [[70, -6.2], [78, -1], [85, 8], [92, 15]], 6.2);
  // Sidewalks, drainage channels and road-edge bollards.
  for (const side of [-1, 1]) {
    box(world, [250, .16, .72], M.concrete, [0, .02, -3.1 + side * 5.2]);
    box(world, [250, .12, .18], M.black, [0, -.01, -3.1 + side * 5.63]);
  }
  for (let x = -118; x <= 118; x += 7.2) {
    if (x % 3 !== 0) box(world, [2.7, .025, .10], M.yellow, [x, .075, -7.05]);
    if (x % 2 === 0) {
      box(world, [.12, .38, .12], M.wallGrey, [x, .25, 2.25]);
      addCircleCollider(x, 2.25, .11, 'Patok tepi jalan');
    }
  }
  // Curved hillside access and small alley pavements.
  for (const x of [-90, -35, 21, 96]) {
    for (let j = 0; j < 5; j++) {
      const z = -17 - j * 7;
      box(world, [1.25, .07, 2.0], M.concrete, [x + Math.sin(j) * .8, .05, z]);
    }
  }

  // Settlement: many varied homes, shop houses and vegetation along the road grid.
  const hut = buildHut(world);
  // Rumah awal: colliders follow the actual wall panels and leave the front doorway open.
  addCollider(-12, -12.28, 6.25, .20, 'Dinding belakang rumah Razka');
  addCollider(-15.02, -10, .20, 4.55, 'Dinding kiri rumah Razka');
  addCollider(-8.98, -10, .20, 4.55, 'Dinding kanan rumah Razka');
  addCollider(-14.23, -7.84, 1.55, .18, 'Dinding depan kiri rumah Razka');
  addCollider(-9.77, -7.84, 1.55, .18, 'Dinding depan kanan rumah Razka');
  addCollider(-13.25, -10.8, 2.25, 1.65, 'Tempat tidur rumah Razka');
  addCollider(-10.35, -10.9, 1.7, .68, 'Rak rumah Razka');
  addCollider(-10.35, -8.75, 1.05, .82, 'Dapur rumah Razka');
  buildVillagePlayground(world);
  // Field furniture and goal posts are solid, but the playing area remains open.
  addCollider(-17.3, -1.1, 3.55, .78, 'Bangku lapangan barat');
  addCollider(-4.8, 21.25, 3.55, .78, 'Bangku lapangan timur');
  addCircleCollider(-28.45, 6.85, .16, 'Tiang gawang barat');
  addCircleCollider(-28.45, 13.15, .16, 'Tiang gawang barat');
  addCircleCollider(4.45, 6.85, .16, 'Tiang gawang timur');
  addCircleCollider(4.45, 13.15, .16, 'Tiang gawang timur');
  addCollider(-27.93, 10, .16, 6.1, 'Jaring gawang barat');
  addCollider(3.93, 10, .16, 6.1, 'Jaring gawang timur');
  addCircleCollider(-8.3, 8.3, .25, 'Bola lapangan');
  const houses = [
    [-43, -23, { wall: M.wallBlue, ac: true, sign: 'RUMAH WARGA', width: 7.2 }],
    [-28, -28, { wall: M.wallPeach, fence: true, width: 6.8 }],
    [-12, -33, { wall: M.wallCream, ac: true, width: 8.2 }],
    [6, -28, { wall: M.wallGreen, width: 7.4 }],
    [24, -31, { wall: M.wallWhite, ac: true, width: 8.0 }],
    [43, -27, { wall: M.wallPeach, width: 7.2 }],
    [63, -33, { wall: M.wallBlue, ac: true, width: 7.7 }],
    [84, -27, { wall: M.wallCream, width: 8.1 }],
    [-85, -37, { wall: M.wallGreen, width: 7.6 }],
    [-67, -46, { wall: M.wallWhite, fence: true, width: 7.8 }],
    [-43, -53, { wall: M.wallPeach, ac: true, width: 8.0 }],
    [-19, -55, { wall: M.wallBlue, width: 7.2 }],
    [10, -53, { wall: M.wallCream, ac: true, width: 8.0 }],
    [35, -54, { wall: M.wallGreen, fence: true, width: 7.4 }],
    [61, -57, { wall: M.wallWhite, width: 8.0 }],
    [89, -49, { wall: M.wallBlue, ac: true, width: 8.2 }]
  ];
  houses.forEach(([x, z, cfg], i) => { buildHouse(world, x, z, { ...cfg, name: `Rumah ${i + 1}` }); addCollider(x, z, (cfg.width || 7.2) + .4, 7.2, `Rumah ${i + 1}`); });

  // Ground-floor shopfronts and local market strip.
  buildHouse(world, -29, -10, { width: 8, depth: 7, height: 3.5, wall: M.wallBlue, sign: 'WARUNG BU SARI', awning: M.blue, ac: true });
  buildHouse(world, -4, -10, { width: 8.5, depth: 7, height: 3.5, wall: M.wallPeach, sign: 'TOKO KELONTONG', awning: M.red });
  buildHouse(world, 22, -10, { width: 8, depth: 7, height: 3.5, wall: M.wallWhite, sign: 'KEDAI KOPI PESISIR', awning: M.wood });
  buildHouse(world, 47, -10, { width: 8.5, depth: 7, height: 3.6, wall: M.wallGreen, sign: 'BENGKEL MOTOR', awning: M.red });
  for (const [x, z] of [[-29, -10], [-4, -10], [22, -10], [47, -10]]) addCollider(x, z, 9, 8, 'Pertokoan');
  const market = new THREE.Group(); market.position.set(-89, 0, -13); world.add(market);
  addCollider(-89, -13, 19.2, 11.2, 'Bangunan pasar pesisir');
  box(market, [18, .22, 10], M.concrete, [0, .1, 0]);
  for (const sx of [-8, 8]) for (const sz of [-4, 4]) cylinder(market, .09, .11, 4.7, M.woodDark, [sx, 2.45, sz], 10);
  box(market, [18.8, .2, 10.8], M.roof, [0, 4.85, 0]);
  box(market, [18.2, .18, 1.0], M.red, [0, 3.75, 4.5]);
  label(market, 'PASAR PESISIR', [0, 5.6, 5.15], 5.8);
  for (let i = 0; i < 7; i++) {
    const px = -7.2 + i * 2.4;
    box(market, [1.8, .8, 1.0], i % 2 ? M.blue : M.wood, [px, .62, -1.8]);
    box(market, [1.95, .12, 1.1], M.red, [px, 1.08, -1.8]);
    for (let j = 0; j < 6; j++) sphere(market, .12, j % 2 ? M.yellow : M.red, [px - .6 + j * .24, 1.27, -1.8], [1.2, .65, 1.1], 10);
  }

  // Mosque and small community hall.
  buildMosque(world, -88, -47);
  addCollider(-88, -47, 10.4, 9.4, 'Masjid lingkungan');
  buildHouse(world, 103, -41, { width: 10, depth: 8, height: 3.7, wall: M.wallWhite, sign: 'BALAI WARGA', awning: M.blue });
  addCollider(103, -41, 10.4, 8.4, 'Balai warga');

  // Shoreline stalls, seating, umbrellas, lifeguard hut and beach access.
  const beachHut = new THREE.Group(); beachHut.position.set(-44, 0, 14); world.add(beachHut);
  addCollider(-44, 14, 4.1, 3.5, 'Pos penjaga pantai');
  box(beachHut, [3.8, .18, 3.0], M.woodDark, [0, .1, 0]);
  box(beachHut, [3.6, 2.15, 2.8], M.wallWhite, [0, 1.2, 0]);
  box(beachHut, [4.2, .18, 3.4], M.red, [0, 2.38, 0]);
  box(beachHut, [1.35, 1.4, .12], M.glassDark, [0, 1.25, 1.45]);
  label(beachHut, 'POS PANTAI', [0, 3.15, 1.6], 2.7);
  const cart = buildBaksoCart(world, 4.8, 12.0);
  addCollider(4.8, 12.0, 2.45, 1.75, 'Gerobak bakso ikan');
  const warung = buildWarung(world, 16, 13, 'WARUNG PANTAI CITEPUS');
  addCollider(16, 13, 6.65, 4.95, 'Warung pantai');
  for (const [x, z, color] of [[-20, 16, '#e5b34e'], [-12, 22, '#367da0'], [28, 17, '#c85f4c'], [37, 27, '#d8bf73'], [-31, 27, '#6a9f75'], [8, 30, '#e5b34e']]) {
    makeUmbrella(world, x, z, color);
    addCircleCollider(x, z, .19, 'Tiang payung pantai');
    addCollider(x + 1.9, z, 2.0, 1.0, 'Bangku pantai');
  }
  // Beach chairs and towels.
  for (let i = 0; i < 14; i++) {
    const x = -36 + i * 5.3, z = 20 + (i % 3) * 3.1;
    box(world, [1.25, .1, 2.1], i % 2 ? M.blue : M.red, [x, .18, z], [-.12, 0, 0]);
    box(world, [1.28, .12, .5], M.white, [x, .65, z - .65], [-.65, 0, 0]);
    cylinder(world, .035, .035, .65, M.woodDark, [x - .52, .35, z - .72], 6);
    cylinder(world, .035, .035, .65, M.woodDark, [x + .52, .35, z - .72], 6);
    addCollider(x, z, 1.5, 2.25, 'Kursi santai pantai');
  }
  // Palm grove follows the beachfront and inner village gardens.
  for (let i = 0; i < 23; i++) {
    const x = -112 + i * 10.0, z = i % 2 ? 8.0 : 33.0;
    makePalm(world, x, z, 7.2 + (i % 5) * .55, (i % 3 - 1) * .62);
    addCircleCollider(x, z, .34, 'Batang pohon kelapa');
  }
  for (let i = 0; i < 18; i++) {
    const x = -100 + i * 11.3, z = -68 + (i % 4) * 5;
    makePalm(world, x, z, 7.5 + (i % 3) * .7, (i % 2 ? .38 : -.3));
    addCircleCollider(x, z, .34, 'Batang pohon kelapa');
  }
  // Shrubs and tropical garden clusters.
  for (let i = 0; i < 70; i++) {
    const rnd = seeded(5000 + i), x = -116 + rnd() * 232, z = -57 + rnd() * 49;
    const s = .35 + rnd() * .8;
    sphere(world, .7, i % 3 ? M.leaf : M.leafBright, [x, .35 + s * .2, z], [s * 1.3, s * .75, s], 12);
  }
  for (let i = 0; i < 16; i++) {
    const x = -102 + i * 13, z = -42 - (i % 3) * 8;
    makeFruitTree(world, x, 0, z, ['mango', 'banana', 'papaya'][i % 3]);
    addCircleCollider(x, z, .42, 'Batang pohon buah');
  }

  // Port / fish landing area to the east of the playable bay.
  const port = buildFishPort(world, 91, 9);
  addCollider(91, 5, 44, 20, 'Pelabuhan');
  for (let i = 0; i < 6; i++) makeFishingBoat(world, 65 + i * 12, 58 + (i % 2) * 8, .75 + (i % 3) * .08, i + 7);
  // Additional boats beyond the main swimming area.
  for (let i = 0; i < 5; i++) makeFishingBoat(world, -98 + i * 46, 74 + (i % 2) * 12, .62 + (i % 3) * .06, 23 + i);

  // Natural headlands and distant hills behind the town.
  for (let i = 0; i < 15; i++) makeHill(world, -142 + i * 20, -93 - (i % 4) * 6, 18 + (i % 3) * 7, 10 + (i % 5) * 2.6, 16 + (i % 2) * 5, 70 + i);
  for (let i = 0; i < 22; i++) makeRock(world, -132 + i * 12.3, 35 + (i % 4) * 7, .65 + (i % 4) * .3, 700 + i);

  // Utility poles and overhead wires visually connect the linear settlement.
  for (let x = -112; x <= 112; x += 18) {
    cylinder(world, .12, .17, 7.0, M.woodDark, [x, 3.5, -15], 10);
    addCircleCollider(x, -15, .22, 'Tiang listrik');
    box(world, [2.2, .12, .13], M.wood, [x, 6.7, -15]);
    sphere(world, .08, M.black, [x, 6.55, -15], [1, .6, 1], 8);
  }
  for (let x = -103; x < 103; x += 18) {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 6.7, -15), new THREE.Vector3(x + 9, 6.0, -15.2), new THREE.Vector3(x + 18, 6.7, -15)]);
    addMesh(world, new THREE.TubeGeometry(curve, 12, .022, 5, false), M.black, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
  }
  // Street lights and reflective road studs.
  for (let x = -112; x <= 112; x += 24) {
    cylinder(world, .09, .13, 5.8, M.black, [x, 2.9, -8.1], 10);
    addCircleCollider(x, -8.1, .18, 'Tiang lampu jalan');
    cylinder(world, .045, .045, 1.7, M.black, [x + .7, 5.6, -8.1], 8, [0, 0, Math.PI / 2]);
    sphere(world, .17, M.yellow, [x + 1.4, 5.55, -8.1], [1.5, .6, .9], 12);
  }

  const interactionPoints = [
    { type: 'home', label: 'Rumah Razka', position: new THREE.Vector3(-12, 0, -7.4), radius: 2.8 },
    { type: 'cart', label: 'Gerobak bakso ikan', position: new THREE.Vector3(4.8, 0, 12.0), radius: 2.7 },
    { type: 'warung', label: 'Warung Pantai', position: new THREE.Vector3(16, 0, 13), radius: 3.0 },
    { type: 'market', label: 'Pasar Pesisir', position: new THREE.Vector3(-89, 0, -4), radius: 4.0 }
  ];

  const cameraBlockers = colliders.map(c => {
    const halfW = c.type === 'circle' ? c.radius : c.halfW;
    const halfD = c.type === 'circle' ? c.radius : c.halfD;
    return { min: new THREE.Vector3(c.x - halfW, 0, c.z - halfD), max: new THREE.Vector3(c.x + halfW, 8, c.z + halfD) };
  });
  function updateWaves(time) {
    const attr = ocean.geometry.attributes.position, base = ocean.userData.waveBase;
    for (let i = 0; i < attr.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2];
      const waveA = Math.sin(x * .052 + z * .018 + time * .78) * .32;
      const waveB = Math.sin(z * .14 - time * 1.12 + x * .027) * .18;
      const waveC = Math.sin(x * .23 + z * .08 + time * 1.9) * .055;
      attr.setY(i, -.15 + waveA + waveB + waveC);
    }
    attr.needsUpdate = true; ocean.geometry.computeVertexNormals();
    for (const line of foamLines) {
      line.position.z = Math.sin(time * .16 + line.userData.phase) * .48;
      line.material.opacity = .13 + (Math.sin(time * .8 + line.userData.phase) + 1) * .09;
    }
    for (const child of world.children) {
      if (child.geometry?.type === 'CircleGeometry' && child.userData.originX !== undefined) {
        const t = time * .65 + child.userData.phase;
        child.position.x = child.userData.originX + Math.sin(t) * .38;
        child.position.z = child.userData.originZ + Math.cos(t * .8) * .22;
        child.material.opacity = .24 + (Math.sin(t) + 1) * .13;
      }
    }
  }

  return {
    group: world, hut, cart, warung, port, interactionPoints, colliders, cameraBlockers, updateWaves,
    getLocationName(x, z) {
      if (x > 65 && z > -8 && z < 30) return 'Pelabuhan Perikanan';
      if (z > 35) return 'Laut Selatan';
      if (z > 7) return 'Pantai Palabuhanratu';
      if (z > -9) return 'Jalan Raya Pesisir';
      if (z > -24) return 'Kawasan Warung dan Pertokoan';
      if (z < -42) return 'Permukiman Perbukitan';
      if (x < -70 && z < -8) return 'Pasar Pesisir';
      if (x < -10 && z < -7) return 'Permukiman Pesisir';
      return 'Kota Palabuhanratu';
    },
    isWalkable(x, z, radius = .42, actors = []) {
      if (x < -122 + radius || x > 122 - radius || z < -82 + radius || z > 37 - radius) return false;
      // Prevent land-based characters from entering deep sea.
      if (z > 35 - radius) return false;

      for (const c of colliders) {
        if (c.type === 'circle') {
          const dx = x - c.x, dz = z - c.z;
          const reach = radius + c.radius;
          if (dx * dx + dz * dz < reach * reach) return false;
          continue;
        }
        // Circle-vs-rectangle keeps corners walkable only when the player really fits.
        const closestX = THREE.MathUtils.clamp(x, c.x - c.halfW, c.x + c.halfW);
        const closestZ = THREE.MathUtils.clamp(z, c.z - c.halfD, c.z + c.halfD);
        const dx = x - closestX, dz = z - closestZ;
        if (dx * dx + dz * dz < radius * radius) return false;
      }

      // Moving residents are real obstacles too; Razka cannot walk through them.
      for (const actor of actors) {
        const position = actor.position || actor;
        if (!position) continue;
        const dx = x - position.x, dz = z - position.z;
        const reach = radius + (actor.radius ?? .38);
        if (dx * dx + dz * dz < reach * reach) return false;
      }
      return true;
    },
    resolveCamera(origin, desired) {
      const dir = desired.clone().sub(origin); const distance = dir.length();
      if (distance < .1) return desired;
      dir.normalize(); let allowed = distance;
      for (const b of cameraBlockers) {
        const min = b.min, max = b.max;
        // Ray/AABB slab intersection in local coordinates.
        let tmin = 0, tmax = allowed;
        for (const axis of ['x', 'y', 'z']) {
          const o = origin[axis], d = dir[axis];
          if (Math.abs(d) < 1e-6) { if (o < min[axis] || o > max[axis]) { tmin = Infinity; break; } }
          else {
            let t1 = (min[axis] - o) / d, t2 = (max[axis] - o) / d;
            if (t1 > t2) [t1, t2] = [t2, t1];
            tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
            if (tmin > tmax) break;
          }
        }
        if (tmin >= 0 && tmin < allowed && tmin <= tmax) allowed = Math.max(1.0, tmin - .28);
      }
      return origin.clone().addScaledVector(dir, allowed);
    }
  };
}
