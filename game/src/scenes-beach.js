// scenes-beach.js - Level 2, "Seaside Market Morning".
// Seven hidden differences, each guarded by a `changed.has(...)` check:
//   lighthouse-stripe  the lighthouse middle band turns red to teal
//   sail-color         the boat sail turns white to sunny yellow
//   coconut-missing    one coconut vanishes from the palm crown
//   umbrella-color     the beach umbrella turns coral to blue
//   crab-missing       the red crab leaves the sand
//   ball-size          the beach ball grows much bigger
//   surfboard-shift    the surfboard leans further right against the stall

import {
  drawBird,
  drawCloud,
  drawCurve,
  drawLine,
  fillCircle,
  fillEllipse,
  fillPolygon,
  fillRoundedRect,
  fillVerticalGradient,
  seededRandom,
} from './primitives.js';

export function drawBeachScene(ctx, changed) {
  drawBeachSky(ctx);
  drawSeaAndLighthouse(ctx, changed);
  drawSailboat(ctx, changed);
  drawSand(ctx);
  drawPalmTree(ctx, changed);
  drawBeachUmbrella(ctx, changed);
  drawIceCreamStall(ctx, changed);
  drawBeachForeground(ctx, changed);
}

function drawBeachSky(ctx) {
  fillVerticalGradient(ctx, 0, 0, 592, 200, '#7ecbf2', '#d8f3fd');
  fillCircle(ctx, 66, 62, 30, '#ffdf6b');
  fillCircle(ctx, 66, 62, 23, '#ffe89a');
  drawCloud(ctx, 214, 58, 0.85);
  drawCloud(ctx, 392, 40, 0.65);
  drawBird(ctx, 300, 104, 0.9, '#2c5f7c');
  drawBird(ctx, 348, 84, 0.7, '#2c5f7c');
  drawBird(ctx, 452, 116, 0.65, '#2c5f7c');
}

function drawSeaAndLighthouse(ctx, changed) {
  fillVerticalGradient(ctx, 0, 168, 592, 156, '#2a9dbe', '#57c4d8');
  // White wave crests, deterministic rows.
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const random = seededRandom(97);
  for (let i = 0; i < 22; i++) {
    const x = 16 + random() * 540;
    const y = 186 + random() * 118;
    const w = 16 + random() * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 6, x + w, y);
    ctx.stroke();
  }
  // Distant second boat and a red buoy.
  fillPolygon(ctx, [[392, 252], [424, 252], [416, 264], [400, 264]], '#7a4a2b');
  fillPolygon(ctx, [[408, 252], [408, 226], [424, 252]], '#ffffff');
  fillCircle(ctx, 322, 286, 11, '#ef476f');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(311, 282, 22, 7);
  // Rocky point and lighthouse on the right.
  fillPolygon(ctx, [[452, 330], [486, 292], [560, 292], [592, 330]], '#8d99ae');
  fillPolygon(ctx, [[486, 292], [524, 306], [560, 292], [548, 330], [498, 330]], '#6c7a89');
  // Tower: three bands, the middle one is the difference.
  fillPolygon(ctx, [[500, 292], [506, 210], [542, 210], [548, 292]], '#ffffff');
  fillPolygon(ctx, [[503, 252], [505, 210], [543, 210], [545, 252]], '#ffffff');
  // DIFFERENCE lighthouse-stripe: red band left, teal band right.
  const stripeColor = changed.has('lighthouse-stripe') ? '#0e9594' : '#e63946';
  fillPolygon(ctx, [[504, 238], [506, 196], [542, 196], [544, 238]], stripeColor);
  fillPolygon(ctx, [[506, 196], [508, 158], [540, 158], [542, 196]], '#ffffff');
  fillRoundedRect(ctx, 504, 116, 40, 42, 5, '#33566b');
  fillCircle(ctx, 524, 137, 13, '#ffd166');
  fillPolygon(ctx, [[496, 118], [524, 92], [552, 118]], '#e63946');
  fillRoundedRect(ctx, 516, 258, 16, 34, 7, '#33566b');
  fillCircle(ctx, 524, 224, 6, '#33566b');
}

