// Painting the orangery. One scene, drawn twice: the left panel with no
// variants, the right panel with every difference of the evening applied.
// Everything is procedural canvas work — gradients, arcs and leaves — so the
// two pictures are identical except exactly where a variant key says so.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len - 3, 0);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function flower(ctx, x, y, r, petal, centre) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.4, petal, a);
  }
  circle(ctx, x, y, r * 0.42, centre);
}

function pot(ctx, x, y, w, h, body, rim) {
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w * 0.36, y + h);
  ctx.lineTo(x - w * 0.36, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = rim;
  ctx.fillRect(x - w / 2 - 3, y - 7, w + 6, 9);
}

function sprig(ctx, x, y, scale, pal, rand) {
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.38 + (rand() - 0.5) * 0.2;
    leaf(ctx, x, y, (34 + rand() * 26) * scale, a, i % 2 ? pal.leaf : pal.leafLight);
  }
}

function paintSky(ctx, pal, v, levelId) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, pal.skyTop);
  g.addColorStop(0.55, pal.skyMid);
  g.addColorStop(1, pal.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 600, 480);

  const rand = seeded(4177);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 600, y = rand() * 240, r = 0.7 + rand() * 1.5;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    circle(ctx, x, y, r, '#fff6dd');
  }
  ctx.globalAlpha = 1;
  if (v.has('starExtra')) {
    ctx.save();
    ctx.translate(392, 56);
    ctx.fillStyle = '#fff2c4';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, rr = i % 2 ? 3 : 11;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // The moon, top right. Dusk starts as a crescent; midnight gains a crater.
  const glow = ctx.createRadialGradient(512, 64, 8, 512, 64, 74);
  glow.addColorStop(0, 'rgba(255,240,200,0.5)');
  glow.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(430, -10, 164, 150);
  circle(ctx, 512, 64, 27, '#f7e8bd');
  circle(ctx, 503, 55, 5, 'rgba(205,180,130,0.55)');
  circle(ctx, 521, 76, 4, 'rgba(205,180,130,0.5)');
  if (v.has('moonCrater')) circle(ctx, 520, 52, 6.5, 'rgba(180,150,105,0.85)');
  if (levelId === 'dusk' && !v.has('moonFull')) {
    circle(ctx, 527, 56, 24, pal.skyTop);
  }

  // Distant rooftops and a far hill through the glass.
  ctx.fillStyle = 'rgba(18,30,40,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(140, 252, 300, 292);
  ctx.quadraticCurveTo(460, 330, 600, 278);
  ctx.lineTo(600, 480);
  ctx.lineTo(0, 480);
  ctx.closePath();
  ctx.fill();
}

