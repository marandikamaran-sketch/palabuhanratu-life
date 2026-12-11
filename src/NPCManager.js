import * as THREE from 'three';

// Shared stepped-light ramp for a soft illustrated, cel-shaded finish.
const toonRamp = (() => {
  const data = new Uint8Array([100, 164, 225, 255]);
  const texture = new THREE.DataTexture(data, 4, 1, THREE.RedFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
})();

 
// Deterministic local random generator for procedural hair and character details.
// Kept in this module because module-scoped helpers in World.js are not global.
function seeded(seed = 1) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// A small, varied set of hand-built Three.js citizens for the playable district.
// Every person is composed from reusable geometry and toon materials; hair, clothing,
// faces and limbs are arranged individually, while repeated details are instanced.

const shared = {
  skin: new Map(), shirt: new Map(), pants: new Map(), hair: new Map(), shoe: new Map(),
  eyeWhite: new THREE.MeshToonMaterial({ color: '#fff5e9', gradientMap: toonRamp }),
  iris: new THREE.MeshToonMaterial({ color: '#493126', gradientMap: toonRamp }),
  pupil: new THREE.MeshToonMaterial({ color: '#171515', gradientMap: toonRamp }),
  mouth: new THREE.MeshToonMaterial({ color: '#874b43', gradientMap: toonRamp }),
  trim: new THREE.MeshToonMaterial({ color: '#e9d2a6', gradientMap: toonRamp }),
  dark: new THREE.MeshToonMaterial({ color: '#292a29', gradientMap: toonRamp }),
  white: new THREE.MeshToonMaterial({ color: '#eee8dc', gradientMap: toonRamp })
};
function cached(map, color, roughness = .86, metalness = 0) {
  if (!map.has(color)) map.set(color, new THREE.MeshToonMaterial({ color, gradientMap: toonRamp }));
  return map.get(color);
}
function skinMat(color) {
  if (shared.skin.has(color)) return shared.skin.get(color);
  const material = new THREE.MeshToonMaterial({ color, gradientMap: toonRamp });
  shared.skin.set(color, material);
  return material;
}
const shirtMat = color => cached(shared.shirt, color, .88);
const pantMat = color => cached(shared.pants, color, .9);
const hairMat = color => cached(shared.hair, color, .94);
const shoeMat = color => cached(shared.shoe, color, .7);
const geometry = {
  head: new THREE.SphereGeometry(1, 20, 14),
  body: new THREE.LatheGeometry([
    new THREE.Vector2(0, 0), new THREE.Vector2(.15, .025),
    new THREE.Vector2(.19, .12), new THREE.Vector2(.215, .30),
    new THREE.Vector2(.25, .52), new THREE.Vector2(.235, .68),
    new THREE.Vector2(.16, .79), new THREE.Vector2(.10, .82),
    new THREE.Vector2(0, .82)
  ], 18),
  upperArm: new THREE.CapsuleGeometry(.062, .28, 4, 10),
  foreArm: new THREE.CapsuleGeometry(.052, .25, 4, 10),
  upperLeg: new THREE.CapsuleGeometry(.085, .34, 4, 10),
  lowerLeg: new THREE.CapsuleGeometry(.064, .32, 4, 10),
  hand: new THREE.SphereGeometry(.075, 12, 10),
  shoe: new THREE.SphereGeometry(1, 14, 10),
  ear: new THREE.SphereGeometry(.07, 12, 10),
  eye: new THREE.SphereGeometry(.043, 12, 10),
  nose: new THREE.SphereGeometry(.065, 12, 10),
  mouth: new THREE.BoxGeometry(.105, .022, .025),
  hairCurl: new THREE.SphereGeometry(.075, 10, 8),
  button: new THREE.SphereGeometry(.025, 8, 8)
};

const npcSeeds = [
  { name: 'Pak Dedi', role: 'Pengunjung pantai', nationality: 'id', customer: true, skin: '#a96f50', shirt: '#2c6380', pants: '#343e48', hair: '#201a17', hairStyle: 'short', build: 'stocky', pos: [7.1, 0, 8.6], route: [[7.1, 8.6], [8.7, 11.2], [4.5, 12.3], [5.8, 8.0]] },
  { name: 'Bu Sari', role: 'Pemilik warung', nationality: 'id', customer: true, skin: '#d09a79', shirt: '#934f78', pants: '#3c3541', hair: '#211a19', hairStyle: 'hijab', build: 'average', pos: [-8.2, 0, 11.2], route: [[-8.2, 11.2], [-5.4, 13.4], [-10.4, 14.4]] },
  { name: 'Alex', role: 'Wisatawan mancanegara', nationality: 'en', customer: true, skin: '#e0b08b', shirt: '#397d9c', pants: '#39485a', hair: '#bd8c5e', hairStyle: 'wavy', build: 'slim', pos: [21.6, 0, 10.6], route: [[21.6, 10.6], [24, 14.5], [22, 16.2]] },
  { name: 'Asep', role: 'Nelayan lokal', nationality: 'id', customer: false, skin: '#9b684d', shirt: '#4c7453', pants: '#3a3931', hair: '#211c17', hairStyle: 'cap', build: 'strong', pos: [-19, 0, 4.5], route: [[-19, 4.5], [-16, 6.7], [-21, 8.5]] },
  { name: 'Nina', role: 'Wisatawan lokal', nationality: 'id', customer: true, skin: '#d7a17d', shirt: '#c66f72', pants: '#34475c', hair: '#241d1b', hairStyle: 'long', build: 'slim', pos: [-2.5, 0, 16], route: [[-2.5, 16], [1.2, 15], [-4.4, 12.5]] },
  { name: 'Pak Rahmat', role: 'Warga setempat', nationality: 'id', customer: false, skin: '#9f704f', shirt: '#c5a45e', pants: '#353d43', hair: '#27211c', hairStyle: 'short', build: 'stocky', pos: [19.2, 0, -4.8], route: [[19.2, -4.8], [15, -6.5], [29, -8.6], [18, -5]] },
  { name: 'Maya', role: 'Pengunjung pantai', nationality: 'id', customer: true, skin: '#d9a180', shirt: '#e0a5a3', pants: '#343e4d', hair: '#201817', hairStyle: 'ponytail', build: 'average', pos: [23.1, 0, 13.5], route: [[23.1, 13.5], [20.5, 17], [25, 11.2]] },
  { name: 'Rizal', role: 'Pedagang es kelapa', nationality: 'id', customer: false, skin: '#a56d4e', shirt: '#e7e2cc', pants: '#505145', hair: '#211b17', hairStyle: 'short', build: 'average', pos: [-27, 0, 12], route: [[-27, 12], [-23, 17], [-30, 18]] },
  { name: 'Sofia', role: 'Wisatawan mancanegara', nationality: 'en', customer: true, skin: '#f0c9a8', shirt: '#c18d68', pants: '#6c6570', hair: '#805b42', hairStyle: 'long', build: 'slim', pos: [33, 0, 18], route: [[33, 18], [37, 20], [30, 24]] },
  { name: 'Pak Ujang', role: 'Nelayan lokal', nationality: 'id', customer: true, skin: '#986044', shirt: '#586c5a', pants: '#34363a', hair: '#171615', hairStyle: 'cap', build: 'strong', pos: [-38, 0, 7], route: [[-38, 7], [-34, 12], [-41, 14]] },
  { name: 'Dimas', role: 'Pengunjung pantai', nationality: 'id', customer: true, skin: '#ad7659', shirt: '#775b92', pants: '#323d4b', hair: '#241c18', hairStyle: 'curly', build: 'average', pos: [42, 0, 17], route: [[42, 17], [47, 22], [39, 23]] },
  { name: 'Emma', role: 'Wisatawan mancanegara', nationality: 'en', customer: true, skin: '#e7c09e', shirt: '#498a87', pants: '#303b49', hair: '#a36e43', hairStyle: 'bun', build: 'average', pos: [53, 0, 15], route: [[53, 15], [57, 19], [49, 23]] },
  { name: 'Bu Nining', role: 'Warga setempat', nationality: 'id', customer: false, skin: '#b98060', shirt: '#a95f55', pants: '#473b42', hair: '#191614', hairStyle: 'hijab', build: 'stocky', pos: [-53, 0, -2], route: [[-53, -2], [-47, -5], [-57, -8]] },
  { name: 'Fajar', role: 'Pengemudi angkot', nationality: 'id', customer: true, skin: '#a76c50', shirt: '#2b78a4', pants: '#2e3940', hair: '#1b1714', hairStyle: 'short', build: 'average', pos: [62, 0, -6], route: [[62, -6], [57, -3], [67, -1]] }
];

function part(parent, geo, mat, pos, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geo, mat); mesh.position.set(...pos); mesh.scale.set(...scale);
  mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function capsule(length, radius, mat) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 10), mat); m.castShadow = true; m.receiveShadow = true; return m;
}
function addLimb(parent, kind, material, length, radius, yStart) {
  const pivot = new THREE.Group(); pivot.position.set(0, yStart, 0); parent.add(pivot);
  const limb = capsule(length, radius, material); limb.position.y = -length * .43; pivot.add(limb);
  return { pivot, limb };
}
function makeHair(root, head, style, color) {
  const g = new THREE.Group(); g.name = `Hair_${style}`; root.add(g);
  const mat = hairMat(color);
  if (style === 'hijab') {
    // Cloth-like head wrap, crown and shoulder drape.
    part(g, geometry.head, mat, [0, 1.74, 0], [.225, .27, .225]);
    part(g, geometry.body, mat, [0, 1.47, -.03], [.76, .85, .62]);
    part(g, geometry.head, mat, [0, 1.65, .025], [.214, .25, .218]);
  } else if (style === 'cap') {
    part(g, geometry.head, mat, [0, 1.92, -.015], [.22, .13, .22]);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(.235, .235, .035, 24), mat); brim.position.set(0, 1.85, .04); g.add(brim);
    boxAccessory(g, [.18, .05, .32], mat, [0, 1.83, .2]);
  } else {
    const cap = part(g, geometry.head, mat, [0, 1.91, -.035], style === 'short' ? [.226, .17, .222] : [.232, .2, .23]);
    if (style === 'curly' || style === 'wavy') {
      const rnd = seeded(color.length * 911 + style.length * 13);
      const curls = new THREE.InstancedMesh(geometry.hairCurl, mat, 18);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 18; i++) {
        const a = rnd() * Math.PI * 2, y = 1.83 + rnd() * .22, r = .16 + rnd() * .05;
        dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r - .03);
        dummy.rotation.set(rnd() * .25, a, rnd() * .18);
        dummy.scale.set(.9, .9, .9);
        dummy.updateMatrix(); curls.setMatrixAt(i, dummy.matrix);
      }
      curls.instanceMatrix.needsUpdate = true;
      curls.castShadow = true; curls.receiveShadow = true; g.add(curls);
    }
    if (style === 'short') {
      part(g, geometry.head, mat, [-.18, 1.75, .015], [.055, .16, .11]);
      part(g, geometry.head, mat, [.18, 1.75, .015], [.055, .16, .11]);
      part(g, geometry.hairCurl, mat, [0, 1.91, .17], [1.6, .62, .65]);
    }
    if (style === 'long') {
      part(g, geometry.head, mat, [-.19, 1.65, -.015], [.075, .3, .12]);
      part(g, geometry.head, mat, [.19, 1.65, -.015], [.075, .3, .12]);
    }
    if (style === 'ponytail' || style === 'bun') {
      part(g, geometry.head, mat, [0, 1.86, -.23], style === 'bun' ? [.12, .13, .12] : [.095, .25, .12]);
      if (style === 'ponytail') part(g, geometry.head, mat, [0, 1.58, -.31], [.09, .22, .09]);
    }
    cap.castShadow = true;
  }
  return g;
}
function boxAccessory(parent, size, mat, pos) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat); m.position.set(...pos); m.castShadow = true; parent.add(m); return m;
}

