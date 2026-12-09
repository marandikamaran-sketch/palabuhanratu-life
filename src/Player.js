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
    this.loader = new GLTFLoader();
    this.loader.load('/assets/characters/razka_humanoid.glb', gltf => {
      this.model = gltf.scene;
      this.model.name = 'Razka_Humanoid_GL B'.replace(' ', '');
      this.model.scale.setScalar(1.0);
      this.model.traverse(object => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
          if (object.material) {
            object.material.side = THREE.DoubleSide;
            object.material.needsUpdate = true;
          }
        }
      });
      this.root.add(this.model);
      this.mixer = new THREE.AnimationMixer(this.model);
      for (const clip of gltf.animations) {
        const action = this.mixer.clipAction(clip);
        action.enabled = true;
        action.setLoop(THREE.LoopRepeat, Infinity);
        this.actions.set(clip.name, action);
      }
      this.play('Idle_Breathing', 0);
      this.ready = true;
      onLoaded({ clips: [...this.actions.keys()], scene: this.model });
    }, undefined, error => {
      console.error('Gagal memuat GLB Razka:', error);
      onLoaded({ error });
    });
  }

  play(name, fade = .2) {
    if (!this.mixer || !this.actions.has(name) || this.currentAnimation === name) return;
    const next = this.actions.get(name);
    next.reset().fadeIn(fade).play();
    if (this.activeAction) this.activeAction.fadeOut(fade);
    this.activeAction = next;
    this.currentAnimation = name;
  }

  update(dt, elapsed, movement = 0, running = false, airborne = false) {
    if (!this.ready) return;
    this.mixer.update(dt);
    const desired = movement < .08 ? 'Idle_Breathing' : running ? 'Run_Cycle' : 'Walk_Cycle';
    this.play(desired, .18);
    // A subtle idle head/body motion only supplements the baked clips.
    if (movement < .08 && this.model) {
      const head = this.model.getObjectByName('Head');
      if (head) head.rotation.y = Math.sin(elapsed * .65) * .025;
    }
  }

  setPosition(position) { this.root.position.copy(position); }
  getPosition() { return this.root.position; }
  setRotation(yaw) { this.root.rotation.y = yaw; }
}
