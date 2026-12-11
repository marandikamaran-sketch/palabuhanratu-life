import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_RELATIVE_PATH = 'assets/characters/razka_humanoid.glb';

function makeMaterial(color, roughness = 0.82, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addMesh(parent, geometry, material, position, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeCapsule(length, radius, material) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 5, 12), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export class PlayerCharacter {
  constructor(scene, onLoaded = () => {}) {
    this.scene = scene;
    this.onLoaded = onLoaded;
    this.root = new THREE.Group();
    this.root.name = 'Player_Razka';
    this.root.position.set(-12, 0, -7.4);
    this.scene.add(this.root);

    this.model = null;
    this.mixer = null;
    this.actions = new Map();
    this.activeAction = null;
    this.currentAnimation = '';
    this.ready = false;
    this.isFallback = false;
    this.modelHeight = 1.72;
    this.rendererMaxAnisotropy = 8;
    this.fallbackParts = null;
    this.loader = new GLTFLoader();

    // Show a lightweight local character immediately; replace it when GLB finishes loading.
    this.createFallbackCharacter();
    this.ready = true;
    this.loadCharacter();
  }

  getAssetCandidates() {
    const base = import.meta.env?.BASE_URL || '/';
    const candidates = [
      new URL(`${base}${MODEL_RELATIVE_PATH}`, document.baseURI).href,
      new URL(MODEL_RELATIVE_PATH, document.baseURI).href,
      new URL(`/${MODEL_RELATIVE_PATH}`, window.location.origin).href
    ];
    return [...new Set(candidates)];
  }

  async loadCharacter() {
    const failures = [];
    for (const url of this.getAssetCandidates()) {
      try {
        const response = await fetch(url, { cache: 'no-cache' });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} ${response.statusText || ''}`.trim());
        }

        const buffer = await response.arrayBuffer();
        if (buffer.byteLength < 12) throw new Error('Berkas terlalu kecil untuk menjadi GLB.');
        const magic = new TextDecoder().decode(new Uint8Array(buffer, 0, 4));
        if (magic !== 'glTF') {
          const contentType = response.headers.get('content-type') || 'tidak diketahui';
          throw new Error(`Respons bukan GLB (content-type: ${contentType}). Periksa apakah server mengembalikan halaman 404.`);
        }

        const gltf = await new Promise((resolve, reject) => {
          this.loader.parse(buffer, new URL('.', url).href, resolve, reject);
        });
        this.installGLTF(gltf);
        this.ready = true;
        this.onLoaded({
          clips: [...this.actions.keys()],
          scene: this.model,
          height: this.modelHeight,
          url
        });
        return;
      } catch (error) {
        const message = error?.message || String(error);
        failures.push(`${url} → ${message}`);
        console.warn(`Gagal memuat model Razka dari ${url}:`, error);
      }
    }

    // Do not leave the player invisible or prevent the world from starting.
    // This temporary procedural character is intentionally distinct from the final GLB.
    this.createFallbackCharacter();
    this.ready = true;
    const diagnostic = failures.join(' | ') || 'Tidak ada alamat aset yang dapat dicoba.';
    console.error('Model GLB Razka tidak dapat dimuat. Detail:', diagnostic);
    this.onLoaded({
      fallback: true,
      error: new Error(diagnostic),
      clips: [],
      scene: this.model,
      height: this.modelHeight
    });
  }

  removeFallbackCharacter() {
    if (!this.isFallback || !this.model) return;
    const temporary = this.model;
    this.root.remove(temporary);
    temporary.traverse(object => {
      object.geometry?.dispose?.();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) material?.dispose?.();
    });
    this.model = null;
    this.fallbackParts = null;
    this.isFallback = false;
  }

  installGLTF(gltf) {
    this.removeFallbackCharacter();
    this.model = gltf.scene;
    this.model.name = 'Razka_Humanoid';
    this.model.traverse(object => {
      if (!object.isMesh) return;
      object.castShadow = true;
      object.receiveShadow = true;
      object.frustumCulled = true;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (!material) continue;
        material.side = THREE.FrontSide;
        if ('roughness' in material && material.roughness > .95) material.roughness = .88;
        if ('metalness' in material && material.metalness > .5) material.metalness = .12;
        for (const value of Object.values(material)) {
          if (value?.isTexture) {
            value.anisotropy = Math.min(8, this.rendererMaxAnisotropy || 8);
            value.needsUpdate = true;
          }
        }
        material.needsUpdate = true;
      }
    });

    // Normalize model scale and pivot so the feet stand precisely on the world ground.
    const bounds = new THREE.Box3().setFromObject(this.model);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    if (Number.isFinite(size.y) && size.y > .25) {
      const scale = this.modelHeight / size.y;
      this.model.scale.setScalar(scale);
      this.model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
    }

    this.root.add(this.model);
    this.mixer = new THREE.AnimationMixer(this.model);
    for (const clip of gltf.animations || []) {
      const action = this.mixer.clipAction(clip);
      action.enabled = true;
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.clampWhenFinished = false;
      this.actions.set(clip.name, action);
    }
    const idle = this.findClip(['idle', 'breath']);
    if (idle) this.play(idle, 0);
  }

  createFallbackCharacter() {
    if (this.isFallback && this.model?.parent === this.root) return;
    this.isFallback = true;
    const fallback = new THREE.Group();
    fallback.name = 'Razka_Procedural_Fallback';
    this.model = fallback;
    this.root.add(fallback);

    const skin = makeMaterial('#a96f50', .78);
    const hair = makeMaterial('#171513', .96);
    const shirt = makeMaterial('#174d83', .86);
    const pants = makeMaterial('#17456c', .9);
    const belt = makeMaterial('#17191b', .62);
    const gold = makeMaterial('#e7bd4f', .68, .05);
    const shoe = makeMaterial('#242528', .72);
    const white = makeMaterial('#f6eee1', .4);
    const dark = makeMaterial('#201b18', .52);

    const torso = new THREE.Group();
    torso.position.y = .82;
    fallback.add(torso);
    addMesh(torso, new THREE.CapsuleGeometry(.235, .43, 6, 16), shirt, [0, .38, 0], [1.12, 1.02, .76]);
    addMesh(torso, new THREE.CylinderGeometry(.222, .23, .075, 16), belt, [0, .13, 0], [1, 1, .8]);
    addMesh(torso, new THREE.CapsuleGeometry(.085, .16, 4, 12), skin, [0, .76, 0], [1, 1, .9]);
    const head = addMesh(torso, new THREE.SphereGeometry(.19, 24, 18), skin, [0, .99, .015], [1, 1.16, .94]);
    // Curly black hair silhouette and front hairline.
    addMesh(torso, new THREE.SphereGeometry(.2, 20, 16), hair, [0, 1.105, -.018], [1.04, .66, 1.02]);
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2;
      addMesh(torso, new THREE.SphereGeometry(.055, 10, 8), hair,
        [Math.cos(a) * .16, 1.075 + Math.sin(i * 1.7) * .035, Math.sin(a) * .15], [1, .86, 1]);
    }
    for (const side of [-1, 1]) {
      addMesh(torso, new THREE.SphereGeometry(.026, 12, 10), white, [side * .068, .997, .176], [1, .8, .55]);
      addMesh(torso, new THREE.SphereGeometry(.013, 10, 8), dark, [side * .068, .997, .191], [1, 1, .65]);
      addMesh(torso, new THREE.SphereGeometry(.042, 10, 8), skin, [side * .194, .99, .005], [.52, .9, .75]);
      const brow = addMesh(torso, new THREE.BoxGeometry(.07, .014, .018), hair, [side * .068, 1.045, .18]);
      brow.rotation.z = side * -.08;
    }
    addMesh(torso, new THREE.SphereGeometry(.025, 10, 8), skin, [0, .96, .205], [.72, .9, .75]);
    addMesh(torso, new THREE.BoxGeometry(.052, .012, .01), dark, [0, .91, .193]);

    // Yellow batik-inspired geometric strokes on the front of the blue shirt.
    for (let i = 0; i < 7; i++) {
      const stripe = addMesh(torso, new THREE.BoxGeometry(.026, .22, .012), gold,
        [-.16 + i * .053, .42 + (i % 2) * .035, .176]);
      stripe.rotation.z = (i % 2 ? 1 : -1) * .32;
    }
    addMesh(torso, new THREE.BoxGeometry(.025, .38, .014), gold, [0, .39, .181]);
    for (let i = 0; i < 3; i++) addMesh(torso, new THREE.SphereGeometry(.012, 8, 8), gold, [0, .55 - i * .09, .194]);

    const arms = [];
    for (const side of [-1, 1]) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * .255, 1.26, 0);
      fallback.add(shoulder);
      const upper = makeCapsule(.29, .078, shirt); upper.position.y = -.16; shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -.32; shoulder.add(elbow);
      const forearm = makeCapsule(.27, .055, skin); forearm.position.y = -.15; elbow.add(forearm);
      addMesh(elbow, new THREE.SphereGeometry(.063, 12, 10), skin, [0, -.32, .015], [1, 1.1, .8]);
      arms.push({ shoulder, elbow, side });
    }

    const legs = [];
    for (const side of [-1, 1]) {
      const hip = new THREE.Group();
      hip.position.set(side * .115, .82, 0);
      fallback.add(hip);
      const thigh = makeCapsule(.31, .088, pants); thigh.position.y = -.18; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -.34; hip.add(knee);
      const shin = makeCapsule(.31, .065, pants); shin.position.y = -.16; knee.add(shin);
      addMesh(knee, new THREE.BoxGeometry(.15, .09, .27), shoe, [0, -.34, .07]);
      legs.push({ hip, knee, side });
    }

    this.fallbackParts = { torso, head, arms, legs };
    fallback.traverse(object => {
      if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; }
    });
  }

  findClip(keys) {
    const entries = [...this.actions.keys()];
    return entries.find(name => keys.some(key => name.toLowerCase().includes(key))) || '';
  }

  play(name, fade = .2) {
    if (!this.mixer || !name || !this.actions.has(name) || this.currentAnimation === name) return;
    const next = this.actions.get(name);
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(fade).play();
    if (this.activeAction) this.activeAction.fadeOut(fade);
    this.activeAction = next;
    this.currentAnimation = name;
  }

  update(dt, elapsed, movement = 0, running = false, airborne = false) {
    if (!this.ready) return;
    if (this.mixer) {
      this.mixer.update(dt);
      const idle = this.findClip(['idle', 'breath']);
      const walk = this.findClip(['walk']);
      const run = this.findClip(['run']);
      const desired = movement < .08 ? idle : running ? (run || walk) : (walk || run);
      this.play(desired, .16);
      if (movement < .08 && this.model) {
        const head = this.model.getObjectByName('Head') || this.model.getObjectByName('head');
        if (head) head.rotation.y = Math.sin(elapsed * .65) * .018;
      }
    } else if (this.fallbackParts) {
      const amount = Math.min(1, Math.max(0, movement));
      const swing = amount * (running ? 1.05 : .62);
      const phase = elapsed * (running ? 11 : 8);
      for (const arm of this.fallbackParts.arms) {
        arm.shoulder.rotation.x = Math.sin(phase + (arm.side < 0 ? Math.PI : 0)) * swing;
      }
      for (const leg of this.fallbackParts.legs) {
        leg.hip.rotation.x = Math.sin(phase + (leg.side < 0 ? Math.PI : 0)) * swing;
      }
      this.fallbackParts.torso.position.y = .82 + Math.sin(elapsed * 2.3) * .008 + amount * Math.abs(Math.sin(phase)) * .025;
      this.fallbackParts.head.rotation.y = Math.sin(elapsed * .65) * .018;
    }
  }

  setPosition(position) { this.root.position.copy(position); }
  getPosition() { return this.root.position; }
  setRotation(yaw) { this.root.rotation.y = yaw; }
}