function makePerson(seed, id) {
  const root = new THREE.Group(); root.name = `NPC_${seed.name}`;
  const body = new THREE.Group(); root.add(body);
  const skin = skinMat(seed.skin), shirt = shirtMat(seed.shirt), pants = pantMat(seed.pants), hair = hairMat(seed.hair);
  const shoe = shoeMat('#292a28');
  const stocky = seed.build === 'stocky', strong = seed.build === 'strong', slim = seed.build === 'slim';
  const torsoScale = stocky ? [1.2, 1.12, 1.05] : strong ? [1.12, 1.08, 1.0] : slim ? [.86, 1.04, .9] : [1, 1, 1];
  const headScale = stocky ? [.235, .29, .225] : [.22, .275, .215];
  const torso = part(body, geometry.body, shirt, [0, .80, 0], torsoScale);
  // Shoulder/chest and abdomen volumes create a more natural silhouette under the shirt.
  part(body, geometry.head, shirt, [-.19, 1.43, 0], [.17, .17, .17]);
  part(body, geometry.head, shirt, [.19, 1.43, 0], [.17, .17, .17]);
  part(body, geometry.head, shirt, [0, 1.08, .035], [stocky ? .22 : .18, .19, .16]);
  const pelvis = part(body, geometry.head, pants, [0, .79, 0], [stocky ? .24 : .2, .19, .15]);
  // Shirt collar, placket, buttons, two pockets and lower hem.
  for (const sx of [-1, 1]) {
    const collar = part(body, geometry.head, shared.trim, [sx * .082, 1.57, .135], [.07, .07, .045]);
    collar.rotation.z = sx * -.2;
    part(body, geometry.head, shirtMat(seed.shirt), [sx * .115, 1.3, .18], [.075, .115, .025]);
  }
  boxAccessory(body, [.032, .34, .025], shared.trim, [0, 1.28, .195]);
  for (let i = 0; i < 4; i++) part(body, geometry.button, shared.white, [0, 1.16 + i * .09, .219], [.8, .8, .7]);
  boxAccessory(body, [.31, .018, .028], shared.trim, [0, 1.04, .19]);
  for (const sx of [-1, 1]) {
    boxAccessory(body, [.14, .13, .035], shirtMat(seed.shirt), [sx * .12, 1.36, .19]);
    boxAccessory(body, [.15, .018, .025], shared.trim, [sx * .12, 1.42, .213]);
  }
  // Neck and head with facial features positioned on the +Z face.
  part(body, geometry.head, skin, [0, 1.59, 0], [.09, .12, .09]);
  const head = part(body, geometry.head, skin, [0, 1.83, .015], headScale);
  for (const sx of [-1, 1]) {
    part(body, geometry.ear, skin, [sx * .205, 1.83, .005], [.55, 1.1, .58]);
    part(body, geometry.eye, shared.eyeWhite, [sx * .083, 1.86, .197], [1.14, 1.18, .72]);
    part(body, geometry.eye, shared.iris, [sx * .083, 1.858, .229], [.72, .84, .5]);
    part(body, geometry.eye, shared.pupil, [sx * .083, 1.858, .248], [.42, .58, .38]);
    part(body, geometry.eye, shared.white, [sx * .066, 1.892, .263], [.23, .25, .16]);
    const brow = boxAccessory(body, [.11, .024, .035], hair, [sx * .078, 1.93, .187]); brow.rotation.z = sx * .08;
  }
  part(body, geometry.nose, skin, [0, 1.79, .206], [.54, .95, .64]);
  for (const sx of [-1, 1]) {
    part(body, geometry.eye, skin, [sx * .027, 1.775, .247], [.52, .24, .34]);
    // Small eyelid crease and catchlight add definition when the face is viewed close-up.
    const glint = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 8), shared.white);
    glint.position.set(sx * .067, 1.878, .238); body.add(glint);
  }
  part(body, geometry.nose, skin, [0, 1.785, .222], [.42, .62, .52]);
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.052, 1.72, .205),
    new THREE.Vector3(0, 1.705, .218),
    new THREE.Vector3(.052, 1.72, .205)
  ]);
  const smile = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 8, .009, 5, false), shared.mouth);
  body.add(smile);
  part(body, geometry.head, cached(shared.hair, '#5c3432', .83), [0, 1.705, .195], [.07, .018, .018]);
  // Shirt/sarong detail for selected villagers.
  if (seed.hairStyle === 'hijab') {
    const scarfTail = part(body, geometry.head, shirtMat(seed.shirt), [0, 1.15, -.12], [.32, .45, .23]);
    scarfTail.rotation.x = -.1;
  }
  makeHair(body, head, seed.hairStyle, seed.hair);

  // Separate articulated arms with sleeves, forearms and hands.
  const arms = [], legs = [];
  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Group(); shoulder.position.set(sx * (stocky ? .27 : .235), 1.45, 0); body.add(shoulder);
    const upper = capsule(.31, .073, shirt); upper.position.set(0, -.17, 0); shoulder.add(upper);
    const elbow = new THREE.Group(); elbow.position.set(0, -.34, .015); shoulder.add(elbow);
    const forearm = capsule(.29, .057, skin); forearm.position.y = -.16; elbow.add(forearm);
    const sleeveEnd = new THREE.Mesh(new THREE.CylinderGeometry(.064, .075, .1, 12), shirt); sleeveEnd.position.y = -.05; shoulder.add(sleeveEnd);
    const hand = part(elbow, geometry.hand, skin, [0, -.34, .015], [.9, 1.05, .8]);
    arms.push({ shoulder, elbow, hand, side: sx });

    const hip = new THREE.Group(); hip.position.set(sx * .105, .79, 0); body.add(hip);
    const thigh = capsule(.34, stocky ? .095 : .075, pants); thigh.position.y = -.19; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.set(0, -.37, 0); hip.add(knee);
    const shin = capsule(.33, .065, pants); shin.position.y = -.18; knee.add(shin);
    const shoeMesh = part(knee, geometry.shoe, shoe, [0, -.38, .09], [.095, .06, .17]);
    legs.push({ hip, knee, side: sx, shoeMesh });
  }
  // Clothing accessories differ across townspeople: backpack, scarf, cap, purse or beach tote.
  if (seed.role === 'Nelayan lokal') {
    part(body, geometry.head, pantMat('#8a7451'), [0, 1.18, -.2], [.22, .25, .12]);
    boxAccessory(body, [.34, .08, .03], shared.trim, [0, 1.45, -.22]);
  } else if (seed.nationality === 'en') {
    boxAccessory(body, [.32, .48, .16], pantMat('#6f6459'), [0, 1.1, -.2]);
    boxAccessory(body, [.38, .045, .045], shared.trim, [0, 1.35, -.28]);
  }
  if (id % 4 === 0) {
    const bag = part(body, geometry.head, pantMat('#7b5b43'), [-.28, 1.1, -.08], [.16, .24, .1]);
    bag.rotation.z = -.1;
  }
  // Distinct height proportions without changing the common skeleton scale.
  root.scale.setScalar(seed.build === 'strong' ? 1.045 : seed.build === 'slim' ? .965 : 1);
  root.scale.y *= id % 3 === 0 ? 1.035 : id % 3 === 1 ? .98 : 1;
  root.userData = { seed, body, torso, head, arms, legs, phase: id * 1.73 + .4, routeIndex: 0, wait: (id % 4) * .6, moving: false, idleLook: 0 };
  const position = seed.pos;
  root.position.set(position[0], 0, position.length === 3 ? position[2] : position[1]);
  root.rotation.y = Math.PI;
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return root;
}

