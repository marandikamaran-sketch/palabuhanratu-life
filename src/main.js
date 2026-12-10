import * as THREE from 'three';
import './style.css';
import { buildWorld } from './World.js';
import { PlayerCharacter } from './Player.js';
import { createNPCManager } from './NPCManager.js';
import { SaveManager } from './SaveManager.js';

const $ = id => document.getElementById(id);
const ui = {
  scene: $('scene'), loading: $('loading'), error: $('error-banner'), menu: $('main-menu'), pause: $('pause-menu'),
  prompt: $('interaction-prompt'), promptText: $('interaction-text'), toast: $('toast'), dialog: $('dialog-panel'),
  dialogTitle: $('dialog-title'), dialogBody: $('dialog-body'), dialogActions: $('dialog-actions'),
  money: $('money-value'), stock: $('stock-value'), missionCount: $('mission-count'), missionTitle: $('mission-title'),
  missionDesc: $('mission-description'), missionBar: $('mission-progress-bar'), clock: $('clock-value'), day: $('day-value'),
  location: $('location-name'), continue: $('continue-game')
};

const scene = new THREE.Scene();
scene.background = new THREE.Color('#b8d8e2');
scene.fog = new THREE.FogExp2('#b8d8e2', 0.0048);
const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, .1, 520);
camera.position.set(-12, 2.72, -14.45); camera.lookAt(-12, 1.15, -7.4);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.45));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
ui.scene.appendChild(renderer.domElement);

const hemiLight = new THREE.HemisphereLight(0xdff4ff, 0x82745b, 1.8);
scene.add(hemiLight);
const sun = new THREE.DirectionalLight(0xffe5b5, 2.5);
sun.position.set(-38, 72, -46); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1; sun.shadow.camera.far = 240; sun.shadow.camera.left = -120; sun.shadow.camera.right = 120; sun.shadow.camera.top = 120; sun.shadow.camera.bottom = -120;
sun.shadow.radius = 3; sun.shadow.bias = -0.00012; sun.shadow.normalBias = .035; scene.add(sun);
const fill = new THREE.DirectionalLight(0x8ed2eb, .85); fill.position.set(42, 22, 68); scene.add(fill);
const skyFill = new THREE.DirectionalLight(0xffe9ce, .28); skyFill.position.set(-80, 35, -25); scene.add(skyFill);

const qualityControl = document.getElementById('graphics-quality');
function applyGraphicsQuality(level = 'medium', notify = false) {
  const profiles = { low: { pixelRatio: 1, shadows: 1024, enabled: false, exposure: 1.08 }, medium: { pixelRatio: 1.4, shadows: 1536, enabled: true, exposure: 1.12 }, high: { pixelRatio: 1.75, shadows: 2048, enabled: true, exposure: 1.16 } };
  const profile = profiles[level] || profiles.medium;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatio));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = profile.enabled;
  sun.shadow.mapSize.set(profile.shadows, profile.shadows);
  sun.shadow.camera.updateProjectionMatrix();
  renderer.toneMappingExposure = profile.exposure;
  localStorage.setItem('palabuhanratu-graphics-quality', level);
  if (qualityControl && qualityControl.value !== level) qualityControl.value = level;
  if (notify) toast(`Kualitas grafis: ${level === 'high' ? 'Tinggi' : level === 'low' ? 'Rendah' : 'Sedang'}`);
}
applyGraphicsQuality(localStorage.getItem('palabuhanratu-graphics-quality') || 'medium');
qualityControl?.addEventListener('change', () => applyGraphicsQuality(qualityControl.value, true));

const world = buildWorld(scene);
const player = new PlayerCharacter(scene, result => {
  if (result.fallback) {
    toast('Model GLB belum ditemukan. Karakter cadangan aktif; periksa aset karakter di hosting.');
    console.warn('Diagnostik pemuatan karakter:', result.error?.message || 'Tidak ada detail tambahan.');
  } else {
    toast(`Karakter Razka siap · ${result.clips.length} animasi GLB dimuat`);
  }
});
player.rendererMaxAnisotropy = renderer.capabilities.getMaxAnisotropy();
const npcManager = createNPCManager(scene);
const saveManager = new SaveManager();

const state = {
  money: 25000, stock: 5, sold: 0, day: 1, minutes: 8 * 60,
  player: { x: -12, y: 0, z: -7.4, yaw: 0 },
  active: false, paused: false, dialogOpen: false, lastAutoSave: 0
};

