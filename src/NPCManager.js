import * as THREE from 'three';

const npcSeeds = [
  { name: 'Pak Dedi', role: 'Pengunjung pantai', nationality: 'id', customer: true, color: '#b86a3b', hair: '#262321', skin: '#a86d4f', pos: [7.1, 0, 8.6], route: [[7.1, 8.6], [8.7, 11.2], [4.5, 12.3], [5.8, 8.0]] },
  { name: 'Bu Sari', role: 'Pemilik warung', nationality: 'id', customer: true, color: '#8d4b87', hair: '#1d1b1b', skin: '#d29a78', pos: [-8.2, 0, 11.2], route: [[-8.2, 11.2], [-5.4, 13.4], [-10.4, 14.4]] },
  { name: 'Alex', role: 'Wisatawan mancanegara', nationality: 'en', customer: true, color: '#377f9a', hair: '#d1a36c', skin: '#e0b08c', pos: [15.3, 0, 10.6], route: [[15.3, 10.6], [18.3, 14.5], [13.4, 15.2]] },
  { name: 'Asep', role: 'Nelayan lokal', nationality: 'id', customer: false, color: '#3f6b52', hair: '#211c17', skin: '#9d684a', pos: [-19, 0, 4.5], route: [[-19, 4.5], [-16, 6.7], [-21, 8.5]] },
  { name: 'Nina', role: 'Wisatawan lokal', nationality: 'id', customer: true, color: '#d06d62', hair: '#241d1b', skin: '#d7a17d', pos: [-2.5, 0, 16], route: [[-2.5, 16], [1.2, 15], [-4.4, 12.5]] },
  { name: 'Pak Rahmat', role: 'Warga setempat', nationality: 'id', customer: false, color: '#c8a15b', hair: '#27211c', skin: '#9f704f', pos: [19.2, 0, -4.8], route: [[19.2, -4.8], [15, -6.5], [20.5, -9]] },
  { name: 'Maya', role: 'Pengunjung pantai', nationality: 'id', customer: true, color: '#e0a5a3', hair: '#201817', skin: '#d9a180', pos: [23.1, 13.5], route: [[23.1, 13.5], [20.5, 17], [25, 11.2]] }
];

function makePerson(seed) {
  const root = new THREE.Group(); root.name = `NPC_${seed.name}`;
  const shirt = new THREE.MeshStandardMaterial({ color: seed.color, roughness: .86 });
  const skin = new THREE.MeshStandardMaterial({ color: seed.skin, roughness: .82 });
  const hair = new THREE.MeshStandardMaterial({ color: seed.hair, roughness: .9 });
  const pants = new THREE.MeshStandardMaterial({ color: seed.nationality === 'en' ? '#39485a' : '#343a43', roughness: .9 });
  const shoe = new THREE.MeshStandardMaterial({ color: '#242b30', roughness: .9 });
  const body = new THREE.Group(); root.add(body);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.22, .42, 4, 8), shirt); torso.position.y = 1.13; torso.castShadow = true; body.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.19, 14, 12), skin); head.position.y = 1.67; head.castShadow = true; body.add(head);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(.195, 12, 9, 0, Math.PI * 2, 0, Math.PI * .57), hair); hairCap.position.set(0, 1.75, -.015); body.add(hairCap);
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .35, 3, 7), pants); leg.position.set(side * .115, .48, 0); leg.castShadow = true; body.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.16, .09, .26), shoe); foot.position.set(side * .115, .18, .06); body.add(foot);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.065, .36, 3, 7), shirt); arm.position.set(side * .29, 1.16, 0); arm.rotation.z = side * -.17; body.add(arm);
  }
  root.userData = { seed, body, torso, head, phase: Math.random() * Math.PI * 2, routeIndex: 0, wait: Math.random() * 2, moving: false };
  root.position.set(seed.pos[0], 0, seed.pos.length === 3 ? seed.pos[2] : seed.pos[1]);
  root.rotation.y = Math.PI;
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return root;
}

export function createNPCManager(scene) {
  const npcs = npcSeeds.map(seed => {
    const model = makePerson(seed); scene.add(model);
    return { ...seed, model, routeIndex: 0, wait: Math.random() * 2 };
  });
  const temp = new THREE.Vector3();
  function update(dt, elapsed, playerPosition) {
    for (const npc of npcs) {
      const root = npc.model;
      const route = npc.route;
      if (npc.wait > 0) npc.wait -= dt;
      else {
        let target = route[npc.routeIndex];
        const dx = target[0] - root.position.x, dz = target[1] - root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < .32) {
          npc.routeIndex = (npc.routeIndex + 1) % route.length;
          npc.wait = 1.2 + (npc.routeIndex % 2) * 1.4;
        } else {
          const dirX = dx / dist, dirZ = dz / dist;
          const speed = npc.role === 'Nelayan lokal' ? .58 : .78;
          root.position.x += dirX * speed * dt;
          root.position.z += dirZ * speed * dt;
          root.rotation.y = Math.atan2(dirX, dirZ);
          root.userData.body.position.y = Math.abs(Math.sin(elapsed * 7 + root.userData.phase)) * .035;
          root.userData.body.rotation.z = Math.sin(elapsed * 7 + root.userData.phase) * .025;
          root.userData.moving = true;
        }
      }
      root.userData.head.rotation.y = Math.sin(elapsed * .7 + root.userData.phase) * .08;
      // Pause wandering if the NPC is close to the player, so the interaction is stable.
      if (root.position.distanceTo(playerPosition) < 2.2) npc.wait = Math.max(npc.wait, .25);
    }
  }
  function getNearby(position, maxDistance = 2.6) {
    let best = null, bestDistance = maxDistance;
    for (const npc of npcs) {
      const d = npc.model.position.distanceTo(position);
      if (d < bestDistance) { best = npc; bestDistance = d; }
    }
    return best ? { npc: best, distance: bestDistance } : null;
  }
  return { npcs, update, getNearby };
}