export function createNPCManager(scene, world = null) {
  const npcs = npcSeeds.map((seed, i) => {
    const model = makePerson(seed, i); scene.add(model);
    return { ...seed, model, routeIndex: 0, wait: (i % 5) * .45, id: i };
  });
  function animateNPC(npc, elapsed, speed = 0) {
    const u = npc.model.userData, phase = elapsed * (speed > .1 ? 7.2 : .72) + u.phase;
    const stride = Math.min(1, speed / .9), swing = Math.sin(phase) * .46 * stride;
    u.legs.forEach(leg => {
      leg.hip.rotation.x = swing * leg.side;
      leg.knee.rotation.x = Math.max(0, -swing * leg.side) * .8;
      leg.shoeMesh.rotation.x = -leg.knee.rotation.x * .35;
    });
    u.arms.forEach(arm => {
      arm.shoulder.rotation.x = -swing * arm.side * .75 + .035;
      arm.shoulder.rotation.z = arm.side * .045;
      arm.elbow.rotation.x = speed > .1 ? -.22 : -.08;
    });
    u.body.position.y = speed > .1 ? Math.abs(Math.sin(phase * 2)) * .035 : Math.sin(phase) * .012;
    u.body.rotation.z = speed > .1 ? Math.sin(phase) * .028 : Math.sin(phase * .6) * .009;
    u.body.rotation.x = speed > .1 ? .025 : Math.sin(phase * .7) * .008;
    u.head.rotation.y = Math.sin(elapsed * .5 + u.phase) * .065;
    u.head.rotation.x = Math.sin(elapsed * .72 + u.phase) * .025;
  }
  function update(dt, elapsed, playerPosition) {
    for (const npc of npcs) {
      const root = npc.model, route = npc.route;
      let speed = 0;
      const distanceToPlayer = root.position.distanceTo(playerPosition);
      if (npc.wait > 0) npc.wait -= dt;
      else if (distanceToPlayer > 2.6) {
        const target = route[npc.routeIndex % route.length];
        const dx = target[0] - root.position.x, dz = target[1] - root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < .48) { npc.routeIndex = (npc.routeIndex + 1) % route.length; npc.wait = 1.2 + (npc.id % 3) * .8; }
        else {
          const dirX = dx / dist, dirZ = dz / dist;
          speed = npc.role === 'Nelayan lokal' ? .42 : .62 + (npc.id % 3) * .06;
          const nextX = root.position.x + dirX * speed * dt;
          const nextZ = root.position.z + dirZ * speed * dt;
          if (!world || world.isWalkable(nextX, nextZ, .34)) {
            root.position.x = nextX;
            root.position.z = nextZ;
            root.rotation.y = THREE.MathUtils.damp(root.rotation.y, Math.atan2(dirX, dirZ), 7, dt);
          } else {
            // Turn at a blocked route point instead of walking through a wall or stall.
            npc.routeIndex = (npc.routeIndex + 1) % route.length;
            npc.wait = .75;
            speed = 0;
          }
        }
      } else {
        npc.wait = Math.max(npc.wait, .18);
        // Turn towards the player briefly, then return to the idle state.
        const dx = playerPosition.x - root.position.x, dz = playerPosition.z - root.position.z;
        if (Math.hypot(dx, dz) > .1) root.rotation.y = THREE.MathUtils.damp(root.rotation.y, Math.atan2(dx, dz), 3, dt);
      }
      animateNPC(npc, elapsed, speed);
      // Distant characters keep their simulation but skip shadow maps/mesh rendering load.
      const visible = distanceToPlayer < 95;
      root.visible = visible;
    }
  }
  function getNearby(position, maxDistance = 2.7) {
    let best = null, bestDistance = maxDistance;
    for (const npc of npcs) {
      const d = npc.model.position.distanceTo(position);
      if (d < bestDistance) { best = npc; bestDistance = d; }
    }
    return best ? { npc: best, distance: bestDistance } : null;
  }
  function getCollisionBodies() {
    return npcs.filter(npc => npc.model.visible).map(npc => ({
      position: npc.model.position,
      radius: npc.build === 'stocky' ? .48 : .4
    }));
  }
  return { npcs, update, getNearby, getCollisionBodies };
}