let cameraYaw = 0;
let cameraPitch = .22;
let cameraDistance = 7.2;
let verticalVelocity = 0;
let grounded = true;
let jumpQueued = false;
let interactQueued = false;
let elapsed = 0;
let waveTimer = 0;
let toastTimer = 0;
let closestTarget = null;
let currentTargetLabel = '';
const keys = new Set();
const desiredCamera = new THREE.Vector3();
const cameraTarget = new THREE.Vector3();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const moveDirection = new THREE.Vector3();
const up = new THREE.Vector3(0, 1, 0);
const clock = new THREE.Clock();
let mouseDown = false;
let previousMouse = { x: 0, y: 0 };
let currentInteraction = null;

function formatRupiah(value) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value); }
function updateLighting() {
  const hour = state.minutes / 60;
  const daylight = THREE.MathUtils.clamp(Math.sin(((hour - 6) / 12) * Math.PI) * 1.35, 0, 1);
  const nightSky = new THREE.Color('#102c43');
  const daySky = new THREE.Color('#b8d8e2');
  const sunsetSky = new THREE.Color('#d58d67');
  const sunset = THREE.MathUtils.clamp(1 - Math.abs(hour - 18) / 1.8, 0, 1);
  const sky = nightSky.lerp(daySky, daylight).lerp(sunsetSky, sunset * .62);
  scene.background.copy(sky); scene.fog.color.copy(sky);
  hemiLight.intensity = .55 + daylight * 1.35;
  sun.intensity = .22 + daylight * 2.4;
  sun.color.setRGB(1, .76 + daylight * .16, .58 + daylight * .36);
  sun.position.set(-28 + Math.cos(hour * Math.PI / 12) * 20, 10 + daylight * 40, -18 + Math.sin(hour * Math.PI / 12) * 22);
}
function updateHUD() {
  updateLighting();
  ui.money.textContent = formatRupiah(state.money);
  ui.stock.textContent = `${state.stock} porsi`;
  ui.missionCount.textContent = `Terjual ${state.sold} / 5 porsi`;
  ui.missionBar.style.width = `${Math.min(100, state.sold / 5 * 100)}%`;
  if (state.sold >= 5) {
    ui.missionTitle.textContent = 'Misi selesai: pedagang pantai!';
    ui.missionDesc.textContent = 'Kamu sudah menjual 5 porsi. Teruskan usaha dan kumpulkan uang.';
  }
  const hh = Math.floor(state.minutes / 60) % 24, mm = Math.floor(state.minutes % 60);
  ui.clock.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  ui.day.textContent = String(state.day);
  ui.location.textContent = world.getLocationName(player.root.position.x, player.root.position.z);
}
function toast(message) {
  ui.toast.textContent = message; ui.toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 2600);
}
function showError(message) { ui.error.hidden = false; ui.error.textContent = message; }
function setHudVisible(visible) { document.querySelectorAll('.hud-only').forEach(el => el.classList.toggle('ui-hidden', !visible)); }
function showDialog(title, body, actions = []) {
  state.dialogOpen = true; ui.dialogTitle.textContent = title; ui.dialogBody.textContent = body; ui.dialogActions.replaceChildren();
  for (const action of actions) {
    const button = document.createElement('button'); button.className = action.primary ? 'dialog-action primary' : 'dialog-action';
    button.textContent = action.label; button.addEventListener('click', () => { closeDialog(); action.run?.(); });
    ui.dialogActions.appendChild(button);
  }
  if (!actions.length) {
    const button = document.createElement('button'); button.className = 'dialog-action primary'; button.textContent = 'TUTUP'; button.addEventListener('click', closeDialog); ui.dialogActions.appendChild(button);
  }
  ui.dialog.hidden = false; ui.prompt.hidden = true;
}
function closeDialog() { state.dialogOpen = false; interactQueued = false; ui.dialog.hidden = true; }

