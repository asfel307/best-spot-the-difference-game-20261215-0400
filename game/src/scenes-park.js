// scenes-park.js - Level 1, "Sunny Park Picnic".
// drawParkScene paints one picture panel in local 592x548 coordinates. The
// left panel is painted with an empty `changed` set; the right panel passes
// the set of difference ids for this level, and each spot below that checks
// `changed.has(...)` is one of the five hidden differences:
//   kite-color   the kite turns from coral red to violet
//   tree-apple   one big apple vanishes from the left tree
//   lamp-lit     the park lamp switches on in daylight
//   duck-missing the second duck leaves the pond
//   flower-color the front flower cluster turns from pink to blue

import {
  drawBird,
  drawCloud,
  drawCurve,
  drawFlower,
  drawLine,
  fillCircle,
  fillEllipse,
  fillPolygon,
  fillRoundedRect,
  fillVerticalGradient,
  seededRandom,
} from './primitives.js';

export function drawParkScene(ctx, changed) {
  drawParkSky(ctx);
  drawParkHillsAndGrass(ctx);
  drawParkFence(ctx);
  drawParkPath(ctx);
  drawLeftAppleTree(ctx, changed);
  drawRightTree(ctx);
  drawKite(ctx, changed);
  drawParkLamp(ctx, changed);
  drawBenchWithCat(ctx);
  drawPicnicBlanket(ctx);
  drawPondWithDucks(ctx, changed);
  drawParkFlowers(ctx, changed);
  drawParkExtras(ctx);
}

function drawParkSky(ctx) {
  fillVerticalGradient(ctx, 0, 0, 592, 330, '#8fd3f4', '#dff4fd');
  // Sun with triangular rays, top right.
  ctx.save();
  ctx.translate(516, 66);
  ctx.fillStyle = '#ffd166';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    fillPolygon(ctx, [[0, -52], [8, -36], [-8, -36]], '#ffd166');
  }
  ctx.restore();
  fillCircle(ctx, 516, 66, 34, '#ffdf6b');
  fillCircle(ctx, 516, 66, 27, '#ffe89a');
  drawCloud(ctx, 118, 66, 1.0);
  drawCloud(ctx, 292, 44, 0.72);
  drawCloud(ctx, 438, 128, 0.58, 'rgba(255,255,255,0.85)');
  drawBird(ctx, 210, 112, 0.9);
  drawBird(ctx, 252, 92, 0.7);
  drawBird(ctx, 160, 140, 0.6);
}

function drawParkHillsAndGrass(ctx) {
  fillEllipse(ctx, 110, 348, 260, 78, '#9ed08a');
  fillEllipse(ctx, 500, 356, 250, 84, '#8fc97e');
  fillVerticalGradient(ctx, 0, 318, 592, 230, '#7cc46a', '#57a047');
  // Mown stripes on the lawn.
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 6; i += 2) ctx.fillRect(i * 100, 330, 52, 218);
  // Deterministic grass tufts.
  const random = seededRandom(41);
  ctx.strokeStyle = '#3f7d33';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = 14 + random() * 564;
    const y = 352 + random() * 182;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 10);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 7, y - 11);
    ctx.stroke();
  }
}

function drawParkFence(ctx) {
  ctx.fillStyle = '#e8dcc0';
  for (let x = 8; x < 592; x += 34) {
    fillPolygon(ctx, [[x, 330], [x + 7, 318], [x + 14, 330], [x + 14, 366], [x, 366]], '#efe3c8');
  }
  ctx.fillRect(0, 336, 592, 6);
  ctx.fillRect(0, 354, 592, 6);
}

function drawParkPath(ctx) {
  fillPolygon(ctx, [[286, 548], [330, 430], [352, 372], [392, 372], [392, 438], [404, 548]], '#ecd9ac');
  fillEllipse(ctx, 344, 500, 26, 9, '#dfc891');
  fillEllipse(ctx, 362, 452, 20, 7, '#dfc891');
  fillEllipse(ctx, 372, 408, 15, 6, '#dfc891');
}