function paintGlasshouse(ctx, pal) {
  // Arched panes: three tall arches with mullions, catching a sheen.
  ctx.fillStyle = pal.glass;
  ctx.fillRect(0, 0, 600, 392);
  ctx.strokeStyle = pal.frame;
  ctx.lineWidth = 7;
  for (const cx of [100, 300, 500]) {
    ctx.beginPath();
    ctx.moveTo(cx - 96, 392);
    ctx.lineTo(cx - 96, 120);
    ctx.arc(cx, 120, 96, Math.PI, 0);
    ctx.lineTo(cx + 96, 392);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, 26);
    ctx.lineTo(cx, 392);
    ctx.moveTo(cx - 96, 210);
    ctx.lineTo(cx + 96, 210);
    ctx.moveTo(cx - 96, 300);
    ctx.lineTo(cx + 96, 300);
    ctx.stroke();
    ctx.lineWidth = 7;
  }
  ctx.fillStyle = pal.frame;
  ctx.fillRect(0, 388, 600, 10);
  // A diagonal sheen on the middle pane.
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(250, 392);
  ctx.lineTo(360, 60);
  ctx.lineTo(420, 60);
  ctx.lineTo(320, 392);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintFestoon(ctx, pal, v) {
  // String lights sagging across the top; bulbs at known spots.
  const bulbs = [];
  for (let i = 0; i <= 10; i++) {
    const x = 34 + i * 53.2;
    const y = 52 + Math.sin((i / 10) * Math.PI) * 26 + (i % 2) * 4;
    bulbs.push([x, y]);
  }
  // Anchor the two difference bulbs exactly where scenes.js promises.
  bulbs[1] = [92, 74];
  bulbs[3] = [208, 66];
  ctx.strokeStyle = 'rgba(20,14,8,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 40);
  for (const [x, y] of bulbs) ctx.lineTo(x, y - 7);
  ctx.lineTo(592, 40);
  ctx.stroke();
  bulbs.forEach(([x, y], i) => {
    if (i === 1 && v.has('bulbMissing')) return;
    const colour = i === 3 && v.has('bulbColour') ? '#7fd4ff' : (i % 3 === 0 ? '#ffb45e' : '#ffd98a');
    const halo = ctx.createRadialGradient(x, y, 1, x, y, 20);
    halo.addColorStop(0, 'rgba(255,215,140,0.55)');
    halo.addColorStop(1, 'rgba(255,215,140,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 20, y - 20, 40, 40);
    circle(ctx, x, y, 6, colour);
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(x - 2.5, y - 11, 5, 6);
  });
}

function lantern(ctx, x, y, lit, pal) {
  ctx.strokeStyle = 'rgba(20,14,8,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 58);
  ctx.lineTo(x, y - 20);
  ctx.stroke();
  if (lit) {
    const halo = ctx.createRadialGradient(x, y, 2, x, y, 52);
    halo.addColorStop(0, 'rgba(255,205,120,0.6)');
    halo.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 52, y - 52, 104, 104);
  }
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 20);
  ctx.lineTo(x + 15, y - 20);
  ctx.lineTo(x + 9, y - 30);
  ctx.lineTo(x - 9, y - 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? pal.glow : '#5a6670';
  ctx.fillRect(x - 12, y - 19, 24, 34);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 12, y - 19, 24, 34);
  ctx.beginPath();
  ctx.moveTo(x, y - 19);
  ctx.lineTo(x, y + 15);
  ctx.stroke();
  if (lit) ellipse(ctx, x, y + 2, 4.5, 8, '#ff9d45');
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x - 14, y + 15, 28, 5);
}

function butterfly(ctx, x, y, colour) {
  ellipse(ctx, x - 11, y - 7, 13, 8, colour, -0.6);
  ellipse(ctx, x + 11, y - 7, 13, 8, colour, 0.6);
  ellipse(ctx, x - 9, y + 7, 10, 6.5, colour, 0.5);
  ellipse(ctx, x + 9, y + 7, 10, 6.5, colour, -0.5);
  ellipse(ctx, x, y, 3.4, 11, '#2c2118');
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y - 10);
  ctx.quadraticCurveTo(x - 8, y - 20, x - 13, y - 21);
  ctx.moveTo(x, y - 10);
  ctx.quadraticCurveTo(x + 8, y - 20, x + 13, y - 21);
  ctx.stroke();
  circle(ctx, x - 12, y - 7, 2.6, '#fff3d6');
  circle(ctx, x + 12, y - 7, 2.6, '#fff3d6');
}