function drawSailboat(ctx, changed) {
  // DIFFERENCE sail-color: white sail left, sunny yellow sail right.
  const sailColor = changed.has('sail-color') ? '#ffd60a' : '#ffffff';
  drawLine(ctx, 148, 196, 148, 268, '#6b4226', 6);
  fillPolygon(ctx, [[154, 202], [154, 258], [200, 258]], sailColor);
  fillPolygon(ctx, [[142, 214], [142, 258], [108, 258]], '#ff8fab');
  fillPolygon(ctx, [[148, 196], [172, 204], [148, 212]], '#ef476f');
  fillPolygon(ctx, [[96, 266], [208, 266], [190, 292], [116, 292]], '#b5541e');
  fillPolygon(ctx, [[96, 266], [208, 266], [202, 276], [104, 276]], '#8a3f14');
  fillCircle(ctx, 132, 282, 5, '#ffd166');
  fillCircle(ctx, 156, 282, 5, '#ffd166');
  fillCircle(ctx, 180, 282, 5, '#ffd166');
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(152, 300, 58, 9, 0, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
}

function drawSand(ctx) {
  fillVerticalGradient(ctx, 0, 318, 592, 230, '#f7e3ac', '#efd08a');
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, 318);
  for (let x = 0; x <= 592; x += 37) {
    ctx.quadraticCurveTo(x + 18, 306, x + 37, 318);
  }
  ctx.lineTo(592, 332);
  ctx.lineTo(0, 332);
  ctx.closePath();
  ctx.fill();
  const random = seededRandom(13);
  ctx.fillStyle = 'rgba(190,150,80,0.5)';
  for (let i = 0; i < 60; i++) {
    ctx.fillRect(10 + random() * 572, 344 + random() * 192, 3, 3);
  }
}

function drawPalmTree(ctx, changed) {
  drawCurve(ctx, 52, 452, 66, 330, 96, 222, '#8a5a30', 17);
  drawCurve(ctx, 52, 452, 66, 330, 96, 222, '#a9713f', 10);
  // Fronds arching out of the crown.
  const fronds = [
    [96, 214, 30, 150, -6, 196],
    [96, 214, 60, 138, 34, 128],
    [96, 214, 116, 132, 150, 150],
    [96, 214, 152, 158, 186, 196],
    [96, 214, 140, 196, 178, 238],
    [96, 214, 52, 196, 8, 244],
  ];
  fronds.forEach(([x1, y1, cx, cy, x2, y2]) => {
    drawCurve(ctx, x1, y1, cx, cy, x2, y2, '#2e9e5b', 11);
    drawCurve(ctx, x1, y1, cx, cy, x2, y2, '#43c06f', 5);
  });
  fillCircle(ctx, 82, 222, 11, '#6b4226');
  fillCircle(ctx, 110, 224, 11, '#6b4226');
  // DIFFERENCE coconut-missing: the top coconut is gone on the right picture.
  if (!changed.has('coconut-missing')) fillCircle(ctx, 96, 198, 12, '#7a4a2b');
  fillEllipse(ctx, 56, 458, 42, 9, 'rgba(0,0,0,0.13)');
}