function drawTreeCanopy(ctx, x, y, radius, dark, light) {
  fillCircle(ctx, x, y, radius, dark);
  fillCircle(ctx, x - radius * 0.62, y + radius * 0.28, radius * 0.62, dark);
  fillCircle(ctx, x + radius * 0.62, y + radius * 0.24, radius * 0.66, dark);
  fillCircle(ctx, x - radius * 0.3, y - radius * 0.34, radius * 0.55, light);
  fillCircle(ctx, x + radius * 0.34, y - radius * 0.2, radius * 0.48, light);
}

function drawApple(ctx, x, y, radius) {
  fillCircle(ctx, x, y, radius, '#e63946');
  fillCircle(ctx, x - radius * 0.35, y - radius * 0.35, radius * 0.32, '#ff8fa3');
  drawLine(ctx, x, y - radius, x + 3, y - radius - 6, '#6b4226', 3);
  fillEllipse(ctx, x + 9, y - radius - 4, 8, 4, '#40916c', -0.5);
}

function drawLeftAppleTree(ctx, changed) {
  fillPolygon(ctx, [[80, 402], [88, 286], [104, 286], [112, 402]], '#7a4a2b');
  drawLine(ctx, 94, 320, 56, 262, '#7a4a2b', 13);
  drawLine(ctx, 98, 308, 142, 252, '#7a4a2b', 12);
  drawTreeCanopy(ctx, 94, 206, 76, '#2e7d4f', '#43aa6b');
  drawApple(ctx, 52, 186, 10);
  drawApple(ctx, 92, 150, 10);
  drawApple(ctx, 70, 252, 10);
  drawApple(ctx, 30, 228, 9);
  // DIFFERENCE tree-apple: this big low apple is missing on the right picture.
  if (!changed.has('tree-apple')) drawApple(ctx, 138, 232, 13);
  fillEllipse(ctx, 94, 408, 52, 10, 'rgba(0,0,0,0.14)');
}

function drawRightTree(ctx) {
  fillPolygon(ctx, [[522, 398], [529, 300], [543, 300], [550, 398]], '#7a4a2b');
  drawTreeCanopy(ctx, 536, 224, 62, '#357a4e', '#4caf72');
  fillCircle(ctx, 506, 200, 7, '#ffb703');
  fillCircle(ctx, 556, 238, 7, '#ffb703');
  fillCircle(ctx, 536, 262, 7, '#ffb703');
  fillEllipse(ctx, 536, 404, 44, 9, 'rgba(0,0,0,0.14)');
  // Bushes at the tree bases.
  fillEllipse(ctx, 196, 392, 42, 20, '#3d995f');
  fillEllipse(ctx, 222, 382, 30, 17, '#4caf72');
  fillEllipse(ctx, 470, 398, 36, 18, '#3d995f');
}

function drawKite(ctx, changed) {
  // DIFFERENCE kite-color: coral red on the left, violet on the right.
  const kiteColor = changed.has('kite-color') ? '#7b2cbf' : '#ef476f';
  const kiteShade = changed.has('kite-color') ? '#9d4edd' : '#ff8fa3';
  drawCurve(ctx, 398, 168, 372, 250, 330, 356, 'rgba(51,86,107,0.65)', 2);
  fillPolygon(ctx, [[398, 66], [436, 116], [398, 172], [360, 116]], kiteColor);
  fillPolygon(ctx, [[398, 66], [436, 116], [398, 116]], kiteShade);
  fillPolygon(ctx, [[398, 172], [360, 116], [398, 116]], kiteShade);
  drawLine(ctx, 360, 116, 436, 116, 'rgba(255,255,255,0.75)', 3);
  drawLine(ctx, 398, 66, 398, 172, 'rgba(255,255,255,0.75)', 3);
  // Tail with bows.
  drawCurve(ctx, 398, 172, 430, 214, 414, 262, '#33566b', 2.4);
  const bowColors = ['#ffd166', '#06d6a0', '#118ab2'];
  bowColors.forEach((color, index) => {
    const x = 414 + index * 5;
    const y = 196 + index * 26;
    fillPolygon(ctx, [[x, y], [x - 13, y - 7], [x - 13, y + 7]], color);
    fillPolygon(ctx, [[x, y], [x + 13, y - 7], [x + 13, y + 7]], color);
  });
}