function paintWallThings(ctx, pal, v) {
  // Clock, left of the plaque.
  circle(ctx, 208, 168, 33, '#241a10');
  circle(ctx, 208, 168, 28, '#f3e9cf');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 208 + Math.sin(a) * 23, 168 - Math.cos(a) * 23, i % 3 === 0 ? 2.4 : 1.3, '#5a4632');
  }
  const hourA = v.has('clockHands') ? (9.33 / 12) * Math.PI * 2 : (7.08 / 12) * Math.PI * 2;
  const minA = v.has('clockHands') ? (20 / 60) * Math.PI * 2 : (5 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#2c2118';
  ctx.lineCap = 'round';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(208, 168);
  ctx.lineTo(208 + Math.sin(hourA) * 15, 168 - Math.cos(hourA) * 15);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(208, 168);
  ctx.lineTo(208 + Math.sin(minA) * 22, 168 - Math.cos(minA) * 22);
  ctx.stroke();
  if (!v.has('clockSecond')) {
    ctx.strokeStyle = '#c2503c';
    ctx.lineWidth = 1.6;
    const secA = (38 / 60) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(208, 168);
    ctx.lineTo(208 + Math.sin(secA) * 24, 168 - Math.cos(secA) * 24);
    ctx.stroke();
  }
  circle(ctx, 208, 168, 3, '#2c2118');

  // The painted plaque over the table.
  ctx.fillStyle = '#2e4a3a';
  ctx.beginPath();
  ctx.roundRect(222, 178, 156, 36, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#f3e9cf';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(v.has('signLetter') ? 'ORANGRY' : 'ORANGERY', 300, 197);

  // Shelves of pots, right wall. One pot wears a stripe (sometimes).
  for (const shelfY of [252, 322]) {
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(462, shelfY, 128, 8);
    ctx.fillRect(470, shelfY + 8, 7, 16);
    ctx.fillRect(574, shelfY + 8, 7, 16);
  }
  const rand = seeded(99);
  const shelfPots = [[488, 252], [528, 252], [566, 252], [492, 322], [540, 322]];
  shelfPots.forEach(([x, y], i) => {
    sprig(ctx, x, y - 26, 0.62, pal, rand);
    pot(ctx, x, y - 26, 34, 26, i % 2 ? '#9a5a3c' : '#7a6a4a', '#5f3d28');
    if (x === 528 && !v.has('shelfPotStripe')) {
      ctx.fillStyle = '#f3e9cf';
      ctx.fillRect(x - 14, y - 16, 28, 5);
    }
  });
  // The striped difference pot sits a touch higher than its neighbours'
  // centres, at the promised spot.
  if (!v.has('shelfPotStripe')) { /* stripe drawn above at 528,236 */ }

  // Hanging basket, left.
  ctx.strokeStyle = 'rgba(20,14,8,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 118);
  ctx.lineTo(76, 182);
  ctx.moveTo(96, 118);
  ctx.lineTo(116, 182);
  ctx.stroke();
  sprig(ctx, 96, 186, 0.9, pal, seeded(7));
  for (let i = 0; i < 5; i++) {
    leaf(ctx, 74 + i * 11, 196, 30, Math.PI / 2 + (i - 2) * 0.35, pal.leafDark);
  }
  pot(ctx, 96, 188, 52, 30, v.has('hangingPot') ? '#3e6b8a' : '#a8542f', '#5f3d28');
}

function paintFloor(ctx, pal, v) {
  ctx.fillStyle = pal.floor;
  ctx.fillRect(0, 398, 600, 82);
  ctx.strokeStyle = pal.floorLine;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 75 - 40, 480);
    ctx.lineTo(i * 75 + 30, 398);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 428);
  ctx.lineTo(600, 428);
  ctx.moveTo(0, 456);
  ctx.lineTo(600, 456);
  ctx.stroke();
  // The rug with its medallions.
  ellipse(ctx, 300, 442, 196, 34, '#7a3b3b');
  ellipse(ctx, 300, 442, 178, 28, '#8f4a42');
  ellipse(ctx, 300, 442, 150, 21, '#7a3b3b');
  for (const dx of [-120, -60, 0, 60, 120]) {
    if (dx === 0 && v.has('rugDot')) continue;
    ctx.save();
    ctx.translate(300 + dx, 442);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#e8c98a';
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }
}