function drawBeachUmbrella(ctx, changed) {
  // Towel with stripes under the umbrella.
  fillPolygon(ctx, [[164, 462], [292, 452], [312, 502], [180, 514]], '#118ab2');
  fillPolygon(ctx, [[196, 459], [222, 457], [240, 508], [212, 510]], '#ffffff');
  fillPolygon(ctx, [[248, 455], [270, 454], [288, 504], [264, 506]], '#ffd166');
  // Cooler box and beach bag.
  fillRoundedRect(ctx, 170, 424, 48, 36, 6, '#ef476f');
  fillRoundedRect(ctx, 166, 414, 56, 14, 6, '#ffffff');
  fillRoundedRect(ctx, 286, 428, 34, 30, 6, '#ffb703');
  drawCurve(ctx, 292, 428, 303, 408, 314, 428, '#fb8500', 5);
  // Pole, then the striped canopy: DIFFERENCE umbrella-color.
  drawLine(ctx, 238, 458, 238, 348, '#8a5a30', 7);
  const mainColor = changed.has('umbrella-color') ? '#4361ee' : '#ef476f';
  const canopyRadius = 86;
  for (let i = 0; i < 8; i++) {
    const start = Math.PI + (i / 8) * Math.PI;
    const end = Math.PI + ((i + 1) / 8) * Math.PI;
    ctx.fillStyle = i % 2 === 0 ? mainColor : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(238, 352);
    ctx.arc(238, 352, canopyRadius, start, end);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(33,48,58,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(238, 352, canopyRadius, Math.PI, Math.PI * 2);
  ctx.stroke();
  fillCircle(ctx, 238, 262, 7, '#ffd166');
  // Scalloped edge.
  for (let i = 0; i < 8; i++) {
    const x = 238 - canopyRadius + (i + 0.5) * (canopyRadius * 2 / 8);
    fillCircle(ctx, x, 352, 10, i % 2 === 0 ? mainColor : '#ffffff');
  }
}

function drawIceCreamStall(ctx, changed) {
  // Stall body on the right side of the beach.
  fillEllipse(ctx, 496, 512, 84, 11, 'rgba(0,0,0,0.13)');
  fillRoundedRect(ctx, 424, 412, 150, 92, 8, '#fff7e6');
  fillRoundedRect(ctx, 424, 412, 150, 20, 8, '#f4a259');
  drawLine(ctx, 436, 412, 436, 340, '#8a5a30', 8);
  drawLine(ctx, 562, 412, 562, 340, '#8a5a30', 8);
  // Striped awning.
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#0e9594' : '#ffffff';
    ctx.beginPath();
    const x = 414 + i * 24;
    ctx.moveTo(x, 348);
    ctx.lineTo(x + 12, 316);
    ctx.lineTo(x + 36, 316);
    ctx.lineTo(x + 24, 348);
    ctx.closePath();
    ctx.fill();
    fillCircle(ctx, x + 12, 348, 12, i % 2 === 0 ? '#0e9594' : '#ffffff');
  }
  // Sign board.
  fillRoundedRect(ctx, 448, 356, 104, 30, 8, '#33566b');
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ICE CREAM', 500, 372);
  // Cones on the counter and tubs of flavors.
  [452, 486, 520].forEach((x, index) => {
    const scoopColors = ['#ff8fab', '#a7e8bd', '#ffd166'];
    fillPolygon(ctx, [[x - 9, 412], [x + 9, 412], [x, 436]], '#d9a05b');
    fillCircle(ctx, x, 404, 13, scoopColors[index]);
    fillCircle(ctx, x, 392, 9, scoopColors[index]);
  });
  fillRoundedRect(ctx, 438, 452, 122, 38, 6, '#bde0fe');
  ['#ff8fab', '#ffffff', '#8a5a30', '#a7e8bd'].forEach((color, index) => {
    fillCircle(ctx, 460 + index * 28, 471, 11, color);
  });
  // DIFFERENCE surfboard-shift: the board leans further right on the right picture.
  const boardX = changed.has('surfboard-shift') ? 404 : 372;
  ctx.save();
  ctx.translate(boardX, 420);
  ctx.rotate(0.16);
  fillEllipse(ctx, 0, 0, 21, 86, '#ffd60a');
  fillEllipse(ctx, 0, 0, 12, 78, '#06d6a0');
  fillEllipse(ctx, 0, -30, 12, 26, '#118ab2');
  ctx.restore();
}

function drawBeachForeground(ctx, changed) {
  // Sandcastle with a flag, bottom left.
  fillRoundedRect(ctx, 28, 500, 66, 40, 6, '#e8c47c');
  fillRoundedRect(ctx, 38, 472, 20, 34, 5, '#e8c47c');
  fillRoundedRect(ctx, 70, 472, 20, 34, 5, '#e8c47c');
  drawLine(ctx, 64, 500, 64, 458, '#8a5a30', 4);
  fillPolygon(ctx, [[64, 458], [90, 466], [64, 476]], '#ef476f');
  fillRoundedRect(ctx, 54, 514, 16, 26, 7, '#c9a24f');
  // DIFFERENCE ball-size: a small beach ball left, a much bigger one right.
  const ballRadius = changed.has('ball-size') ? 37 : 24;
  const ballX = 146;
  const ballY = 548 - ballRadius - 6;
  const ballColors = ['#ef476f', '#ffd166', '#118ab2', '#ffffff'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ballColors[i];
    ctx.beginPath();
    ctx.moveTo(ballX, ballY);
    ctx.arc(ballX, ballY, ballRadius, (i / 4) * Math.PI * 2, ((i + 1) / 4) * Math.PI * 2);
    ctx.closePath();
    ctx.fill();
  }
  fillCircle(ctx, ballX, ballY, ballRadius * 0.22, '#ffffff');
  // Starfish and shells.
  drawStarfish(ctx, 262, 528, 17, '#fb8500');
  fillEllipse(ctx, 368, 528, 13, 9, '#ffc8dd');
  fillEllipse(ctx, 396, 516, 10, 7, '#ffffff');
  drawStarfish(ctx, 540, 534, 13, '#ff8fab');
  // Bucket and spade near the towel.
  fillPolygon(ctx, [[322, 446], [354, 446], [348, 482], [328, 482]], '#4361ee');
  fillEllipse(ctx, 338, 446, 17, 6, '#f7e3ac');
  drawLine(ctx, 362, 478, 378, 448, '#ef476f', 6);
  fillEllipse(ctx, 380, 442, 8, 12, '#ef476f', 0.5);
  // DIFFERENCE crab-missing: the red crab is gone on the right picture.
  if (!changed.has('crab-missing')) drawCrab(ctx, 338, 500);
}

function drawStarfish(ctx, x, y, radius, color) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.48;
    points.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
  }
  fillPolygon(ctx, points, color);
  fillCircle(ctx, x, y, 3.4, '#fff3d6');
}