function drawParkLamp(ctx, changed) {
  const lampLit = changed.has('lamp-lit');
  drawLine(ctx, 458, 424, 458, 282, '#33566b', 8);
  fillPolygon(ctx, [[440, 424], [476, 424], [468, 402], [448, 402]], '#33566b');
  // DIFFERENCE lamp-lit: pale glass on the left, glowing amber on the right.
  if (lampLit) {
    fillCircle(ctx, 458, 262, 34, 'rgba(255, 209, 102, 0.38)');
    fillCircle(ctx, 458, 262, 23, 'rgba(255, 209, 102, 0.55)');
  }
  fillCircle(ctx, 458, 262, 16, lampLit ? '#ffd166' : '#e9f2f4');
  fillPolygon(ctx, [[436, 252], [458, 232], [480, 252]], '#33566b');
  drawLine(ctx, 458, 282, 458, 276, '#33566b', 6);
}

function drawBenchWithCat(ctx) {
  fillEllipse(ctx, 308, 456, 96, 11, 'rgba(0,0,0,0.16)');
  // Backrest slats and seat.
  fillRoundedRect(ctx, 238, 374, 142, 13, 6, '#a9713f');
  fillRoundedRect(ctx, 238, 394, 142, 13, 6, '#b97f4a');
  fillRoundedRect(ctx, 232, 420, 154, 14, 6, '#a9713f');
  drawLine(ctx, 252, 434, 246, 456, '#5d3a1e', 8);
  drawLine(ctx, 366, 434, 372, 456, '#5d3a1e', 8);
  drawLine(ctx, 248, 374, 248, 420, '#5d3a1e', 7);
  drawLine(ctx, 370, 374, 370, 420, '#5d3a1e', 7);
  // A ginger cat sitting on the bench, tail curled.
  fillEllipse(ctx, 322, 404, 24, 17, '#f4a259');
  fillCircle(ctx, 344, 388, 15, '#f4a259');
  fillPolygon(ctx, [[334, 378], [336, 364], [344, 374]], '#f4a259');
  fillPolygon(ctx, [[348, 374], [356, 364], [358, 378]], '#f4a259');
  fillCircle(ctx, 340, 387, 2.4, '#21303a');
  fillCircle(ctx, 350, 387, 2.4, '#21303a');
  drawCurve(ctx, 300, 414, 282, 404, 288, 386, '#e07f3e', 7);
  // Teal balloon tied to the bench end.
  drawCurve(ctx, 240, 374, 226, 344, 222, 322, 'rgba(51,86,107,0.7)', 2);
  fillEllipse(ctx, 220, 296, 21, 26, '#06d6a0');
  fillEllipse(ctx, 213, 286, 7, 11, 'rgba(255,255,255,0.55)', -0.4);
  fillPolygon(ctx, [[215, 322], [225, 322], [220, 330]], '#05b386');
}

function drawPicnicBlanket(ctx) {
  fillPolygon(ctx, [[40, 470], [196, 452], [238, 516], [70, 538]], '#ef476f');
  fillPolygon(ctx, [[40, 470], [196, 452], [206, 472], [52, 490]], '#fff1f2');
  fillPolygon(ctx, [[86, 462], [118, 458], [150, 530], [114, 534]], 'rgba(255,255,255,0.75)');
  // Basket with a lid and handle.
  fillRoundedRect(ctx, 76, 462, 58, 40, 7, '#c98a4b');
  fillRoundedRect(ctx, 72, 452, 66, 16, 7, '#a9713f');
  drawCurve(ctx, 84, 454, 105, 424, 126, 454, '#8a5a30', 6);
  drawLine(ctx, 76, 480, 134, 480, '#a9713f', 4);
  // Plates, sandwiches and a bottle on the blanket.
  fillEllipse(ctx, 168, 486, 24, 10, '#ffffff');
  fillPolygon(ctx, [[154, 484], [168, 470], [182, 484]], '#ffd166');
  fillEllipse(ctx, 196, 508, 20, 8, '#ffffff');
  drawApple(ctx, 196, 500, 9);
  fillRoundedRect(ctx, 148, 446, 14, 34, 5, '#118ab2');
  fillRoundedRect(ctx, 152, 436, 6, 12, 3, '#0b5f7a');
  // Open book.
  fillPolygon(ctx, [[104, 512], [130, 504], [130, 526], [104, 532]], '#ffffff');
  fillPolygon(ctx, [[130, 504], [156, 512], [156, 532], [130, 526]], '#fdf6e3');
  drawLine(ctx, 130, 504, 130, 526, '#cbbf9f', 3);
}