function paintPlants(ctx, pal, v) {
  // Monstera, left foreground.
  const rand = seeded(31);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 74 + rand() * 46;
    const x = 112 + Math.cos(a) * len * 0.55;
    const y = 372 + Math.sin(a) * len * 0.55;
    ctx.strokeStyle = pal.leafDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(112, 400);
    ctx.quadraticCurveTo(112, 372, x, y);
    ctx.stroke();
    leaf(ctx, x, y, 52, a + 0.5, i % 2 ? pal.leaf : pal.leafLight);
  }
  if (v.has('monsteraHole')) {
    circle(ctx, 112, 300, 9, pal.wall);
    circle(ctx, 112, 300, 9, 'rgba(0,0,0,0)');
  }
  pot(ctx, 112, 398, 66, 46, '#8a4f30', '#5f3d28');

  // Fern, right foreground.
  const fronds = v.has('fernFrond') ? 11 : 9;
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI / 2 + (i - (fronds - 1) / 2) * 0.3;
    ctx.strokeStyle = i % 2 ? pal.leaf : pal.leafLight;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(528, 392);
    ctx.quadraticCurveTo(
      528 + Math.cos(a) * 44, 392 + Math.sin(a) * 58,
      528 + Math.cos(a) * 74, 392 + Math.sin(a) * 62 + 26,
    );
    ctx.stroke();
    for (let j = 1; j <= 4; j++) {
      const t = j / 5;
      leaf(ctx, 528 + Math.cos(a) * 70 * t, 392 + Math.sin(a) * 60 * t + 18 * t * t, 20 - j * 2.4, a + 0.9, pal.leafLight);
    }
  }
  pot(ctx, 528, 392, 58, 42, '#6b7a4a', '#47542f');

  // Vines trailing from the arches.
  const vr = seeded(1234);
  for (const vx of [36, 196, 404, 568]) {
    ctx.strokeStyle = pal.leafDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(vx, 0);
    ctx.quadraticCurveTo(vx + 14, 90, vx - 6, 168);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      leaf(ctx, vx + (vr() - 0.5) * 22, 24 + i * 26, 26, vr() * Math.PI, i % 2 ? pal.leaf : pal.leafLight);
    }
  }
}

function paintLadder(ctx, pal, v) {
  ctx.strokeStyle = '#6b4a2e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(40, 446);
  ctx.lineTo(66, 238);
  ctx.moveTo(88, 446);
  ctx.lineTo(104, 238);
  ctx.stroke();
  ctx.lineWidth = 4.5;
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    ctx.beginPath();
    ctx.moveTo(44 + t * 24, 420 - t * 168);
    ctx.lineTo(90 + t * 12, 420 - t * 168);
    ctx.stroke();
  }
  if (v.has('ladderPlant')) {
    sprig(ctx, 62, 322, 0.66, pal, seeded(55));
    pot(ctx, 62, 322, 34, 24, '#3e6b8a', '#2c4a61');
  } else {
    // A folded cloth over a rung instead.
    ctx.fillStyle = '#c9b18a';
    ctx.beginPath();
    ctx.roundRect(48, 316, 30, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#a8542f';
    ctx.fillRect(48, 326, 30, 5);
  }
}

