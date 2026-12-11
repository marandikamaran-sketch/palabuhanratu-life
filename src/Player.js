import * as THREE from 'three';

// Razka is built entirely from native Three.js geometry.
// No GLB, GLTFLoader, external rig, or character texture is required.
function makeMaterial(color, roughness = 0.88) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0,
    flatShading: true
  });
}

function addMesh(parent, geometry, material, position, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function capsule(length, radius, material, segments = 9) {
  const mesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, length, 4, segments),
    material
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addCapsule(parent, length, radius, material, y, z = 0) {
  const mesh = capsule(length, radius, material);
  mesh.position.set(0, y, z);
  parent.add(mesh);
  return mesh;
}

export class PlayerCharacter {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'Player_Razka_ThreeJS';
    this.root.position.set(-12, 0, -7.4);
    this.scene.add(this.root);

    this.ready = true;
    this.modelHeight = 1.78;
    this.currentAnimation = 'Idle_Procedural';
    this.model = new THREE.Group();
    this.model.name = 'Razka_Procedural_ThreeJS';
    this.root.add(this.model);

    this.buildCharacter();
  }

  buildCharacter() {
    const mat = {
      skin: makeMaterial('#b97959'),
      skinLight: makeMaterial('#d99b78'),
      hair: makeMaterial('#211b18'),
      hairLight: makeMaterial('#34251f'),
      shirt: makeMaterial('#d94b3f'),
      shirtShade: makeMaterial('#b93832'),
      shirtTrim: makeMaterial('#f3cf72'),
      pants: makeMaterial('#1686b5'),
      pantsShade: makeMaterial('#11658e'),
      shoe: makeMaterial('#292d32'),
      sole: makeMaterial('#e8dfcf'),
      white: makeMaterial('#fff5e8', .52),
      eye: makeMaterial('#201b19', .58),
      detail: makeMaterial('#714337')
    };

    // Torso and neck.
    this.body = new THREE.Group();
    this.body.position.y = .035;
    this.model.add(this.body);

    const torso = capsule(.39, .235, mat.shirt, 10);
    torso.position.set(0, 1.055, 0);
    torso.scale.set(1.03, 1, .82);
    this.body.add(torso);

    addMesh(this.body, new THREE.CylinderGeometry(.205, .225, .075, 10), mat.shirtShade, [0, .79, 0], [1, 1, .82]);
    addMesh(this.body, new THREE.CylinderGeometry(.105, .105, .14, 10), mat.skin, [0, 1.34, 0], [1, 1, .9]);

    // A simple yellow shirt seam and pocket make the player easy to identify.
    addMesh(this.body, new THREE.BoxGeometry(.025, .34, .014), mat.shirtTrim, [0, 1.06, .194]);
    addMesh(this.body, new THREE.BoxGeometry(.105, .105, .018), mat.shirtShade, [.125, 1.12, .186]);
    addMesh(this.body, new THREE.BoxGeometry(.11, .018, .022), mat.shirtTrim, [.125, 1.17, .199]);

    // Head, ears, hair and friendly low-poly face.
    this.head = new THREE.Group();
    this.head.position.set(0, 1.555, .012);
    this.body.add(this.head);

    addMesh(this.head, new THREE.SphereGeometry(.192, 12, 9), mat.skin, [0, 0, 0], [1, 1.08, .94]);
    addMesh(this.head, new THREE.SphereGeometry(.205, 12, 8), mat.hair, [0, .083, -.026], [1.04, .68, 1.02]);

    // Hairline and short side locks.
    addMesh(this.head, new THREE.SphereGeometry(.115, 10, 7), mat.hairLight, [0, .075, .145], [1.3, .38, .42]);
    for (const side of [-1, 1]) {
      addMesh(this.head, new THREE.SphereGeometry(.055, 8, 6), mat.hair, [side * .15, -.035, -.005], [.76, 1.12, .92]);
      addMesh(this.head, new THREE.SphereGeometry(.038, 8, 6), mat.skinLight, [side * .188, -.025, .012], [.55, .8, .65]);
      addMesh(this.head, new THREE.SphereGeometry(.025, 8, 6), mat.white, [side * .066, -.005, .173], [1, .9, .48]);
      addMesh(this.head, new THREE.SphereGeometry(.013, 7, 5), mat.eye, [side * .066, -.005, .186], [1, 1, .55]);
      const brow = addMesh(this.head, new THREE.BoxGeometry(.065, .012, .012), mat.hair, [side * .067, .046, .173]);
      brow.rotation.z = side * -.08;
    }
    addMesh(this.head, new THREE.SphereGeometry(.022, 7, 5), mat.skinLight, [0, -.045, .178], [.8, .8, .55]);
    addMesh(this.head, new THREE.BoxGeometry(.055, .009, .01), mat.detail, [0, -.09, .17]);

    // Articulated arms with red sleeves, forearms and hands.
    this.arms = [];
    for (const side of [-1, 1]) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * .245, 1.265, 0);
      this.body.add(shoulder);

      const sleeve = capsule(.18, .083, mat.shirt, 8);
      sleeve.position.y = -.075;
      sleeve.rotation.z = side * -.12;
      shoulder.add(sleeve);

      const elbow = new THREE.Group();
      elbow.position.set(0, -.17, .004);
      shoulder.add(elbow);

      const forearm = capsule(.205, .057, mat.skin, 8);
      forearm.position.y = -.105;
      elbow.add(forearm);

      addMesh(elbow, new THREE.SphereGeometry(.061, 8, 6), mat.skin, [0, -.22, .008], [1, 1, .9]);
      this.arms.push({ shoulder, elbow, side });
    }

    // Teal-blue trousers and articulated legs.
    addMesh(this.body, new THREE.BoxGeometry(.35, .12, .25), mat.pantsShade, [0, .755, 0], [1, 1, 1]);
    this.legs = [];
    for (const side of [-1, 1]) {
      const hip = new THREE.Group();
      hip.position.set(side * .112, .755, 0);
      this.body.add(hip);

      const thigh = capsule(.27, .084, mat.pants, 8);
      thigh.position.y = -.15;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -.285, 0);
      hip.add(knee);

      const shin = capsule(.27, .065, mat.pants, 8);
      shin.position.y = -.14;
      knee.add(shin);

      addMesh(knee, new THREE.BoxGeometry(.145, .09, .255), mat.shoe, [0, -.295, .055]);
      addMesh(knee, new THREE.BoxGeometry(.15, .024, .26), mat.sole, [0, -.343, .055]);

      this.legs.push({ hip, knee, side });
    }

    // Small backpack strap detail on the back.
    const strap = addMesh(this.body, new THREE.BoxGeometry(.055, .52, .035), mat.shirtTrim, [-.17, 1.08, -.195]);
    strap.rotation.z = -.12;

    this.body.traverse(object => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
  }

  update(dt, elapsed, movement = 0, running = false, airborne = false) {
    if (!this.ready) return;

    const amount = THREE.MathUtils.clamp(movement / 3.5, 0, 1);
    const phase = elapsed * (running ? 11.5 : 8.2);
    const swing = Math.sin(phase) * amount * (running ? .72 : .5);
    const idleBreath = Math.sin(elapsed * 2.1) * .009;

    this.body.position.y = .035 + idleBreath + (amount > .05 ? Math.abs(Math.sin(phase * 2)) * .022 : 0);
    this.body.rotation.z = amount > .05 ? Math.sin(phase) * .025 : Math.sin(elapsed * .8) * .008;
    this.head.rotation.y = Math.sin(elapsed * .62) * .025;

    for (const arm of this.arms) {
      arm.shoulder.rotation.x = airborne ? -.72 : -swing * arm.side - .035;
      arm.shoulder.rotation.z = arm.side * (airborne ? .08 : .025);
      arm.elbow.rotation.x = airborne ? -.38 : (running ? -.2 : -.08);
    }

    for (const leg of this.legs) {
      leg.hip.rotation.x = airborne ? (leg.side < 0 ? -.24 : .32) : Math.sin(phase + (leg.side < 0 ? Math.PI : 0)) * amount * (running ? .78 : .58);
      leg.knee.rotation.x = airborne ? .55 : Math.max(0, -leg.hip.rotation.x) * .72;
    }
  }

  setPosition(position) {
    this.root.position.copy(position);
  }

  getPosition() {
    return this.root.position;
  }

  setRotation(yaw) {
    this.root.rotation.y = yaw;
  }
}