function sellBakso(npc) {
  if (state.stock <= 0) { toast('Stok bakso habis. Isi ulang dagangan terlebih dahulu.'); return; }
  const price = 15000;
  state.stock -= 1; state.money += price; state.sold += 1;
  updateHUD();
  const line = npc.nationality === 'en' ? 'Thank you! The fish balls are delicious.' : `Terima kasih, Kang! Baksonya enak.`;
  if (state.sold === 5) toast('Misi pertama selesai! Kamu mendapat reputasi pedagang pantai.');
  saveGame(false);
  // A small floating feedback marker over the customer.
  const marker = makeFloatingText(`+${formatRupiah(price)}`, npc.model.position.clone().add(new THREE.Vector3(0, 2.25, 0)));
  scene.add(marker);
  setTimeout(() => { scene.remove(marker); marker.traverse(o => { if (o.material?.map) o.material.map.dispose(); o.geometry?.dispose?.(); }); }, 1500);
  return `${npc.name} membeli bakso ikan · +${formatRupiah(price)}. ${line}`;
}
function makeFloatingText(text, position) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext('2d'); ctx.fillStyle = '#133d33'; ctx.font = 'bold 54px Arial'; ctx.textAlign = 'center'; ctx.fillText(text, 256, 78);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true })); sprite.position.copy(position); sprite.scale.set(2.6, .65, 1); return sprite;
}

function interactWithNPC(npc) {
  const greeting = npc.nationality === 'en'
    ? `Hello! I'm ${npc.name}. ${npc.role === 'Wisatawan mancanegara' ? 'This beach is beautiful. I am enjoying the sea breeze.' : 'Nice weather by the beach today!'}`
    : `Wilujeng siang, Kang. Saya ${npc.name}. ${npc.role}. Ramai juga pantai hari ini.`;
  const options = [];
  if (npc.customer) {
    options.push({ label: state.stock > 0 ? 'Jual bakso ikan · Rp15.000' : 'Stok bakso habis', primary: true, run: () => {
      if (state.stock <= 0) { toast('Stok bakso habis.'); return; }
      const response = sellBakso(npc);
      if (response) toast(response);
    }});
  }
  options.push({ label: npc.nationality === 'en' ? 'Ask about the beach' : 'Tanya keadaan pantai', run: () => toast(npc.nationality === 'en' ? 'The waves are strong today. Please swim only in safe areas.' : 'Ombak sedang cukup besar. Kalau berenang, tetap di area aman ya.') });
  options.push({ label: 'Pamitan', run: () => toast('Percakapan selesai.') });
  showDialog(npc.name, greeting, options);
}

function interactWithPoint(point) {
  if (point.type === 'home') {
    showDialog('Rumah Razka', 'Rumah bilik sederhana di dekat kawasan pantai. Di sini kamu bisa beristirahat dan menyimpan progres permainan.', [
      { label: 'Istirahat sampai pagi', primary: true, run: () => { state.day += 1; state.minutes = 6 * 60; updateHUD(); toast('Kamu beristirahat. Hari baru dimulai.'); } },
      { label: 'Simpan permainan', run: () => saveGame(true) }
    ]);
  } else if (point.type === 'cart') {
    showDialog('Gerobak Bakso Ikan', `Persediaan saat ini ${state.stock} porsi. Harga jual standar Rp15.000 per porsi.`, [
      { label: 'Beli bahan bakso · Rp30.000 (10 porsi)', primary: true, run: () => {
        if (state.money < 30000) { toast('Uang belum cukup untuk membeli bahan bakso.'); return; }
        state.money -= 30000; state.stock += 10; updateHUD(); toast('Stok bertambah 10 porsi.'); saveGame(false);
      } },
      { label: 'Periksa dagangan', run: () => toast(`Stok tersedia: ${state.stock} porsi.`) }
    ]);
  } else if (point.type === 'warung') {
    showDialog('Warung Pantai', 'Warung sederhana di tepi Pantai Palabuhanratu. Pilih makanan atau minuman untuk mengisi tenaga.', [
      { label: 'Kopi hitam · Rp5.000', primary: true, run: () => { if (state.money < 5000) return toast('Uang belum cukup.'); state.money -= 5000; updateHUD(); toast('Kopi hitam hangat. Tenaga terasa pulih.'); saveGame(false); } },
      { label: 'Mi instan · Rp8.000', run: () => { if (state.money < 8000) return toast('Uang belum cukup.'); state.money -= 8000; updateHUD(); toast('Kamu menikmati mi instan di warung.'); saveGame(false); } }
    ]);
  } else if (point.type === 'market') {
    showDialog('Pasar Pesisir', 'Pasar kecil tempat warga membeli kebutuhan sehari-hari dan bahan dagangan.', [
      { label: 'Beli bahan bakso · Rp30.000', primary: true, run: () => { if (state.money < 30000) return toast('Uang belum cukup.'); state.money -= 30000; state.stock += 10; updateHUD(); toast('Kamu mendapatkan 10 porsi stok bakso.'); saveGame(false); } },
      { label: 'Lihat-lihat pasar', run: () => toast('Pedagang mulai menata sayur, ikan, dan kebutuhan rumah tangga.') }
    ]);
  }
}