function paintTable(ctx, pal, v) {
  // Table top and legs.
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(228, 348, 216, 12);
  ctx.fillRect(240, 360, 10, 84);
  ctx.fillRect(422, 360, 10, 84);
  ctx.fillStyle = '#5d422a';
  ctx.fillRect(228, 348, 216, 4);
  // Runner cloth.
  ctx.fillStyle = '#e5d3a8';
  ctx.beginPath();
  ctx.moveTo(252, 348);
  ctx.lineTo(420, 348);
  ctx.lineTo(408, 376);
  ctx.lineTo(264, 376);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b0563a';
  ctx.fillRect(264, 368, 144, 4);

  // Vase of blooms, centre.
  ctx.strokeStyle = pal.leafDark;
  ctx.lineWidth = 2.6;
  const blooms = v.has('flowerCount')
    ? [[306, 262], [332, 248], [358, 262], [319, 282], [346, 282], [332, 292]]
    : [[306, 262], [332, 248], [358, 262], [319, 282], [346, 282]];
  for (const [x, y] of blooms) {
    ctx.beginPath();
    ctx.moveTo(332, 330);
    ctx.quadraticCurveTo(332, 300, x, y + 8);
    ctx.stroke();
    leaf(ctx, (332 + x) / 2, (330 + y) / 2, 22, x < 332 ? Math.PI - 0.6 : 0.6, pal.leaf);
  }
  const petal = v.has('vaseFlowers') ? '#f2c14e' : '#e87a9a';
  blooms.forEach(([x, y], i) => flower(ctx, x, y, 15, i % 2 ? petal : '#f3e9cf', '#c2503c'));
  ctx.fillStyle = '#3e6b8a';
  ctx.beginPath();
  ctx.moveTo(318, 348);
  ctx.quadraticCurveTo(314, 318, 326, 308);
  ctx.lineTo(338, 308);
  ctx.quadraticCurveTo(350, 318, 346, 348);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(322, 314, 5, 30);

  // Teapot with (usually) steam.
  if (!v.has('steamGone')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const dx of [-7, 6]) {
      ctx.beginPath();
      ctx.moveTo(272 + dx, 300);
      ctx.bezierCurveTo(264 + dx, 288, 280 + dx, 282, 272 + dx, 268);
      ctx.stroke();
    }
  }
  ellipse(ctx, 272, 330, 27, 19, '#b0563a');
  ctx.fillStyle = '#b0563a';
  ctx.beginPath();
  ctx.moveTo(248, 324);
  ctx.lineTo(230, 310);
  ctx.lineTo(236, 306);
  ctx.lineTo(252, 316);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a3f28';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(300, 328, 12, -1.1, 1.1);
  ctx.stroke();
  circle(ctx, 272, 310, 6, '#8a3f28');
  ellipse(ctx, 272, 349, 30, 4.5, '#e5d3a8');

  // A cup beside the books; its colour and handle are fickle.
  const cupX = 368, cupY = 340;
  ctx.fillStyle = v.has('cupColour') ? '#7a4a8a' : '#3e7d6b';
  ctx.beginPath();
  ctx.roundRect(cupX - 15, cupY - 8, 30, 16, 4);
  ctx.fill();
  ctx.strokeStyle = v.has('cupColour') ? '#7a4a8a' : '#3e7d6b';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  if (v.has('cupHandle')) ctx.arc(cupX - 19, cupY, 7, Math.PI * 0.5, Math.PI * 1.5);
  else ctx.arc(cupX + 19, cupY, 7, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  ellipse(ctx, cupX, cupY + 10, 20, 3.6, '#e5d3a8');

  // Stack of books at the table's right end.
  const books = [
    { y: 336, w: 52, c: '#5a6b3a' },
    { y: 324, w: 46, c: v.has('bookSpine') ? '#a83a32' : '#2e6b7a' },
    { y: 313, w: 40, c: '#7a4a6b' },
  ];
  for (const b of books) {
    ctx.fillStyle = b.c;
    ctx.beginPath();
    ctx.roundRect(404 - b.w / 2, b.y, b.w, 11, 2);
    ctx.fill();
    ctx.fillStyle = '#f3e9cf';
    ctx.fillRect(404 - b.w / 2 + 4, b.y + 2, b.w - 8, 3);
  }
  if (!v.has('bookLine')) {
    ctx.fillStyle = '#f3e9cf';
    ctx.fillRect(404 - 13, 327, 26, 2.6);
  }
}

function paintTelescope(ctx, pal, v) {
  // Brass telescope on a tripod, aimed through the right arch.
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const dx of [-30, 0, 30]) {
    ctx.beginPath();
    ctx.moveTo(478, 356);
    ctx.lineTo(478 + dx, 442);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(478, 348);
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -13, 0, 13);
  tube.addColorStop(0, '#d9a84e');
  tube.addColorStop(0.5, '#a87c2e');
  tube.addColorStop(1, '#7a5a20');
  ctx.fillStyle = tube;
  ctx.beginPath();
  ctx.roundRect(-52, -11, 104, 22, 9);
  ctx.fill();
  ctx.fillStyle = '#5f4517';
  ctx.fillRect(28, -13, 10, 26);
  ctx.fillRect(-58, -8, 10, 16);
  ctx.restore();
  // The lens at the high end, glinting or dark.
  const lensX = 478 + Math.cos(-0.62) * 56;
  const lensY = 348 + Math.sin(-0.62) * 56;
  circle(ctx, lensX, lensY, 12, '#5f4517');
  circle(ctx, lensX, lensY, 9, v.has('telescopeLens') ? '#22303a' : '#9fd4e8');
  if (!v.has('telescopeLens')) circle(ctx, lensX - 3, lensY - 3, 3, '#ffffff');
}

