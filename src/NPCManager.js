import * as THREE from 'three';
import { createCharacterSprite } from './Player.js';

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

function makePerson(seed, id) {
  const root = new THREE.Group();
  root.name = `NPC_${seed.name}_2_5D_Sprite`;
  const sprite = createCharacterSprite(root, {
    skin: seed.skin,
    shirt: seed.shirt,
    pants: seed.pants,
    hair: seed.hair,
    hairStyle: seed.hairStyle,
    bag: seed.role === 'Nelayan lokal' || id % 4 === 0
  }, false);
  sprite.position.y = .95;
  root.scale.setScalar(seed.build === 'strong' ? 1.035 : seed.build === 'slim' ? .97 : 1);
  root.userData = {
    seed,
    sprite,
    phase: id * 1.73 + .4,
    routeIndex: 0,
    wait: (id % 4) * .6,
    moving: false
  };
  const position = seed.pos;
  root.position.set(position[0], 0, position.length === 3 ? position[2] : position[1]);
  root.rotation.y = Math.PI;
  return root;
}

export function createNPCManager(scene, world = null) {
  const npcs = npcSeeds.map((seed, i) => {
    const model = makePerson(seed, i);
    scene.add(model);
    return { ...seed, model, routeIndex: 0, wait: (i % 5) * .45, id: i };
  });

  function animateNPC(npc, elapsed, speed = 0, cameraYaw = 0) {
    const root = npc.model;
    const sprite = root.userData.sprite;
    sprite.userData.setPose(root.rotation.y, cameraYaw, speed > .1, false, false, elapsed + root.userData.phase);
    sprite.position.y = .95 + (speed > .1 ? Math.abs(Math.sin(elapsed * 12 + npc.id)) * .018 : 0);
  }

  function canNPCMove(npc, x, z, dt) {
    const radius = npc.build === 'stocky' ? .48 : .40;
    if (world && !world.isWalkable(x, z, radius)) return false;
    for (const other of npcs) {
      if (other === npc || !other.model.visible) continue;
      const dx = x - other.model.position.x;
      const dz = z - other.model.position.z;
      const minDistance = radius + (other.build === 'stocky' ? .48 : .40) + .06;
      if (dx * dx + dz * dz < minDistance * minDistance) return false;
    }
    return true;
  }

  function update(dt, elapsed, playerPosition, cameraYaw = 0) {
    for (const npc of npcs) {
      const root = npc.model;
      const route = npc.route || [];
      let speed = 0;
      const playerDistance = Math.hypot(root.position.x - playerPosition.x, root.position.z - playerPosition.z);

      if (npc.wait > 0) {
        npc.wait = Math.max(0, npc.wait - dt);
      } else if (route.length && playerDistance > 2.2) {
        const target = route[npc.routeIndex % route.length];
        const dx = target[0] - root.position.x;
        const dz = target[1] - root.position.z;
        const distance = Math.hypot(dx, dz);

        if (distance < .5) {
          npc.routeIndex = (npc.routeIndex + 1) % route.length;
          npc.wait = .8 + (npc.id % 4) * .35;
        } else {
          const dirX = dx / distance;
          const dirZ = dz / distance;
          const wantedSpeed = npc.role === 'Nelayan lokal' ? .42 : .62 + (npc.id % 3) * .06;
          const travel = Math.min(distance, wantedSpeed * dt);
          const nextX = root.position.x + dirX * travel;
          const nextZ = root.position.z + dirZ * travel;
          let moved = false;

          if (canNPCMove(npc, nextX, nextZ, dt)) {
            root.position.x = nextX;
            root.position.z = nextZ;
            moved = true;
          } else {
            // Try sliding along the blocked edge so people do not stay stuck on corners.
            if (canNPCMove(npc, nextX, root.position.z, dt)) {
              root.position.x = nextX;
              moved = true;
            } else if (canNPCMove(npc, root.position.x, nextZ, dt)) {
              root.position.z = nextZ;
              moved = true;
            }
          }

          if (moved) {
            speed = wantedSpeed;
            const yaw = Math.atan2(dirX, dirZ);
            const difference = Math.atan2(Math.sin(yaw - root.rotation.y), Math.cos(yaw - root.rotation.y));
            root.rotation.y += difference * (1 - Math.exp(-7 * dt));
          } else {
            npc.wait = .35;
            npc.routeIndex = (npc.routeIndex + 1) % route.length;
          }
        }
      } else {
        npc.wait = Math.max(npc.wait, .12);
        const dx = playerPosition.x - root.position.x;
        const dz = playerPosition.z - root.position.z;
        if (Math.hypot(dx, dz) > .1) {
          const yaw = Math.atan2(dx, dz);
          const difference = Math.atan2(Math.sin(yaw - root.rotation.y), Math.cos(yaw - root.rotation.y));
          root.rotation.y += difference * (1 - Math.exp(-2.2 * dt));
        }
      }

      root.userData.moving = speed > .1;
      animateNPC(npc, elapsed, speed, cameraYaw);
      root.visible = playerDistance < 95;
    }
  }

  function getNearby(position, maxDistance = 2.7) {
    let best = null;
    let bestDistance = maxDistance;
    for (const npc of npcs) {
      const d = Math.hypot(npc.model.position.x - position.x, npc.model.position.z - position.z);
      if (d < bestDistance) { best = npc; bestDistance = d; }
    }
    return best ? { npc: best, distance: bestDistance } : null;
  }

  function getCollisionBodies() {
    return npcs.filter(npc => npc.model.visible).map(npc => ({
      position: npc.model.position,
      radius: npc.build === 'stocky' ? .48 : .40
    }));
  }

  return { npcs, update, getNearby, getCollisionBodies };
}