function getNearestInteractable() {
  const p = player.root.position;
  const npcNear = npcManager.getNearby(p, 2.65);
  let best = npcNear ? { kind: 'npc', target: npcNear.npc, distance: npcNear.distance, label: `Bicara dengan ${npcNear.npc.name}` } : null;
  for (const point of world.interactionPoints) {
    const dist = p.distanceTo(point.position);
    if (dist < point.radius && (!best || dist < best.distance)) best = { kind: 'point', target: point, distance: dist, label: ({ home: 'Masuk / gunakan rumah', cart: 'Periksa gerobak bakso', warung: 'Masuk warung pantai', market: 'Kunjungi pasar pesisir' })[point.type] || 'Berinteraksi' };
  }
  return best;
}

function saveSnapshot() {
  const p = player.root.position;
  return {
    money: state.money, stock: state.stock, sold: state.sold, day: state.day, minutes: state.minutes,
    player: { x: p.x, y: p.y, z: p.z, yaw: player.root.rotation.y }, camera: { yaw: cameraYaw, pitch: cameraPitch, distance: cameraDistance }
  };
}
async function saveGame(showMessage = true) {
  try {
    const record = await saveManager.save(saveSnapshot());
    if (showMessage) toast(`Permainan tersimpan · ${new Date(record.savedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`);
    return record;
  } catch (error) { console.error(error); toast('Gagal menyimpan permainan.'); return null; }
}
async function loadGameData(record) {
  if (!record?.data) throw new Error('Data save kosong atau tidak valid.');
  const d = record.data;
  state.money = Number(d.money ?? 25000); state.stock = Number(d.stock ?? 5); state.sold = Number(d.sold ?? 0);
  state.day = Number(d.day ?? 1); state.minutes = Number(d.minutes ?? 480);
  const p = d.player || { x: -12, y: 0, z: -7.4, yaw: 0 };
  player.setPosition(new THREE.Vector3(p.x ?? -12, p.y ?? 0, p.z ?? -7.4)); player.setRotation(p.yaw ?? 0);
  if (d.camera) { cameraYaw = d.camera.yaw ?? 0; cameraPitch = d.camera.pitch ?? .22; cameraDistance = d.camera.distance ?? 7.2; }
  updateHUD();
  beginPlay();
  toast('Save berhasil dimuat. Selamat bermain kembali!');
}
async function updateContinueState() {
  try { ui.continue.disabled = !(await saveManager.hasSave('autosave')); }
  catch { ui.continue.disabled = !localStorage.getItem('palabuhanratu-save-autosave'); }
}
function beginPlay() {
  state.active = true; state.paused = false; state.dialogOpen = false;
  ui.menu.classList.add('screen-hidden'); ui.pause.hidden = true; ui.dialog.hidden = true;
  setHudVisible(true); renderer.domElement.focus(); updateHUD();
}
function pauseGame() {
  if (!state.active || state.paused || state.dialogOpen) return;
  state.paused = true; ui.pause.hidden = false;
}
function resumeGame() { state.paused = false; ui.pause.hidden = true; }

$('new-game').addEventListener('click', () => {
  state.money = 25000; state.stock = 5; state.sold = 0; state.day = 1; state.minutes = 480;
  player.setPosition(new THREE.Vector3(-12, 0, -7.4)); player.setRotation(0);
  cameraYaw = 0; cameraPitch = .22; cameraDistance = 7.2; updateHUD(); beginPlay(); toast('Hari pertama dimulai. Temui pengunjung pantai untuk menjual bakso ikan.');
  saveGame(false);
});
$('continue-game').addEventListener('click', async () => {
  try { const record = await saveManager.load('autosave'); if (!record) return toast('Belum ada save yang tersimpan.'); await loadGameData(record); }
  catch (error) { toast(error.message || 'Save tidak dapat dibuka.'); }
});
$('load-save').addEventListener('click', () => $('save-file').click());
$('save-file').addEventListener('change', async event => {
  const file = event.target.files?.[0]; if (!file) return;
  try { const record = await saveManager.importFile(file); await loadGameData(record); toast('Save dari komputer berhasil dimuat.'); }
  catch (error) { toast(`Gagal memuat save: ${error.message}`); }
  event.target.value = '';
});
$('pause-button').addEventListener('click', pauseGame);
$('resume-game').addEventListener('click', resumeGame);
$('dialog-close').addEventListener('click', closeDialog);
$('save-game').addEventListener('click', () => saveGame(true));
$('export-save').addEventListener('click', async () => {
  const record = await saveGame(false);
  if (record) { saveManager.exportRecord(record); toast('File save JSON diunduh ke komputer.'); }
});
$('back-main-menu').addEventListener('click', async () => {
  await saveGame(false); state.active = false; state.paused = false; ui.pause.hidden = true; ui.menu.classList.remove('screen-hidden'); setHudVisible(false); updateContinueState();
});