function paintCat(ctx, v) {
  // Marmalade, asleep or watching, on the rug.
  const x = 176, y = 414;
  ctx.strokeStyle = '#d9822e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 16);
  ctx.quadraticCurveTo(x + 78, y + 10, x + 74, y - 22);
  ctx.stroke();
  ctx.strokeStyle = '#b8641e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 72, y - 8);
  ctx.lineTo(x + 78, y - 6);
  ctx.stroke();
  ellipse(ctx, x, y + 8, 52, 27, '#e08a35');
  ellipse(ctx, x - 6, y + 16, 40, 18, '#eda54f');
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = 'rgba(150,80,25,0.65)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x - 24 + i * 17, y - 2, 13, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
  }
  circle(ctx, x + 40, y - 14, 24, '#e08a35');
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#e08a35';
    ctx.beginPath();
    ctx.moveTo(x + 40 + s * 20, y - 28);
    ctx.lineTo(x + 40 + s * 26, y - 48);
    ctx.lineTo(x + 40 + s * 4, y - 36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2b8a0';
    ctx.beginPath();
    ctx.moveTo(x + 40 + s * 17, y - 31);
    ctx.lineTo(x + 40 + s * 21, y - 42);
    ctx.lineTo(x + 40 + s * 8, y - 34);
    ctx.closePath();
    ctx.fill();
  }
  ellipse(ctx, x + 48, y - 6, 13, 10, '#f6c98a');
  if (v.has('catAsleep')) {
    ctx.strokeStyle = '#5a3410';
    ctx.lineWidth = 2.6;
    for (const dx of [30, 52]) {
      ctx.beginPath();
      ctx.arc(x + dx, y - 18, 5.5, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(243,233,207,0.9)';
    ctx.font = 'italic 700 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('z', x + 68, y - 40);
    ctx.font = 'italic 700 13px Georgia, serif';
    ctx.fillText('z', x + 80, y - 54);
  } else {
    circle(ctx, x + 32, y - 19, 4.6, '#2e4a2a');
    circle(ctx, x + 54, y - 19, 4.6, '#2e4a2a');
    circle(ctx, x + 33.5, y - 20.5, 1.5, '#ffffff');
    circle(ctx, x + 55.5, y - 20.5, 1.5, '#ffffff');
  }
  ctx.fillStyle = '#c2503c';
  ctx.beginPath();
  ctx.moveTo(x + 44, y - 10);
  ctx.lineTo(x + 50, y - 10);
  ctx.lineTo(x + 47, y - 5);
  ctx.closePath();
  ctx.fill();
  // Collar and (usually) its bell.
  ctx.strokeStyle = '#3e6b8a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + 40, y - 12, 23, Math.PI * 0.25, Math.PI * 0.8);
  ctx.stroke();
  if (!v.has('catBell')) {
    circle(ctx, 196, 392, 6, '#e8b34b');
    circle(ctx, 194, 390, 2, '#fff3d6');
  }
  ellipse(ctx, x + 30, y + 30, 15, 7, '#eda54f');
  ellipse(ctx, x - 34, y + 30, 15, 7, '#eda54f');
}

function paintBasketAndCan(ctx, pal, v) {
  // Basket of oranges.
  const oranges = v.has('basketOrange')
    ? [[438, 416], [462, 410], [484, 418], [450, 430], [474, 430]]
    : [[438, 416], [462, 408], [484, 418], [450, 430], [474, 430], [462, 424]];
  for (const [x, y] of oranges) {
    circle(ctx, x, y, 14, '#e07f2e');
    circle(ctx, x - 4, y - 5, 4, 'rgba(255,255,255,0.35)');
  }
  if (v.has('orangeLeaf')) leaf(ctx, 462, 396, 24, -0.7, pal.leafLight);
  ctx.fillStyle = '#8a6238';
  ctx.beginPath();
  ctx.moveTo(424, 428);
  ctx.lineTo(500, 428);
  ctx.lineTo(488, 462);
  ctx.lineTo(436, 462);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4a28';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(428 + i * 3, 436 + i * 7);
    ctx.lineTo(496 - i * 3, 436 + i * 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#a87c4a';
  ctx.fillRect(420, 422, 84, 9);

  // Watering can, spout one way or the other.
  const flip = v.has('canSpout') ? -1 : 1;
  const cx = 540, cy = 424;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flip, 1);
  ctx.fillStyle = '#4a7a6b';
  ctx.beginPath();
  ctx.roundRect(-24, -18, 48, 42, 7);
  ctx.fill();
  ctx.fillStyle = '#3a6356';
  ctx.fillRect(-24, -18, 48, 8);
  ctx.strokeStyle = '#4a7a6b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, 8);
  ctx.lineTo(-46, -14);
  ctx.stroke();
  ellipse(ctx, -50, -17, 9, 6, '#3a6356', -0.7);
  ctx.strokeStyle = '#3a6356';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(8, -26, 17, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

function paintBird(ctx, pal, v) {
  // A branch reaching in from the right arch, with a wren (usually).
  ctx.strokeStyle = '#4a3421';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(600, 108);
  ctx.quadraticCurveTo(520, 122, 448, 140);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    leaf(ctx, 470 + i * 22, 128 + (i % 2) * 12, 30, -0.5 + i * 0.22, i % 2 ? pal.leaf : pal.leafLight);
  }
  if (v.has('birdGone')) return;
  const x = 482, y = 116;
  ellipse(ctx, x, y, 17, 12.5, '#7a5a8a', -0.25);
  ellipse(ctx, x - 2, y + 4, 12, 8, '#c9b8d9', -0.25);
  circle(ctx, x + 15, y - 9, 9.5, '#7a5a8a');
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath();
  ctx.moveTo(x + 23, y - 10);
  ctx.lineTo(x + 33, y - 7);
  ctx.lineTo(x + 23, y - 4);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x + 17, y - 11, 2.4, '#1c1410');
  ctx.strokeStyle = '#5a4070';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 2);
  ctx.lineTo(x - 32, y - 8);
  ctx.stroke();
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 12);
  ctx.lineTo(x + 2, y + 19);
  ctx.moveTo(x + 9, y + 11);
  ctx.lineTo(x + 9, y + 18);
  ctx.stroke();
}

