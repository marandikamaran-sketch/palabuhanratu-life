import * as THREE from 'three';

const mat = (color, roughness = 0.88, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const PALM_LEAF_GEOMETRY = new THREE.ConeGeometry(.17, 2.65, 6, 2);

const M = {
  grass: mat('#6b8d55'), grassLight: mat('#83a766'), sand: mat('#d9c18d'), sand2: mat('#cbb17a'),
  water: mat('#147f9f', 0.28, { metalness: 0.08 }), foam: mat('#e6f4ed', 0.45),
  asphalt: mat('#424a4b'), roadLine: mat('#f4df9b'), sidewalk: mat('#b7b7a9'),
  wood: mat('#805438'), woodLight: mat('#b18a5e'), bamboo: mat('#b79b62'), roof: mat('#754b35'), roofLight: mat('#9a6041'),
  wall: mat('#e1d3b7'), wallBlue: mat('#c1d9d8'), white: mat('#f4f1e7'), dark: mat('#303b39'),
  leaf: mat('#397447'), leafLight: mat('#5d934f'), concrete: mat('#aaa99e'), blue: mat('#1676b7'),
  red: mat('#bf5b46'), yellow: mat('#e4c04b'), black: mat('#232a2a'), glass: mat('#8fc7d1', 0.18, { metalness: 0.12 }),
  cloth: mat('#f4e8ca'), coconut: mat('#755339')
};

function mesh(parent, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
  const o = new THREE.Mesh(geometry, material);
  o.position.set(...position); o.rotation.set(...rotation); o.scale.set(...scale);
  o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
}
function box(parent, size, material, pos, rot = [0, 0, 0]) {
  return mesh(parent, new THREE.BoxGeometry(...size), material, pos, rot);
}
function cylinder(parent, rTop, rBottom, h, material, pos, segments = 12, rot = [0, 0, 0]) {
  return mesh(parent, new THREE.CylinderGeometry(rTop, rBottom, h, segments), material, pos, rot);
}
function addLabel(parent, text, position, color = '#24404a') {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext('2d'); ctx.fillStyle = 'rgba(248,247,237,.93)'; ctx.roundRect(8, 8, 496, 112, 24); ctx.fill();
  ctx.fillStyle = color; ctx.font = 'bold 42px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
  const sign = mesh(parent, new THREE.PlaneGeometry(2.8, .7), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }), position);
  sign.userData.isBillboard = true; return sign;
}

