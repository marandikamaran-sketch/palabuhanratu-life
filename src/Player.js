import * as THREE from 'three';

const CELL_W = 128;
const CELL_H = 192;
const COLS = 4;
const ROWS = 6;

function rgba(hex, alpha = 1) {
  const value = hex.replace('#', '');
  const n = parseInt(value, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function shade(hex, amount = -22) {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map(i => parseInt(value.slice(i, i + 2), 16));
  return '#' + channels.map(v => Math.round(THREE.MathUtils.clamp(v + amount, 0, 255)).toString(16).padStart(2, '0')).join('');
}

function drawPath(ctx, points, fill, stroke = '#60473e', lineWidth = 1.0) {
  ctx.beginPath();
  const hasBezier = points.some(point => point.length === 6);
  if (hasBezier) {
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      if (p.length === 6) ctx.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
      else ctx.lineTo(p[0], p[1]);
    }
  } else {
    // Round each polygon corner into a soft painted curve.
    const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const first = midpoint(points[points.length - 1], points[0]);
    ctx.moveTo(first[0], first[1]);
    for (let i = 0; i < points.length; i++) {
      const current = points[i];
      const next = points[(i + 1) % points.length];
      const mid = midpoint(current, next);
      ctx.quadraticCurveTo(current[0], current[1], mid[0], mid[1]);
    }
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

function gradient(ctx, x1, y1, x2, y2, stops) {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  for (const [stop, color] of stops) g.addColorStop(stop, color);
  return g;
}

function drawCharacterFrame(ctx, palette, direction, step, isPlayer) {
  const { skin, shirt, pants, hair, hairStyle, bag } = palette;
  const skinDark = shade(skin, -25);
  const shirtDark = shade(shirt, -35);
  const pantsDark = shade(pants, -30);
  const hairDark = shade(hair, -18);
  const jumping = step === 5;
  const walking = step > 0 && !jumping;
  // Four footfall phases create a continuous left-right walk cycle.
  const stridePose = jumping ? 1 : step === 1 ? -1 : step === 2 ? 0 : step === 3 ? 1 : step === 4 ? 0 : 0;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const gaitBob = jumping ? -3.2 : step === 1 ? 0 : step === 2 ? -1.2 : step === 3 ? 0 : step === 4 ? 1.2 : 0;
  ctx.translate(CELL_W / 2, gaitBob);

  const shadow = ctx.createRadialGradient(0, 181, 3, 0, 181, 30);
  shadow.addColorStop(0, 'rgba(39,42,29,.28)');
  shadow.addColorStop(1, 'rgba(39,42,29,0)');
  ctx.fillStyle = shadow;
  ctx.beginPath(); ctx.ellipse(0, 181, 29, 7, 0, 0, Math.PI * 2); ctx.fill();

  const leg = (side, amount) => {
    ctx.save();
    ctx.translate(side * 8, 132);
    ctx.rotate(amount * .17);
    drawPath(ctx, [
      [-7, 0], [7, 0], [8, 19], [6, 40], [5, 46],
      [0, 49], [-6, 45], [-7, 22]
    ], gradient(ctx, -7, 0, 8, 0, [[0, pantsDark], [.45, pants], [1, shade(pants, 18)]]), '#4b4640', 1.15);
    ctx.strokeStyle = rgba(pantsDark, .65); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-5, 22); ctx.quadraticCurveTo(0, 25, 6, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 42); ctx.quadraticCurveTo(0, 44, 5, 42); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(side * 8 + (walking ? amount * 2 : 0), 177);
    ctx.rotate(amount * .11);
    drawPath(ctx, [
      [-7, -4], [5, -5], [9, 0], [13, 5], [12, 9],
      [5, 11], [-10, 10], [-13, 6], [-11, 1]
    ], gradient(ctx, -8, -3, 8, 8, [[0, '#4d5050'], [.55, '#252a2b'], [1, '#11191b']]), '#2b3030', 1.1);
    ctx.strokeStyle = 'rgba(245,232,205,.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-8, 7); ctx.quadraticCurveTo(1, 10, 10, 6); ctx.stroke();
    ctx.restore();
  };
  leg(-1, stridePose);
  leg(1, -stridePose);

  const arm = (side, swing) => {
    ctx.save();
    ctx.translate(side * 22, 91);
    ctx.rotate(swing * .25 * side);
    drawPath(ctx, [
      [-6, -5], [5, -6], [10, 6], [9, 20], [7, 30],
      [4, 39], [-3, 40], [-8, 34], [-7, 22], [-10, 8]
    ], gradient(ctx, -7, 0, 9, 22, [[0, shirtDark], [.45, shirt], [1, shade(shirt, 12)]]), '#70423c', 1.25);
    drawPath(ctx, [
      [-7, 28], [6, 27], [5, 39], [3, 48], [-2, 51],
      [-7, 48], [-9, 40]
    ], gradient(ctx, -7, 28, 7, 45, [[0, skinDark], [.48, skin], [1, shade(skin, 15)]]), '#765447', 1.0);
    ctx.beginPath(); ctx.ellipse(-3, 51, 5.5, 6.5, -.2, 0, Math.PI * 2);
    ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = '#765447'; ctx.lineWidth = .8; ctx.stroke();
    ctx.restore();
  };
  arm(-1, jumping ? -2.3 : stridePose);

  const shirtFill = gradient(ctx, -25, 73, 26, 142, [
    [0, shade(shirt, 12)], [.28, shirt], [.72, shirt], [1, shirtDark]
  ]);
  drawPath(ctx, [
    [-13, 70], [-23, 75], [-28, 88], [-25, 105],
    [-23, 130], [-18, 140], [-10, 145], [10, 145],
    [19, 140], [24, 126], [26, 104], [26, 88],
    [20, 76], [12, 71], [5, 68], [-5, 68]
  ], shirtFill, '#69423b', 1.6);

  ctx.strokeStyle = rgba(shade(shirt, -45), .7); ctx.lineWidth = 1.35;
  ctx.beginPath(); ctx.moveTo(-18, 91); ctx.quadraticCurveTo(-10, 96, -9, 111); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 94); ctx.quadraticCurveTo(9, 101, 10, 116); ctx.stroke();
  ctx.strokeStyle = rgba('#fff4dc', .28); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-17, 81); ctx.quadraticCurveTo(-7, 75, -1, 77); ctx.stroke();

  ctx.fillStyle = shade(shirt, -8);
  ctx.beginPath(); ctx.moveTo(-8, 69); ctx.quadraticCurveTo(0, 79, 8, 69); ctx.lineTo(4, 84); ctx.quadraticCurveTo(0, 87, -4, 84); ctx.closePath(); ctx.fill();
  if (isPlayer) {
    ctx.strokeStyle = '#f5d17d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(12, 81); ctx.lineTo(17, 130); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,199,.7)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(14, 83); ctx.lineTo(19, 128); ctx.stroke();
  } else if (bag) {
    ctx.strokeStyle = '#74553b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-15, 78); ctx.quadraticCurveTo(-24, 98, -12, 133); ctx.stroke();
    ctx.fillStyle = '#9a744f'; ctx.beginPath(); ctx.ellipse(-10, 127, 8, 11, -.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,230,176,.82)';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 91 + i * 10, 1.2, 0, Math.PI * 2); ctx.fill(); }
  arm(1, jumping ? -2.3 : stridePose);

  if (direction === 2) {
    // True rear view: no face oval or eyes peeking below the hair.
    ctx.fillStyle = skinDark;
    ctx.beginPath(); ctx.roundRect(-6, 65, 12, 16, 5); ctx.fill();
    const backHair = gradient(ctx, -22, 18, 22, 79, [[0, shade(hair, 12)], [.52, hair], [1, hairDark]]);
    ctx.beginPath();
    ctx.moveTo(-20, 49);
    ctx.bezierCurveTo(-27, 22, -15, 13, 0, 15);
    ctx.bezierCurveTo(18, 12, 27, 25, 21, 52);
    ctx.bezierCurveTo(20, 65, 23, 74, 15, 79);
    ctx.bezierCurveTo(6, 84, -7, 82, -17, 76);
    ctx.bezierCurveTo(-24, 69, -20, 58, -20, 49);
    ctx.closePath();
    ctx.fillStyle = backHair; ctx.fill();
    ctx.strokeStyle = rgba(hairDark, .72); ctx.lineWidth = 1.1; ctx.stroke();
    ctx.strokeStyle = rgba('#f5cba5', .2); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, 27); ctx.quadraticCurveTo(1, 19, 13, 29); ctx.stroke();
    if (hairStyle === 'long' || hairStyle === 'ponytail') {
      ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(-17, 50);
      ctx.quadraticCurveTo(-23, 78, -12, 104); ctx.quadraticCurveTo(0, 115, 12, 99);
      ctx.lineTo(17, 55); ctx.closePath(); ctx.fill();
    }
    if (hairStyle === 'hijab') {
      ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(-19, 48);
      ctx.quadraticCurveTo(-27, 76, -20, 99); ctx.quadraticCurveTo(0, 113, 20, 99);
      ctx.quadraticCurveTo(27, 74, 19, 48); ctx.closePath(); ctx.fill();
    }
  } else {
    ctx.fillStyle = skinDark;
    ctx.beginPath(); ctx.roundRect(-7, 59, 14, 20, 5); ctx.fill();
    const faceFill = gradient(ctx, -23, 34, 22, 82, [[0, shade(skin, 16)], [.42, skin], [1, skinDark]]);
    ctx.beginPath(); ctx.ellipse(0, 49, 22, 27, 0, 0, Math.PI * 2);
    ctx.fillStyle = faceFill; ctx.fill();
    ctx.strokeStyle = rgba('#755344', .72); ctx.lineWidth = 1.0; ctx.stroke();
    ctx.fillStyle = skin; ctx.strokeStyle = rgba('#755344', .65); ctx.lineWidth = .8;
    ctx.beginPath(); ctx.ellipse(-21, 51, 4.2, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(21, 51, 4.2, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const sideView = direction === 1 || direction === 3;
    const faceSide = direction === 1 ? 1 : direction === 3 ? -1 : 0;
    if (!sideView) {
      ctx.fillStyle = rgba('#dc8f79', .22);
      ctx.beginPath(); ctx.ellipse(-12, 60, 5.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(12, 60, 5.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      for (const x of [-8, 8]) {
        ctx.fillStyle = '#fff5e9'; ctx.beginPath(); ctx.ellipse(x, 49, 3.7, 4.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#30231e'; ctx.beginPath(); ctx.ellipse(x + .5, 50, 1.8, 2.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 1, 48.5, .9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = hairDark; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 4, 43); ctx.quadraticCurveTo(x, 40, x + 4, 43); ctx.stroke();
      }
      ctx.fillStyle = skinDark; ctx.beginPath(); ctx.ellipse(0, 56, 2, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#824b44'; ctx.lineWidth = 1.35; ctx.beginPath(); ctx.moveTo(-4, 65); ctx.quadraticCurveTo(0, 68, 4, 65); ctx.stroke();
    } else {
      const eyeX = faceSide * 8;
      ctx.fillStyle = '#fff5e9'; ctx.beginPath(); ctx.ellipse(eyeX, 49, 3.7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#30231e'; ctx.beginPath(); ctx.arc(eyeX + faceSide, 50, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(faceSide * 19, 55, 4.8, 3.2, faceSide * .4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#824b44'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(faceSide * 8, 64); ctx.quadraticCurveTo(faceSide * 14, 67, faceSide * 17, 64); ctx.stroke();
    }
    if (hairStyle === 'hijab') {
      ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(-21, 43);
      ctx.bezierCurveTo(-26, 18, -13, 14, 0, 15); ctx.bezierCurveTo(17, 14, 26, 25, 21, 48);
      ctx.lineTo(24, 91); ctx.quadraticCurveTo(12, 106, 0, 92);
      ctx.quadraticCurveTo(-15, 106, -24, 89); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hairDark; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = shade(hair, 12); ctx.beginPath(); ctx.moveTo(-19, 45);
      ctx.quadraticCurveTo(0, 28, 19, 45); ctx.quadraticCurveTo(11, 65, 0, 73);
      ctx.quadraticCurveTo(-12, 66, -19, 45); ctx.fill();
    } else {
      ctx.fillStyle = hair; ctx.beginPath();
      if (hairStyle === 'long' || hairStyle === 'ponytail') {
        ctx.moveTo(-21, 50); ctx.bezierCurveTo(-29, 18, -13, 14, 0, 17);
        ctx.bezierCurveTo(26, 16, 27, 31, 21, 53);
        ctx.lineTo(23, 120); ctx.quadraticCurveTo(17, 136, 10, 117);
        ctx.lineTo(12, 75); ctx.quadraticCurveTo(0, 84, -13, 72);
        ctx.lineTo(-13, 117); ctx.quadraticCurveTo(-23, 130, -24, 108); ctx.closePath();
      } else {
        ctx.moveTo(-22, 50); ctx.bezierCurveTo(-29, 20, -15, 13, -2, 16);
        ctx.bezierCurveTo(19, 11, 29, 27, 22, 47);
        ctx.quadraticCurveTo(18, 56, 10, 52); ctx.quadraticCurveTo(0, 41, -10, 51);
        ctx.quadraticCurveTo(-19, 57, -22, 50); ctx.closePath();
      }
      ctx.fill();
      ctx.strokeStyle = rgba(hairDark, .7); ctx.lineWidth = 1.1; ctx.stroke();
      ctx.strokeStyle = rgba('#f0c39a', .2); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.quadraticCurveTo(-8, 23, 8, 25); ctx.stroke();
      if (hairStyle === 'ponytail' || hairStyle === 'bun') {
        ctx.fillStyle = hair; ctx.beginPath(); ctx.ellipse(0, 75, 8, 20, -.12, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = rgba('#fff1d7', .22); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-13, 78); ctx.quadraticCurveTo(-19, 81, -20, 91); ctx.stroke();
  }
  ctx.restore();
}

export function createCharacterSprite(parent, palette = {}, isPlayer = false) {
  const colors = {
    skin: palette.skin || '#bd8060',
    shirt: palette.shirt || '#d94d42',
    pants: palette.pants || '#168dbb',
    hair: palette.hair || '#28201e',
    hairStyle: palette.hairStyle || 'short',
    bag: palette.bag || false
  };

  const canvas = document.createElement('canvas');
  canvas.width = CELL_W * COLS;
  canvas.height = CELL_H * ROWS;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) throw new Error('Canvas 2D tidak tersedia untuk karakter.');
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      ctx.save();
      ctx.translate(col * CELL_W, row * CELL_H);
      drawCharacterFrame(ctx, colors, col, row, isPlayer);
      ctx.restore();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(1 / COLS, 1 / ROWS);
  texture.offset.set(0, 1 - 1 / ROWS);

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    alphaTest: .035,
    depthTest: true,
    depthWrite: true,
    sizeAttenuation: true
  });
  const sprite = new THREE.Sprite(material);
  sprite.position.y = .99;
  sprite.scale.set(isPlayer ? 1.35 : 1.28, isPlayer ? 1.98 : 1.9, 1);
  sprite.renderOrder = 2;
  parent.add(sprite);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(isPlayer ? .38 : .34, 18),
    new THREE.MeshBasicMaterial({ color: '#39412e', transparent: true, opacity: .22, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .024;
  shadow.scale.set(1, .52, 1);
  parent.add(shadow);

  sprite.userData.setPose = (facingYaw, cameraYaw, moving, running, airborne, time) => {
    const angle = Math.atan2(Math.sin(facingYaw - cameraYaw - Math.PI), Math.cos(facingYaw - cameraYaw - Math.PI));
    const abs = Math.abs(angle);
    let direction = 0;
    if (abs > Math.PI * .75) direction = 2;
    else if (angle > Math.PI * .25) direction = 1;
    else if (angle < -Math.PI * .25) direction = 3;
    const frame = airborne ? 5 : moving ? 1 + (Math.floor(time * (running ? 10.6 : 7.8)) % 4) : 0;
    const rowOffset = 1 - (frame + 1) / ROWS;
    texture.offset.set(direction / COLS, rowOffset);
    sprite.material.rotation = 0;
    sprite.scale.y = (isPlayer ? 1.98 : 1.9) + (airborne ? .035 : moving ? Math.sin(time * (running ? 21 : 15.6)) * .022 : Math.sin(time * 1.8) * .009);
    sprite.position.x = Math.sin(time * (moving ? (running ? 10.6 : 7.8) : .8)) * (moving ? .012 : .004);
    shadow.scale.x = moving ? 1.02 : 1;
    shadow.material.opacity = moving ? .18 : .22;
  };
  sprite.userData.texture = texture;
  sprite.userData.shadow = shadow;
  return sprite;
}

export class PlayerCharacter {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'Player_Razka_2_5D_Sprite';
    this.root.position.set(-12, 0, -7.4);
    this.scene.add(this.root);
    this.ready = true;
    this.currentAnimation = 'Idle_Sprite';
    this.modelHeight = 1.98;
    this.sprite = createCharacterSprite(this.root, {
      skin: '#bd8060',
      shirt: '#dc5145',
      pants: '#168dbb',
      hair: '#28201e',
      hairStyle: 'short',
      bag: false
    }, true);
  }

  update(dt, elapsed, movement = 0, running = false, airborne = false, cameraYaw = 0) {
    if (!this.ready) return;
    const moving = movement > .12;
    this.currentAnimation = airborne ? 'Jump_Sprite' : running && moving ? 'Run_Sprite' : moving ? 'Walk_Sprite' : 'Idle_Sprite';
    this.sprite.userData.setPose(this.root.rotation.y, cameraYaw, moving, running, airborne, elapsed);
    this.sprite.position.y = .99 + (airborne ? .16 : 0);
  }

  setPosition(position) { this.root.position.copy(position); }
  getPosition() { return this.root.position; }
  setRotation(yaw) { this.root.rotation.y = yaw; }
}