/** Draw the whole scene into a 600x480 panel at the current transform. */
export function paintScene(ctx, level, variants) {
  const pal = level.palette;
  const v = variants;
  paintSky(ctx, pal, v, level.id);
  paintGlasshouse(ctx, pal);
  paintFestoon(ctx, pal, v);
  lantern(ctx, 150, 104, true, pal);
  lantern(ctx, 300, 104, !v.has('lanternOut'), pal);
  lantern(ctx, 450, 104, true, pal);
  paintBird(ctx, pal, v);
  if (!v.has('butterflyGone')) butterfly(ctx, 148, 138, '#e87a9a');
  butterfly(ctx, 424, 186, '#7fb8d9');
  paintWallThings(ctx, pal, v);
  paintFloor(ctx, pal, v);
  paintLadder(ctx, pal, v);
  paintPlants(ctx, pal, v);
  paintTable(ctx, pal, v);
  paintTelescope(ctx, pal, v);
  paintCat(ctx, v);
  paintBasketAndCan(ctx, pal, v);
  // Fireflies drifting in the warm air.
  const rand = seeded(2026);
  for (let i = 0; i < 16; i++) {
    const x = 30 + rand() * 540, y = 180 + rand() * 230;
    ctx.globalAlpha = 0.35 + rand() * 0.55;
    circle(ctx, x, y, 2.1, '#ffe9a8');
  }
  ctx.globalAlpha = 1;
}