window.addEventListener('keydown', event => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  keys.add(event.code);
  if (event.code === 'Space' && !event.repeat) jumpQueued = true;
  if (event.code === 'KeyE' && !event.repeat) interactQueued = true;
  if (event.code === 'Escape') {
    if (state.dialogOpen) closeDialog(); else if (state.paused) resumeGame(); else pauseGame();
  }
});
window.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', () => { keys.clear(); mouseDown = false; previousPadButtons.clear(); });
renderer.domElement.addEventListener('pointerdown', event => {
  if (event.button !== 0 && event.button !== 2) return;
  mouseDown = true; previousMouse.x = event.clientX; previousMouse.y = event.clientY;
  renderer.domElement.setPointerCapture?.(event.pointerId);
});
renderer.domElement.addEventListener('pointerup', () => { mouseDown = false; });
renderer.domElement.addEventListener('pointercancel', () => { mouseDown = false; });
renderer.domElement.addEventListener('pointermove', event => {
  if (!mouseDown || !state.active || state.paused || state.dialogOpen) return;
  const dx = event.clientX - previousMouse.x, dy = event.clientY - previousMouse.y;
  previousMouse.x = event.clientX; previousMouse.y = event.clientY;
  cameraYaw -= dx * .0045; cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * .0035, -.08, .72);
});
renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
renderer.domElement.addEventListener('wheel', event => { cameraDistance = THREE.MathUtils.clamp(cameraDistance + Math.sign(event.deltaY) * .55, 4.2, 12); }, { passive: true });

const previousPadButtons = new Map();
function buttonPressedEdge(pad, index) {
  const key = `${pad.index}:${index}`;
  const pressed = !!pad.buttons?.[index]?.pressed;
  const previous = previousPadButtons.get(key) || false;
  previousPadButtons.set(key, pressed);
  return pressed && !previous;
}
function getGamepadInput() {
  let x = 0, y = 0, lookX = 0, lookY = 0, run = false;
  const pads = navigator.getGamepads?.() || [];
  for (const pad of pads) {
    if (!pad?.connected) continue;
    x = pad.axes?.[0] || 0;
    y = pad.axes?.[1] || 0;
    lookX = pad.axes?.[2] || 0;
    lookY = pad.axes?.[3] || 0;
    // Radial dead-zone avoids drift, while preserving gradual analog control.
    const magnitude = Math.hypot(x, y);
    if (magnitude < .17) { x = 0; y = 0; }
    else if (magnitude > .17) { const scale = Math.min(1, (magnitude - .17) / .83) / magnitude; x *= scale; y *= scale; }
    const lookMagnitude = Math.hypot(lookX, lookY);
    if (lookMagnitude < .2) { lookX = 0; lookY = 0; }
    else { const scale = Math.min(1, (lookMagnitude - .2) / .8) / lookMagnitude; lookX *= scale; lookY *= scale; }
    // Standard XInput layout: A = jump, X = interact, left bumper = sprint.
    if (buttonPressedEdge(pad, 0)) jumpQueued = true;
    if (buttonPressedEdge(pad, 2)) interactQueued = true;
    if (buttonPressedEdge(pad, 1) && state.dialogOpen) closeDialog();
    run = !!pad.buttons?.[4]?.pressed || !!pad.buttons?.[5]?.pressed || (pad.buttons?.[7]?.value || 0) > .6;
    break;
  }
  return { x, y, lookX, lookY, run };
}
function getMoveInput() {
  // Keyboard layout is camera-relative: A/Left = left, D/Right = right.
  let x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  let y = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const pad = getGamepadInput();
  x += pad.x; y -= pad.y;
  const length = Math.hypot(x, y);
  if (length > 1) { x /= length; y /= length; }
  return { x, y, lookX: pad.lookX, lookY: pad.lookY, run: keys.has('ShiftLeft') || keys.has('ShiftRight') || pad.run };
}