function buildHut(scene) {
  const g = new THREE.Group(); g.name = 'Rumah Awal Razka'; g.position.set(-12, 0, -10); scene.add(g);
  box(g, [5.3, .16, 4.2], M.wood, [0, .08, 0]);
  // Main timber frame and woven-bamboo walls; the front is left open around the doorway.
  for (const x of [-2.45, 2.45]) for (const z of [-1.9, 1.9]) box(g, [.16, 2.45, .16], M.wood, [x, 1.28, z]);
  box(g, [4.9, .13, .14], M.woodLight, [0, 2.36, -1.9]);
  box(g, [.14, .13, 3.85], M.woodLight, [-2.45, 2.36, 0]);
  box(g, [.14, .13, 3.85], M.woodLight, [2.45, 2.36, 0]);
  // Back and side woven walls built from narrow bamboo slats.
  for (let i = 0; i < 30; i++) {
    const x = -2.32 + i * .16;
    box(g, [.055, 2.12, .05], i % 2 ? M.bamboo : M.woodLight, [x, 1.24, -1.82]);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 22; i++) {
    const z = -1.72 + i * .16;
    box(g, [.055, 2.1, .05], i % 2 ? M.bamboo : M.woodLight, [side * 2.37, 1.22, z], [0, Math.PI / 2, 0]);
  }
  // Front wall segments leave an entry gap.
  for (const side of [-1, 1]) for (let i = 0; i < 8; i++) {
    const x = side * (1.7 + i * .085);
    box(g, [.055, 2.08, .05], i % 2 ? M.woodLight : M.bamboo, [x, 1.22, 1.86]);
  }
  // Gable roof made from two sloping panels.
  const roofGeo = new THREE.BufferGeometry();
  roofGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    -3.05, 2.55, -2.35, 0, 3.72, -2.35, 0, 3.72, 2.35, -3.05, 2.55, 2.35,
    0, 3.72, -2.35, 3.05, 2.55, -2.35, 3.05, 2.55, 2.35, 0, 3.72, 2.35
  ], 3));
  roofGeo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); roofGeo.computeVertexNormals();
  mesh(g, roofGeo, new THREE.MeshStandardMaterial({ color: '#815039', side: THREE.DoubleSide, roughness: 1 }), [0, 0, 0]);
  for (let i = 0; i < 14; i++) {
    const x = -2.8 + i * .43;
    cylinder(g, .018, .018, 4.45, M.roofLight, [x, 2.62 + (1 - Math.abs(x) / 3) * .9, 0], 6, [Math.PI / 2, 0, 0]);
  }
  // Visible modest interior furniture.
  box(g, [1.65, .13, .95], M.wood, [-1.2, .55, -.65]);
  box(g, [1.7, .12, 1.0], M.cloth, [-1.2, .68, -.65]);
  box(g, [.85, .6, .55], M.woodLight, [1.45, .43, -.7]);
  box(g, [.85, .06, .55], M.dark, [1.45, .76, -.7]);
  box(g, [.95, .82, .7], M.wood, [1.55, .48, 1.15]);
  cylinder(g, .18, .18, .32, M.black, [1.55, .96, 1.15], 16);
  // Door frame and small porch.
  box(g, [.13, 2.2, .13], M.wood, [-.72, 1.2, 1.92]);
  box(g, [.13, 2.2, .13], M.wood, [.72, 1.2, 1.92]);
  box(g, [1.55, .13, .75], M.woodLight, [0, .08, 2.45]);
  addLabel(g, 'RUMAH RAZKA', [0, 4.18, .4]);
  g.userData.interact = { type: 'home', label: 'Rumah Razka', position: new THREE.Vector3(-12, 0, -7.2) };
  return g;
}

function buildShop(scene, x, z, title, palette = 'blue') {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const wallMat = palette === 'blue' ? M.wallBlue : M.wall;
  box(g, [5, 2.9, 3.8], wallMat, [0, 1.45, 0]);
  box(g, [5.25, .18, 4.0], M.white, [0, 2.92, 0]);
  box(g, [5.45, .18, 4.2], M.roof, [0, 3.18, 0]);
  // shop awning
  box(g, [5.45, .12, .95], palette === 'blue' ? M.blue : M.red, [0, 2.35, 2.18], [-.06, 0, 0]);
  box(g, [1.05, 1.55, .12], M.glass, [-1.35, 1.35, 1.96]);
  box(g, [1.05, 1.55, .12], M.glass, [1.35, 1.35, 1.96]);
  box(g, [.9, 2.0, .16], M.wood, [0, 1.0, 1.98]);
  box(g, [.95, .1, .12], M.yellow, [0, 2.2, 2.08]);
  addLabel(g, title, [0, 3.85, 2.2]);
  return g;
}

