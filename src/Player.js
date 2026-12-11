import * as THREE from 'three';

// Small shared toon ramp: three painted light bands instead of realistic PBR shading.
const toonRamp = (() => {
  const data = new Uint8Array([96, 158, 224, 255]);
  const texture = new THREE.DataTexture(data, 4, 1, THREE.RedFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
})();

function makeMaterial(color) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: toonRamp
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

function capsule(length, radius, material, radialSegments = 12) {
  const mesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, length, 5, radialSegments),
    material
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function curveLine(parent, points, material, radius = .012) {
  const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, radius, 5, false), material);
  parent.add(mesh);
  return mesh;
}

export class PlayerCharacter {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'Player_Razka_Cartoon';
    this.root.position.set(-12, 0, -7.4);
    this.scene.add(this.root);

    this.ready = true;
    this.modelHeight = 1.78;
    this.currentAnimation = 'Idle_Cartoon';
    this.model = new THREE.Group();
    this.model.name = 'Razka_HandPainted_2_5D';
    this.root.add(this.model);
    this.buildCharacter();
  }

  buildCharacter() {
    const mat = {
      skin: makeMaterial('#bd8060'),
      skinLight: makeMaterial('#e0a17f'),
      skinShade: makeMaterial('#9c604c'),
      hair: makeMaterial('#28201e'),
      hairLight: makeMaterial('#47302a'),
      shirt: makeMaterial('#dc5145'),
      shirtLight: makeMaterial('#ef7460'),
      shirtShade: makeMaterial('#b93d38'),
      shirtTrim: makeMaterial('#f6d17b'),
      pants: makeMaterial('#168dbb'),
      pantsLight: makeMaterial('#35a9c9'),
      pantsShade: makeMaterial('#116b94'),
      shoe: makeMaterial('#343b3c'),
      sole: makeMaterial('#f0e3cb'),
      white: makeMaterial('#fff5e8'),
      eye: makeMaterial('#28201d'),
      mouth: makeMaterial('#87483e'),
      cheek: makeMaterial('#df927b'),
      bag: makeMaterial('#8e6547')
    };

    // Rounded silhouette and slightly oversized head make Razka read as a cartoon person.
    this.body = new THREE.Group();
    this.body.position.y = .035;
    this.model.add(this.body);

    // One continuous lathed torso gives a natural shoulder-to-waist silhouette.
    const torsoProfile = [
      new THREE.Vector2(0, 0), new THREE.Vector2(.145, .025),
      new THREE.Vector2(.19, .10), new THREE.Vector2(.215, .26),
      new THREE.Vector2(.255, .49), new THREE.Vector2(.238, .65),
      new THREE.Vector2(.17, .78), new THREE.Vector2(.105, .82),
      new THREE.Vector2(0, .82)
    ];
    const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 20), mat.shirt);
    torso.position.set(0, .73, 0);
    torso.scale.z = .86;
    torso.castShadow = true; torso.receiveShadow = true;
    this.body.add(torso);
    this.torso = torso;
    addMesh(this.body, new THREE.SphereGeometry(.105, 14, 10), mat.skin, [0, 1.51, 0], [1, 1.05, .9]);

    // Collar, placket and one pocket are painted accents, not rigid armour-like plates.
    addMesh(this.body, new THREE.BoxGeometry(.12, .045, .025), mat.shirtTrim, [-.075, 1.48, .17], [1, 1, .8]);
    addMesh(this.body, new THREE.BoxGeometry(.025, .31, .014), mat.shirtTrim, [0, 1.06, .197]);
    addMesh(this.body, new THREE.BoxGeometry(.105, .105, .018), mat.shirtShade, [.126, 1.13, .185]);
    addMesh(this.body, new THREE.BoxGeometry(.11, .018, .022), mat.shirtTrim, [.126, 1.18, .197]);
    for (let i = 0; i < 3; i++) {
      addMesh(this.body, new THREE.SphereGeometry(.012, 7, 6), mat.shirtTrim, [0, .94 + i * .095, .207]);
    }

    // Head is one soft volume with a separate hair cap, fringe and side locks.
    this.head = new THREE.Group();
    this.head.position.set(0, 1.57, .015);
    this.body.add(this.head);

    addMesh(this.head, new THREE.SphereGeometry(.218, 18, 14), mat.skin, [0, 0, 0], [1, 1.08, .94]);
    addMesh(this.head, new THREE.SphereGeometry(.222, 16, 12), mat.hair, [0, .105, -.028], [1.04, .68, 1.0]);
    addMesh(this.head, new THREE.SphereGeometry(.132, 14, 10), mat.hairLight, [0, .092, .153], [1.25, .39, .38]);

    // Individual curved locks, but only a few shared low-poly pieces.
    for (const side of [-1, 1]) {
      addMesh(this.head, new THREE.SphereGeometry(.064, 10, 8), mat.hair, [side * .168, -.035, .045], [.82, 1.05, .9]);
      addMesh(this.head, new THREE.SphereGeometry(.046, 10, 8), mat.skinLight, [side * .207, -.035, .01], [.5, .78, .62]);
      addMesh(this.head, new THREE.SphereGeometry(.029, 10, 8), mat.white, [side * .075, .005, .194], [1, 1, .52]);
      addMesh(this.head, new THREE.SphereGeometry(.015, 8, 6), mat.eye, [side * .075, .003, .209], [1, 1, .55]);
      const brow = addMesh(this.head, new THREE.BoxGeometry(.075, .014, .012), mat.hair, [side * .075, .061, .193]);
      brow.rotation.z = side * -.09;
      addMesh(this.head, new THREE.SphereGeometry(.045, 9, 7), mat.cheek, [side * .125, -.07, .16], [1, .52, .24]);
      addMesh(this.head, new THREE.SphereGeometry(.035, 9, 7), mat.skin, [side * .218, -.012, .012], [.6, .8, .65]);
    }

    addMesh(this.head, new THREE.SphereGeometry(.022, 8, 6), mat.skinLight, [0, -.035, .205], [.9, .8, .6]);
    curveLine(this.head, [[-.045, -.105, .186], [0, -.12, .198], [.045, -.105, .186]], mat.mouth, .009);

    // Arms have overlapping soft sleeves and forearms so the joints never look mechanical.
    this.arms = [];
    for (const side of [-1, 1]) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * .245, 1.265, 0);
      this.body.add(shoulder);

      const sleeve = capsule(.205, .09, mat.shirt, 10);
      sleeve.position.set(0, -.075, 0);
      sleeve.rotation.z = side * -.13;
      shoulder.add(sleeve);

      const elbow = new THREE.Group();
      elbow.position.set(0, -.17, .008);
      shoulder.add(elbow);

      const forearm = capsule(.22, .061, mat.skin, 10);
      forearm.position.y = -.105;
      elbow.add(forearm);
      addMesh(elbow, new THREE.SphereGeometry(.056, 9, 7), mat.skin, [0, -.215, .012], [1, 1, .88]);

      this.arms.push({ shoulder, elbow, side });
    }

    // Rounded trousers with simple seams and separately animated legs.
    addMesh(this.body, new THREE.SphereGeometry(1, 14, 10), mat.pantsShade, [0, .78, 0], [.205, .12, .125]);
    this.legs = [];
    for (const side of [-1, 1]) {
      const hip = new THREE.Group();
      hip.position.set(side * .112, .69, 0);
      this.body.add(hip);

      const thigh = capsule(.285, .088, mat.pants, 10);
      thigh.position.y = -.15;
      hip.add(thigh);
      addMesh(hip, new THREE.SphereGeometry(.09, 10, 8), mat.pantsLight, [0, -.09, .072], [.78, 1.0, .4]);

      const knee = new THREE.Group();
      knee.position.set(0, -.29, 0);
      hip.add(knee);

      const shin = capsule(.27, .066, mat.pants, 10);
      shin.position.y = -.14;
      knee.add(shin);

      addMesh(knee, new THREE.SphereGeometry(1, 14, 10), mat.shoe, [0, -.292, .095], [.092, .062, .17]);
      addMesh(knee, new THREE.SphereGeometry(1, 12, 8), mat.sole, [0, -.331, .095], [.095, .018, .175]);
      this.legs.push({ hip, knee, side });
    }

    // Soft backpack strap and side pouch add a personal silhouette.
    const strap = addMesh(this.body, new THREE.BoxGeometry(.05, .46, .03), mat.shirtTrim, [-.17, 1.08, -.19]);
    strap.rotation.z = -.12;
    addMesh(this.body, new THREE.SphereGeometry(.095, 10, 8), mat.bag, [.22, .86, -.16], [.9, 1.1, .7]);

    this.body.traverse(object => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
  }

  update(dt, elapsed, movement = 0, running = false, airborne = false) {
    if (!this.ready) return;
    const amount = THREE.MathUtils.clamp(movement / 4.6, 0, 1);
    const phase = elapsed * (running ? 9.8 : 6.6);
    const swing = Math.sin(phase) * amount * (running ? .66 : .48);
    const idle = amount < .04;
    const bounce = amount > .04 ? Math.abs(Math.sin(phase * 2)) * (running ? .032 : .018) : Math.sin(elapsed * 1.8) * .006;
    const weightShift = idle ? Math.sin(elapsed * 1.15) * .018 : Math.sin(phase) * .012;

    // Weight shifts, softer heel-toe rhythm and a relaxed shoulder sway.
    this.body.position.y = .035 + bounce;
    this.body.position.x = weightShift;
    this.body.rotation.z = idle ? Math.sin(elapsed * .75) * .008 : -Math.sin(phase) * .026;
    this.body.rotation.x = idle ? Math.sin(elapsed * .62) * .006 : .018;
    this.head.rotation.y = Math.sin(elapsed * .52) * .028;
    this.head.rotation.x = Math.sin(elapsed * 1.0) * .012 + (airborne ? -.075 : 0);
    this.head.rotation.z = idle ? Math.sin(elapsed * .9) * .009 : -Math.sin(phase) * .014;

    for (const arm of this.arms) {
      arm.shoulder.rotation.x = airborne ? -.72 : -swing * arm.side - .035;
      arm.shoulder.rotation.z = arm.side * (airborne ? .1 : .022);
      arm.elbow.rotation.x = airborne ? -.42 : (running ? -.22 : -.09) + Math.max(0, swing * arm.side) * .12;
    }

    for (const leg of this.legs) {
      const legPhase = phase + (leg.side < 0 ? Math.PI : 0);
      leg.hip.rotation.x = airborne ? (leg.side < 0 ? -.22 : .3) : Math.sin(legPhase) * amount * (running ? .72 : .52);
      leg.knee.rotation.x = airborne ? .5 : Math.max(0, -leg.hip.rotation.x) * .92;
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