function updatePlayer(dt) {
  const input = getMoveInput();
  cameraYaw -= input.lookX * dt * 2.6;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch + input.lookY * dt * 1.9, -.08, .72);
  forward.set(Math.sin(cameraYaw), 0, Math.cos(cameraYaw)).normalize();
  right.set(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw)).normalize();
  moveDirection.set(0, 0, 0).addScaledVector(forward, input.y).addScaledVector(right, input.x);
  const moving = moveDirection.lengthSq() > .001;
  if (moving) moveDirection.normalize();
  const speed = input.run ? 5.8 : 3.15;
  const actualSpeed = moving ? speed * Math.min(1, Math.hypot(input.x, input.y)) : 0;
  const nextX = player.root.position.x + moveDirection.x * actualSpeed * dt;
  const nextZ = player.root.position.z + moveDirection.z * actualSpeed * dt;
  if (world.isWalkable(nextX, player.root.position.z)) player.root.position.x = nextX;
  if (world.isWalkable(player.root.position.x, nextZ)) player.root.position.z = nextZ;
  if (moving) player.setRotation(Math.atan2(moveDirection.x, moveDirection.z));

  if (jumpQueued && grounded) { verticalVelocity = 5.2; grounded = false; }
  jumpQueued = false;
  if (!grounded) {
    verticalVelocity -= 13.5 * dt; player.root.position.y += verticalVelocity * dt;
    if (player.root.position.y <= 0) { player.root.position.y = 0; verticalVelocity = 0; grounded = true; }
  }
  player.update(dt, elapsed, actualSpeed, input.run && moving, !grounded);
}

function updateCamera(dt) {
  const p = player.root.position;
  cameraTarget.set(p.x, p.y + 1.15, p.z);
  const horizontal = Math.cos(cameraPitch) * cameraDistance;
  desiredCamera.set(p.x - Math.sin(cameraYaw) * horizontal, p.y + 1.15 + Math.sin(cameraPitch) * cameraDistance, p.z - Math.cos(cameraYaw) * horizontal);
  const safeCamera = world.resolveCamera ? world.resolveCamera(cameraTarget, desiredCamera) : desiredCamera;
  camera.position.lerp(safeCamera, 1 - Math.exp(-8.5 * dt));
  camera.lookAt(cameraTarget);
}

function updateInteraction() {
  if (!state.active || state.paused || state.dialogOpen) { ui.prompt.hidden = true; return; }
  closestTarget = getNearestInteractable();
  if (closestTarget) {
    ui.prompt.hidden = false; ui.promptText.textContent = closestTarget.label;
  } else ui.prompt.hidden = true;
  if (interactQueued) {
    interactQueued = false;
    if (closestTarget) {
      if (closestTarget.kind === 'npc') interactWithNPC(closestTarget.target);
      else interactWithPoint(closestTarget.target);
    }
  }
}
let hudAccumulator = 0;
function updateTime(dt) {
  state.minutes += dt * 1.6;
  if (state.minutes >= 1440) { state.minutes -= 1440; state.day += 1; }
  hudAccumulator += dt;
  if (hudAccumulator >= .25) { updateHUD(); hudAccumulator = 0; }
}

let frameCount = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), .04);
  if (state.active && !state.paused && !state.dialogOpen) {
    elapsed += dt;
    updatePlayer(dt);
    updateCamera(dt);
    npcManager.update(dt, elapsed, player.root.position);
    updateInteraction();
    updateTime(dt);
    waveTimer += dt;
    if (waveTimer > .08) { world.updateWaves(elapsed); waveTimer = 0; }
    if (elapsed - state.lastAutoSave > 90) { state.lastAutoSave = elapsed; saveGame(false); }
  } else {
    updateCamera(dt * .35);
  }
  frameCount++;
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight); applyGraphicsQuality(localStorage.getItem('palabuhanratu-graphics-quality') || 'medium');
});

async function initialize() {
  try {
    await updateContinueState();
    updateHUD();
    const min = 500;
    setTimeout(() => { ui.loading.classList.add('loading-done'); setTimeout(() => ui.loading.remove(), 450); }, min);
    setHudVisible(false);
    animate();
  } catch (error) {
    console.error(error); showError(`Game gagal dimulai: ${error.message}`); ui.loading.classList.add('loading-done');
  }
}
initialize();
