import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class PlayerCharacter {
  constructor(scene, onLoaded = () => {}) {
    this.scene = scene;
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
    this.modelHeight = 1.72;
    this.loader = new GLTFLoader();
    this.loader.load('/assets/characters/razka_humanoid.glb', gltf => {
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
      for (const clip of gltf.animations) {
        const action = this.mixer.clipAction(clip);
        action.enabled = true;
        action.setLoop(THREE.LoopRepeat, Infinity);
        action.clampWhenFinished = false;
        this.actions.set(clip.name, action);
      }
      const idle = this.findClip(['idle', 'breath']);
      if (idle) this.play(idle, 0);
      this.ready = true;
      onLoaded({ clips: [...this.actions.keys()], scene: this.model, height: this.modelHeight });
    }, undefined, error => {
      console.error('Gagal memuat GLB Razka:', error);
      onLoaded({ error });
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
    this.mixer.update(dt);
    const idle = this.findClip(['idle', 'breath']);
    const walk = this.findClip(['walk']);
    const run = this.findClip(['run']);
    const desired = movement < .08 ? idle : running ? (run || walk) : (walk || run);
    this.play(desired, .16);
    // Minor procedural correction keeps the character alive if the GLB has no facial clip.
    if (movement < .08 && this.model) {
      const head = this.model.getObjectByName('Head') || this.model.getObjectByName('head');
      if (head) head.rotation.y = Math.sin(elapsed * .65) * .018;
    }
  }

  setPosition(position) { this.root.position.copy(position); }
  getPosition() { return this.root.position; }
  setRotation(yaw) { this.root.rotation.y = yaw; }
}