function drawDuck(ctx, x, y, scale, facing) {
  fillEllipse(ctx, x, y, 26 * scale, 16 * scale, '#ffffff');
  fillPolygon(ctx, [
    [x - 24 * scale * facing, y - 4 * scale],
    [x - 36 * scale * facing, y - 16 * scale],
    [x - 14 * scale * facing, y - 12 * scale],
  ], '#eef3f5');
  fillCircle(ctx, x + 20 * scale * facing, y - 16 * scale, 12 * scale, '#ffffff');
  fillEllipse(ctx, x + 33 * scale * facing, y - 13 * scale, 9 * scale, 5 * scale, '#fb8500');
  fillCircle(ctx, x + 23 * scale * facing, y - 19 * scale, 2.6 * scale, '#21303a');
  fillEllipse(ctx, x - 2 * scale, y - 2 * scale, 15 * scale, 9 * scale, '#dfe9ec', -0.25 * facing);
}

function drawPondWithDucks(ctx, changed) {
  fillEllipse(ctx, 462, 492, 124, 50, '#7fc8e8');
  fillEllipse(ctx, 462, 488, 112, 42, '#a5dcf5');
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 3;
  [[404, 506, 30], [500, 466, 24], [462, 520, 36]].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.3, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  });
  // Reeds and a lily pad with a flower.
  [352, 366, 566, 578].forEach((x) => {
    drawCurve(ctx, x, 512, x - 4, 478, x - 9, 458, '#2e7d4f', 4);
    fillEllipse(ctx, x - 9, 454, 5, 11, '#8a5a30');
  });
  fillEllipse(ctx, 528, 512, 24, 10, '#43aa6b');
  drawFlower(ctx, 528, 504, '#ff8fab', '#ffd166', 0.8);
  drawDuck(ctx, 414, 480, 1.0, 1);
  // DIFFERENCE duck-missing: the second duck is gone on the right picture.
  if (!changed.has('duck-missing')) drawDuck(ctx, 498, 494, 0.85, -1);
}

function drawParkFlowers(ctx, changed) {
  const scattered = [
    [30, 428, '#ff8fab'], [160, 424, '#ffd166'], [420, 440, '#c77dff'],
    [560, 438, '#ff8fab'], [330, 470, '#ffffff'], [52, 540, '#ffd166'],
    [250, 540, '#ff8fab'], [566, 540, '#ffffff'],
  ];
  scattered.forEach(([x, y, color]) => drawFlower(ctx, x, y, color, '#fb8500', 0.9));
  // DIFFERENCE flower-color: this front cluster is pink left, blue right.
  const clusterColor = changed.has('flower-color') ? '#4361ee' : '#ef476f';
  drawFlower(ctx, 246, 508, clusterColor, '#ffd166', 1.25);
  drawFlower(ctx, 272, 496, clusterColor, '#ffd166', 1.45);
  drawFlower(ctx, 298, 510, clusterColor, '#ffd166', 1.25);
}

function drawParkExtras(ctx) {
  // Wooden signpost pointing into the park.
  drawLine(ctx, 196, 402, 196, 336, '#7a4a2b', 8);
  fillPolygon(ctx, [[172, 338], [228, 338], [240, 350], [228, 362], [172, 362]], '#a9713f');
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PARK', 203, 350);
  // Two butterflies over the grass.
  [[300, 252, '#c77dff'], [176, 158, '#ffb703']].forEach(([x, y, color]) => {
    fillEllipse(ctx, x - 9, y, 10, 6, color, -0.6);
    fillEllipse(ctx, x + 9, y, 10, 6, color, 0.6);
    drawLine(ctx, x, y - 7, x, y + 8, '#21303a', 3.4);
  });
}