function drawCrab(ctx, x, y) {
  // Legs.
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 3; i++) {
      drawCurve(
        ctx,
        x + side * 20, y + 4 + i * 4,
        x + side * 40, y + 2 + i * 7,
        x + side * 46, y + 16 + i * 6,
        '#d62828', 5,
      );
    }
    // Claw.
    fillCircle(ctx, x + side * 38, y - 20, 14, '#e63946');
    fillPolygon(ctx, [
      [x + side * 38, y - 20],
      [x + side * 56, y - 34],
      [x + side * 50, y - 14],
    ], '#e63946');
    drawCurve(ctx, x + side * 18, y - 6, x + side * 32, y - 14, x + side * 38, y - 20, '#d62828', 7);
  });
  fillEllipse(ctx, x, y, 30, 20, '#e63946');
  fillEllipse(ctx, x, y - 5, 22, 12, '#ff6b6b');
  drawLine(ctx, x - 9, y - 16, x - 11, y - 28, '#d62828', 4);
  drawLine(ctx, x + 9, y - 16, x + 11, y - 28, '#d62828', 4);
  fillCircle(ctx, x - 11, y - 30, 5.5, '#ffffff');
  fillCircle(ctx, x + 11, y - 30, 5.5, '#ffffff');
  fillCircle(ctx, x - 11, y - 30, 2.6, '#21303a');
  fillCircle(ctx, x + 11, y - 30, 2.6, '#21303a');
}