function buildBaksoCart(scene, x, z) {
  const g = new THREE.Group(); g.name = 'Gerobak Bakso Ikan'; g.position.set(x, 0, z); scene.add(g);
  // Wheels and chassis
  box(g, [1.85, .22, .95], M.wood, [0, .66, 0]);
  for (const side of [-1, 1]) {
    cylinder(g, .31, .31, .12, M.black, [side * .72, .36, 0], 20, [0, 0, Math.PI / 2]);
    cylinder(g, .14, .14, .125, M.concrete, [side * .72, .36, 0], 16, [0, 0, Math.PI / 2]);
  }
  box(g, [1.55, .16, .9], M.woodLight, [0, 1.0, 0]);
  cylinder(g, .36, .36, .28, M.black, [0, 1.26, -.03], 24);
  cylinder(g, .32, .32, .24, M.concrete, [0, 1.42, -.03], 24);
  cylinder(g, .28, .28, .03, M.white, [0, 1.56, -.03], 24);
  box(g, [1.7, .12, .92], M.red, [0, 1.78, 0]);
  for (const x2 of [-.72, .72]) cylinder(g, .045, .045, 1.15, M.wood, [x2, 1.12, .0], 8);
  box(g, [.14, .9, .14], M.wood, [0, 2.15, -.38]);
  box(g, [1.8, .11, 1.0], M.yellow, [0, 2.62, -.38]);
  addLabel(g, 'BAKSO IKAN', [0, 2.95, .35], '#913c26');
  return g;
}

function makePalm(scene, x, z, height = 4.4, lean = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  cylinder(g, .16, .27, height, M.wood, [lean * .5, height / 2, 0], 9, [0, 0, lean * .14]);
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.205 - i * .006, .021, 5, 12), M.woodLight);
    ring.position.y = .35 + i * (height / 6); ring.rotation.x = Math.PI / 2; g.add(ring);
  }
  const crown = new THREE.Group(); crown.position.set(lean * .5, height, 0); g.add(crown);
  for (let i = 0; i < 9; i++) {
    const leafGroup = new THREE.Group(); leafGroup.rotation.y = (i / 9) * Math.PI * 2; crown.add(leafGroup);
    const leaf = mesh(leafGroup, PALM_LEAF_GEOMETRY, i % 3 ? M.leaf : M.leafLight,
      [0, -.06, 1.22], [Math.PI / 2 + .25, 0, 0]);
    leaf.scale.set(1, 1, 1);
  }
  for (let i = 0; i < 3; i++) sphere(g, .16, M.coconut, [Math.cos(i * Math.PI * 2 / 3) * .15, height - .12, Math.sin(i * Math.PI * 2 / 3) * .15], [1, 1.05, 1]);
  return g;
}
function sphere(parent, radius, material, position, scale = [1, 1, 1]) {
  const o = mesh(parent, new THREE.SphereGeometry(radius, 12, 10), material, position); o.scale.set(...scale); return o;
}

function makeBeachUmbrella(scene, x, z, color = '#e4a64c') {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  cylinder(g, .045, .045, 2.15, M.wood, [0, 1.05, 0], 8);
  const canopy = mesh(g, new THREE.ConeGeometry(1.35, .55, 8), mat(color, .82, { side: THREE.DoubleSide }), [0, 2.18, 0]);
  canopy.scale.z = .92;
  box(g, [1.6, .12, .65], M.blue, [1.55, .2, 0]);
  return g;
}

export function buildWorld(scene) {
  const world = new THREE.Group(); world.name = 'Palabuhanratu World'; scene.add(world);
  // Green hinterland floor.
  mesh(world, new THREE.PlaneGeometry(100, 86), M.grass, [0, -.16, -6], [-Math.PI / 2, 0, 0]);
  // Broad beach, beach access path and local road.
  mesh(world, new THREE.PlaneGeometry(90, 25), M.sand, [0, -.055, 10.5], [-Math.PI / 2, 0, 0]);
  mesh(world, new THREE.PlaneGeometry(90, 5), M.sidewalk, [0, -.045, 2.1], [-Math.PI / 2, 0, 0]);
  mesh(world, new THREE.PlaneGeometry(90, 5.8), M.asphalt, [0, -.035, -2.55], [-Math.PI / 2, 0, 0]);
  // Road markings and drainage edge.
  for (let x = -43; x < 43; x += 5.4) box(world, [2.7, .018, .09], M.roadLine, [x, .002, -2.55]);
  box(world, [90, .05, .12], M.concrete, [0, .015, .35]);
  // Ocean plane with a low-cost animated grid.
  const cols = 56, rows = 42, width = 90, depth = 55;
  const positions = [], indices = [];
  for (let z = 0; z <= rows; z++) for (let x = 0; x <= cols; x++) {
    positions.push(-width / 2 + (x / cols) * width, 0, 23 + (z / rows) * depth);
  }
  for (let z = 0; z < rows; z++) for (let x = 0; x < cols; x++) {
    const a = z * (cols + 1) + x, b = a + 1, c = a + cols + 1, d = c + 1;
    indices.push(a, c, b, b, c, d);
  }
  const oceanGeo = new THREE.BufferGeometry(); oceanGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); oceanGeo.setIndex(indices); oceanGeo.computeVertexNormals();
  const ocean = mesh(world, oceanGeo, new THREE.MeshStandardMaterial({ color: '#167f9d', roughness: .3, metalness: .08, side: THREE.DoubleSide }), [0, -.12, 0]);
  ocean.userData.waveBase = new Float32Array(positions);
  // Surf foam and waterline rocks.
  for (let i = 0; i < 18; i++) {
    const x = -42 + i * 4.8;
    const wave = mesh(world, new THREE.TorusGeometry(1.2 + (i % 3) * .4, .035, 5, 28, Math.PI), M.foam, [x, -.035, 23.2 + (i % 4) * .5], [Math.PI / 2, 0, 0]);
    wave.rotation.z = (i % 2 ? 1 : -1) * .12;
  }
  // Walkways and a narrow wooden beach lookout.
  mesh(world, new THREE.PlaneGeometry(3.1, 14), M.woodLight, [-18, .015, 11], [-Math.PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) box(world, [3.2, .08, .12], M.wood, [-18, .08, 5 + i * 2.2]);
  // Distant green hills (soft silhouettes).
  for (let i = 0; i < 13; i++) {
    const x = -48 + i * 8;
    const h = 7 + (i % 5) * 2.1;
    mesh(world, new THREE.SphereGeometry(1, 16, 12), i % 2 ? M.grass : M.grassLight, [x, h * .45 - .3, -33 - (i % 3) * 3], [0, 0, 0], [5.8, h, 3.8]);
  }
  // Hut and neighborhood.
  const hut = buildHut(world);
  buildShop(world, -3.5, -7.1, 'WARUNG BU SARI', 'blue');
  buildShop(world, 5.2, -7.2, 'TOKO KELONTONG', 'red');
  // Roadside houses along each side of the lane.
  const homeColors = [M.wall, M.wallBlue, M.white];
  for (let i = 0; i < 8; i++) {
    const x = -31 + i * 8.8;
    if (Math.abs(x + 12) < 5) continue;
    const g = new THREE.Group(); g.position.set(x, 0, -13 + (i % 2) * 1.4); world.add(g);
    box(g, [4.8, 2.5, 3.8], homeColors[i % homeColors.length], [0, 1.25, 0]);
    box(g, [5.1, .16, 4.1], M.roof, [0, 2.58, 0]);
    box(g, [1.0, 1.3, .09], M.glass, [-1.25, 1.35, 1.96]);
    box(g, [1.0, 1.3, .09], M.glass, [1.25, 1.35, 1.96]);
    box(g, [.9, 2.05, .12], M.wood, [0, 1.0, 1.98]);
  }
  // Bakso cart and roadside seating.
  const cart = buildBaksoCart(world, 4.8, 8.9);
  const warung = new THREE.Group(); warung.position.set(11.2, 0, 7.2); world.add(warung);
  box(warung, [4.4, .2, 2.6], M.wood, [0, .1, 0]);
  box(warung, [4.2, .12, 2.4], M.roof, [0, 2.85, 0]);
  for (const x of [-1.9, 1.9]) for (const z of [-.95, .95]) box(warung, [.12, 2.7, .12], M.wood, [x, 1.42, z]);
  box(warung, [3.85, .95, .55], M.woodLight, [0, .62, .95]);
  box(warung, [4.2, .12, .7], M.red, [0, 2.1, 0]);
  addLabel(warung, 'WARUNG PANTAI', [0, 3.55, .05]);
  for (let i = 0; i < 3; i++) {
    const x = 10.3 + i * 1.55;
    cylinder(world, .06, .06, .58, M.wood, [x, .29, 9.4], 8);
    box(world, [1.15, .1, .55], M.woodLight, [x, .62, 9.4]);
  }
  // Beach umbrellas and palm trees.
  makeBeachUmbrella(world, -11, 9.8, '#e3a64b');
  makeBeachUmbrella(world, -14, 15.2, '#287ca7');
  makeBeachUmbrella(world, 18, 13.2, '#d76e4e');
  for (let i = 0; i < 10; i++) {
    const x = -34 + i * 7.5;
    const z = i % 2 ? 5.3 : 17.4;
    makePalm(world, x, z, 3.4 + (i % 4) * .5, (i % 3 - 1) * .55);
  }
  for (let i = 0; i < 7; i++) {
    const x = -30 + i * 10;
    makePalm(world, x, -18 - (i % 3) * 2, 4.2 + (i % 2) * .8, (i % 2 ? .35 : -.35));
  }
  // Small boats offshore.
  for (let i = 0; i < 3; i++) {
    const boat = new THREE.Group(); boat.position.set(-24 + i * 21, 0, 30 + (i % 2) * 6); world.add(boat);
    mesh(boat, new THREE.ConeGeometry(1.1, 4.8, 4), M.wood, [0, .18, 0], [Math.PI / 2, Math.PI / 4, 0]);
    box(boat, [.12, 1.7, .12], M.woodLight, [0, 1.0, 0]);
    mesh(boat, new THREE.ConeGeometry(1.25, 1.45, 3), M.cloth, [.48, 1.55, 0], [0, 0, -.15]);
  }
  // Simple road lamps.
  for (let x = -38; x <= 38; x += 12) {
    cylinder(world, .07, .095, 4.6, M.dark, [x, 2.3, .85], 8);
    box(world, [.75, .13, .32], M.dark, [x + .3, 4.52, .85]);
    sphere(world, .16, M.yellow, [x + .58, 4.43, .85], [1, .4, .8]);
  }
  // Street signs, low walls and plants.
  addLabel(world, 'PANTAI PALABUHANRATU', [0, 5.5, 18.2], '#0c5c7c');
  for (let i = 0; i < 28; i++) {
    const x = -39 + i * 2.9;
    const bush = mesh(world, new THREE.SphereGeometry(.48, 10, 8), i % 2 ? M.leaf : M.leafLight, [x, .32, -19 + (i % 3) * .55], [0, 0, 0], [1.5, .8, 1]);
  }

  // Use data in the same coordinate frame for player navigation and interaction.
  const interactionPoints = [
    { type: 'home', label: 'Rumah Razka', position: new THREE.Vector3(-12, 0, -7.4), radius: 2.4 },
    { type: 'cart', label: 'Gerobak bakso ikan', position: new THREE.Vector3(4.8, 0, 8.9), radius: 2.5 }
  ];

  function updateWaves(time) {
    const attr = ocean.geometry.attributes.position;
    const base = ocean.userData.waveBase;
    for (let i = 0; i < attr.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2];
      attr.setY(i, Math.sin(x * .12 + time * 1.2) * .08 + Math.sin(z * .2 - time * .9) * .055);
    }
    attr.needsUpdate = true;
    ocean.geometry.computeVertexNormals();
  }

  return {
    group: world, hut, cart, interactionPoints, updateWaves,
    getLocationName(x, z) {
      if (z > 7) return 'Pantai Palabuhanratu';
      if (z > -5) return 'Jalan Pesisir';
      if (x < -8 && z < -5) return 'Permukiman Pesisir';
      return 'Pusat Kota Pesisir';
    },
    isWalkable(x, z) {
      return x > -43 && x < 43 && z > -27 && z < 22.2;
    }
  };
}
