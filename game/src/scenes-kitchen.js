// scenes-kitchen.js - Level 3, "Cozy Kitchen Tea Time".
// Nine hidden differences, each guarded by a `changed.has(...)` check:
//   curtain-color   the window curtains turn coral to teal
//   clock-hands     the wall clock shows a different time
//   jar-missing     one storage jar vanishes from the shelf
//   pan-missing     one hanging pan vanishes from the rail
//   magnet-color    the star fridge magnet turns yellow to violet
//   cup-color       the teacup on the table turns red to green
//   candle-missing  the middle cake candle vanishes
//   banana-missing  the banana vanishes from the fruit bowl
//   cat-bow         the cat's bow turns pink to blue

import {
  drawCloud,
  drawCurve,
  drawFlower,
  drawLine,
  fillCircle,
  fillEllipse,
  fillPolygon,
  fillRoundedRect,
  fillVerticalGradient,
} from './primitives.js';

export function drawKitchenScene(ctx, changed) {
  drawKitchenRoom(ctx);
  drawKitchenWindow(ctx, changed);
  drawWallClock(ctx, changed);
  drawShelfWithJars(ctx, changed);
  drawHangingPans(ctx, changed);
  drawKitchenCounter(ctx);
  drawFridge(ctx, changed);
  drawTeaTable(ctx, changed);
  drawCatOnRug(ctx, changed);
}

function drawKitchenRoom(ctx) {
  ctx.fillStyle = '#fbe8c8';
  ctx.fillRect(0, 0, 592, 452);
  // Checker tile backsplash band.
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 15; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#bfe3dd' : '#e6f4f1';
      ctx.fillRect(col * 40, 262 + row * 30, 40, 30);
    }
  }
  // Wooden floor planks.
  ctx.fillStyle = '#bd7f42';
  ctx.fillRect(0, 452, 592, 96);
  ctx.strokeStyle = 'rgba(90,55,25,0.45)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 592; x += 74) {
    ctx.beginPath();
    ctx.moveTo(x, 452);
    ctx.lineTo(x - 18, 548);
    ctx.stroke();
  }
  drawLine(ctx, 0, 452, 592, 452, '#8a5a30', 5);
  // Bunting flags across the top of the wall.
  drawCurve(ctx, 206, 26, 300, 58, 408, 24, '#b08968', 3);
  const flagColors = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#c77dff'];
  flagColors.forEach((color, index) => {
    const x = 232 + index * 38;
    const y = 40 - Math.abs(index - 2) * 5;
    fillPolygon(ctx, [[x, y], [x + 26, y - 3], [x + 13, y + 24]], color);
  });
  // Round rug in front of the table.
  fillEllipse(ctx, 272, 516, 196, 30, '#e5989b');
  fillEllipse(ctx, 272, 516, 158, 22, '#ffb4a2');
  fillEllipse(ctx, 272, 516, 104, 14, '#ffcdb2');
}

function drawKitchenWindow(ctx, changed) {
  // DIFFERENCE curtain-color: coral curtains left, teal curtains right.
  const curtainColor = changed.has('curtain-color') ? '#0e9594' : '#ef6f6c';
  const curtainShade = changed.has('curtain-color') ? '#0b7a79' : '#d94f4c';
  fillRoundedRect(ctx, 34, 44, 168, 196, 10, '#ffffff');
  fillVerticalGradient(ctx, 46, 56, 144, 172, '#aee3f9', '#e3f6fd');
  fillCircle(ctx, 158, 92, 19, '#ffdf6b');
  drawCloud(ctx, 92, 92, 0.55);
  fillEllipse(ctx, 70, 236, 76, 34, '#8fd07e');
  fillEllipse(ctx, 172, 240, 70, 30, '#6fb95e');
  drawLine(ctx, 118, 56, 118, 228, '#ffffff', 9);
  drawLine(ctx, 46, 142, 190, 142, '#ffffff', 9);
  // Curtains with tie-backs, drawn over the glass edges.
  fillPolygon(ctx, [[34, 44], [82, 44], [66, 150], [78, 240], [34, 240]], curtainColor);
  fillPolygon(ctx, [[202, 44], [154, 44], [170, 150], [158, 240], [202, 240]], curtainColor);
  drawLine(ctx, 52, 52, 46, 232, curtainShade, 5);
  drawLine(ctx, 68, 52, 60, 232, curtainShade, 5);
  drawLine(ctx, 184, 52, 190, 232, curtainShade, 5);
  drawLine(ctx, 168, 52, 176, 232, curtainShade, 5);
  fillRoundedRect(ctx, 28, 36, 180, 14, 7, '#8a5a30');
  // Plant on the sill.
  fillPolygon(ctx, [[104, 252], [132, 252], [127, 228], [109, 228]], '#e07a3e');
  drawCurve(ctx, 118, 228, 104, 204, 92, 198, '#2e7d4f', 5);
  drawCurve(ctx, 118, 228, 118, 200, 118, 188, '#2e7d4f', 5);
  drawCurve(ctx, 118, 228, 132, 204, 144, 198, '#2e7d4f', 5);
  fillEllipse(ctx, 90, 196, 11, 6, '#43aa6b', -0.6);
  fillEllipse(ctx, 118, 184, 7, 12, '#43aa6b');
  fillEllipse(ctx, 146, 196, 11, 6, '#43aa6b', 0.6);
}

function drawWallClock(ctx, changed) {
  fillCircle(ctx, 300, 96, 44, '#8a5a30');
  fillCircle(ctx, 300, 96, 38, '#fffaf0');
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? 27 : 31;
    drawLine(
      ctx,
      300 + Math.cos(angle) * inner, 96 + Math.sin(angle) * inner,
      300 + Math.cos(angle) * 34, 96 + Math.sin(angle) * 34,
      '#33566b', i % 3 === 0 ? 4 : 2.4,
    );
  }
  // DIFFERENCE clock-hands: ten past ten on the left, twenty to four on the right.
  const hourAngle = changed.has('clock-hands') ? (3.65 / 12) * Math.PI * 2 : (10.17 / 12) * Math.PI * 2;
  const minuteAngle = changed.has('clock-hands') ? (40 / 60) * Math.PI * 2 : (10 / 60) * Math.PI * 2;
  drawLine(
    ctx, 300, 96,
    300 + Math.sin(hourAngle) * 20, 96 - Math.cos(hourAngle) * 20,
    '#21303a', 6,
  );
  drawLine(
    ctx, 300, 96,
    300 + Math.sin(minuteAngle) * 29, 96 - Math.cos(minuteAngle) * 29,
    '#21303a', 4,
  );
  fillCircle(ctx, 300, 96, 5, '#ef476f');
}

function drawStorageJar(ctx, x, y, bodyColor, lidColor) {
  fillRoundedRect(ctx, x - 15, y - 24, 30, 48, 8, bodyColor);
  fillRoundedRect(ctx, x - 16, y - 34, 32, 13, 5, lidColor);
  fillRoundedRect(ctx, x - 9, y - 6, 18, 16, 4, 'rgba(255,255,255,0.75)');
}

function drawShelfWithJars(ctx, changed) {
  fillRoundedRect(ctx, 418, 152, 156, 12, 5, '#a9713f');
  drawLine(ctx, 436, 164, 436, 180, '#8a5a30', 6);
  drawLine(ctx, 556, 164, 556, 180, '#8a5a30', 6);
  drawStorageJar(ctx, 442, 128, '#ffd6a5', '#e07a3e');
  drawStorageJar(ctx, 478, 128, '#caffbf', '#2e7d4f');
  // DIFFERENCE jar-missing: the blue jar is gone on the right picture.
  if (!changed.has('jar-missing')) drawStorageJar(ctx, 514, 128, '#a0c4ff', '#4361ee');
  drawStorageJar(ctx, 550, 128, '#ffc6ff', '#9d4edd');
  // Cookbooks leaning at the end of the lower shelf.
  fillRoundedRect(ctx, 424, 196, 140, 10, 5, '#a9713f');
  const bookColors = ['#ef476f', '#118ab2', '#ffd166', '#06d6a0'];
  bookColors.forEach((color, index) => {
    fillRoundedRect(ctx, 436 + index * 20, 162, 16, 34, 3, color);
  });
  fillEllipse(ctx, 538, 188, 20, 9, '#ffffff');
  fillEllipse(ctx, 538, 182, 16, 8, '#ffe5ec');
}

function drawHangingPan(ctx, x, y, panColor) {
  drawLine(ctx, x, 158, x, y - 26, '#5d6d7e', 5);
  fillCircle(ctx, x, y, 27, panColor);
  fillCircle(ctx, x, y, 20, '#dfe6ea');
  fillCircle(ctx, x, y, 13, '#c3ced6');
  drawLine(ctx, x, y - 27, x, y - 40, '#33566b', 8);
}

function drawHangingPans(ctx, changed) {
  drawLine(ctx, 240, 158, 412, 158, '#5d6d7e', 6);
  fillCircle(ctx, 240, 158, 6, '#33566b');
  fillCircle(ctx, 412, 158, 6, '#33566b');
  drawHangingPan(ctx, 272, 206, '#e07a3e');
  // DIFFERENCE pan-missing: the middle pan is gone on the right picture.
  if (!changed.has('pan-missing')) drawHangingPan(ctx, 340, 206, '#4361ee');
  // Ladle and spatula hanging at the end of the rail.
  drawLine(ctx, 392, 158, 392, 206, '#5d6d7e', 5);
  fillEllipse(ctx, 392, 220, 13, 16, '#dfe6ea');
  drawLine(ctx, 412, 158, 412, 198, '#8a5a30', 6);
  fillRoundedRect(ctx, 402, 198, 20, 30, 7, '#f4a259');
}

function drawKitchenCounter(ctx) {
  // Counter run with cabinet doors along the left and center.
  fillRoundedRect(ctx, 22, 330, 420, 18, 7, '#8a5a30');
  fillRoundedRect(ctx, 28, 348, 408, 104, 8, '#5e8c7b');
  [58, 158, 258].forEach((x) => {
    fillRoundedRect(ctx, x, 362, 84, 76, 8, '#4c7a68');
    fillCircle(ctx, x + 70, 400, 5, '#ffd166');
  });
  fillRoundedRect(ctx, 358, 362, 64, 76, 8, '#33566b');
  fillRoundedRect(ctx, 366, 372, 48, 34, 5, '#16232c');
  drawLine(ctx, 366, 420, 414, 420, '#dfe6ea', 5);
  // Stove burners and a kettle on the counter.
  fillEllipse(ctx, 92, 338, 34, 8, '#33566b');
  fillEllipse(ctx, 168, 338, 28, 7, '#33566b');
  fillEllipse(ctx, 92, 318, 27, 20, '#ef476f');
  fillPolygon(ctx, [[68, 314], [48, 300], [70, 302]], '#d63d63');
  drawCurve(ctx, 74, 304, 92, 284, 110, 304, '#33566b', 6);
  fillCircle(ctx, 92, 296, 6, '#33566b');
  // Toaster with toast.
  fillRoundedRect(ctx, 196, 306, 52, 30, 9, '#ffd166');
  fillRoundedRect(ctx, 206, 286, 32, 26, 9, '#f2c078');
  fillRoundedRect(ctx, 212, 292, 20, 14, 6, '#ffe3b3');
  // Vase of flowers on the counter.
  fillPolygon(ctx, [[300, 336], [322, 336], [316, 304], [306, 304]], '#118ab2');
  drawFlower(ctx, 296, 290, '#ff8fab', '#ffd166', 0.95);
  drawFlower(ctx, 314, 280, '#c77dff', '#ffd166', 1.05);
  drawFlower(ctx, 330, 292, '#ffd166', '#fb8500', 0.9);
}

function drawFridge(ctx, changed) {
  fillRoundedRect(ctx, 460, 232, 116, 272, 14, '#bde0fe');
  fillRoundedRect(ctx, 460, 232, 116, 272, 14, 'rgba(255,255,255,0.18)');
  drawLine(ctx, 460, 330, 576, 330, '#7fb3d9', 5);
  drawLine(ctx, 468, 262, 468, 314, '#5d8fb3', 7);
  drawLine(ctx, 468, 352, 468, 420, '#5d8fb3', 7);
  // Shopping list note held by magnets.
  ctx.save();
  ctx.translate(528, 392);
  ctx.rotate(-0.06);
  fillRoundedRect(ctx, -30, -42, 60, 84, 4, '#ffffff');
  ctx.strokeStyle = '#b9c6cc';
  ctx.lineWidth = 3;
  [-22, -6, 10, 26].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.lineTo(20, y);
    ctx.stroke();
  });
  ctx.restore();
  // DIFFERENCE magnet-color: the star magnet is yellow left, violet right.
  const starColor = changed.has('magnet-color') ? '#7b2cbf' : '#ffd60a';
  drawStarMagnet(ctx, 524, 286, 17, starColor);
  fillCircle(ctx, 488, 276, 9, '#ef476f');
  fillCircle(ctx, 556, 306, 9, '#06d6a0');
  fillCircle(ctx, 492, 312, 8, '#fb8500');
  // Fruit bowl magnet row on the freezer door.
  fillCircle(ctx, 500, 452, 10, '#e63946');
  fillCircle(ctx, 528, 452, 10, '#ffd166');
  fillCircle(ctx, 556, 452, 10, '#43aa6b');
}

function drawStarMagnet(ctx, x, y, radius, color) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.5;
    points.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
  }
  fillPolygon(ctx, points, color);
  fillCircle(ctx, x, y, 4, 'rgba(255,255,255,0.8)');
}

function drawTeaTable(ctx, changed) {
  // Chairs behind the table.
  fillRoundedRect(ctx, 128, 372, 16, 96, 7, '#a9713f');
  fillRoundedRect(ctx, 404, 372, 16, 96, 7, '#a9713f');
  fillRoundedRect(ctx, 118, 366, 36, 14, 7, '#b97f4a');
  fillRoundedRect(ctx, 394, 366, 36, 14, 7, '#b97f4a');
  // Table with a checkered cloth.
  fillPolygon(ctx, [[108, 420], [442, 420], [466, 472], [84, 472]], '#ffffff');
  ctx.fillStyle = 'rgba(239,71,111,0.35)';
  for (let i = 0; i < 6; i++) {
    fillPolygon(ctx, [
      [108 + i * 56, 420], [136 + i * 56, 420],
      [146 + i * 56, 472], [104 + i * 56, 472],
    ], 'rgba(239,71,111,0.35)');
  }
  drawLine(ctx, 128, 472, 120, 522, '#8a5a30', 11);
  drawLine(ctx, 424, 472, 432, 522, '#8a5a30', 11);
  drawFruitBowl(ctx, changed);
  drawTeacup(ctx, changed);
  drawTeapot(ctx);
  drawBirthdayCake(ctx, changed);
}

function drawFruitBowl(ctx, changed) {
  // Apples and an orange piled in the bowl.
  fillCircle(ctx, 140, 402, 15, '#e63946');
  fillCircle(ctx, 172, 402, 15, '#fb8500');
  fillCircle(ctx, 156, 388, 15, '#ffd166');
  fillEllipse(ctx, 150, 376, 9, 5, '#40916c', -0.5);
  // DIFFERENCE banana-missing: the banana on top is gone on the right picture.
  if (!changed.has('banana-missing')) {
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(156, 372, 30, Math.PI * 0.08, Math.PI * 0.72);
    ctx.stroke();
    ctx.strokeStyle = '#e8b90a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(156, 372, 30, Math.PI * 0.14, Math.PI * 0.66);
    ctx.stroke();
  }
  fillPolygon(ctx, [[112, 414], [200, 414], [184, 440], [128, 440]], '#118ab2');
  fillEllipse(ctx, 156, 414, 44, 9, '#0b6e8f');
}

function drawTeacup(ctx, changed) {
  // DIFFERENCE cup-color: red cup on the left, green cup on the right.
  const cupColor = changed.has('cup-color') ? '#06d6a0' : '#ef476f';
  fillEllipse(ctx, 238, 438, 30, 8, '#ffffff');
  fillPolygon(ctx, [[216, 406], [260, 406], [254, 434], [222, 434]], cupColor);
  fillEllipse(ctx, 238, 406, 22, 6, '#8a5a30');
  ctx.strokeStyle = cupColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(266, 419, 11, -Math.PI * 0.45, Math.PI * 0.5);
  ctx.stroke();
  // Steam curls.
  drawCurve(ctx, 230, 394, 222, 380, 230, 366, 'rgba(120,150,160,0.75)', 4);
  drawCurve(ctx, 248, 394, 240, 380, 248, 366, 'rgba(120,150,160,0.75)', 4);
}

function drawTeapot(ctx) {
  fillEllipse(ctx, 308, 418, 34, 26, '#7b2cbf');
  fillEllipse(ctx, 308, 396, 18, 9, '#9d4edd');
  fillCircle(ctx, 308, 388, 7, '#ffd166');
  fillPolygon(ctx, [[278, 410], [254, 392], [276, 396]], '#7b2cbf');
  ctx.strokeStyle = '#7b2cbf';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(344, 416, 16, -Math.PI * 0.5, Math.PI * 0.55);
  ctx.stroke();
  fillCircle(ctx, 296, 414, 5, 'rgba(255,255,255,0.65)');
  fillCircle(ctx, 316, 426, 5, 'rgba(255,255,255,0.65)');
}

function drawBirthdayCake(ctx, changed) {
  // Cake stand and two frosted layers.
  drawLine(ctx, 392, 446, 392, 462, '#b9c6cc', 7);
  fillEllipse(ctx, 392, 464, 30, 7, '#dfe6ea');
  fillEllipse(ctx, 392, 446, 52, 10, '#ffffff');
  fillRoundedRect(ctx, 348, 404, 88, 40, 9, '#ff8fab');
  fillRoundedRect(ctx, 360, 372, 64, 36, 9, '#ffd6e0');
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) fillCircle(ctx, 356 + i * 15, 406, 8, '#ffffff');
  for (let i = 0; i < 5; i++) fillCircle(ctx, 368 + i * 13, 374, 7, '#ffffff');
  // Cherries along the top edge.
  [368, 392, 416].forEach((x) => fillCircle(ctx, x, 366, 7, '#d62828'));
  // Candles: DIFFERENCE candle-missing removes the middle one.
  drawCandle(ctx, 366, 372, '#118ab2');
  if (!changed.has('candle-missing')) drawCandle(ctx, 392, 372, '#ffd60a');
  drawCandle(ctx, 418, 372, '#06d6a0');
}

function drawCandle(ctx, x, baseY, color) {
  fillRoundedRect(ctx, x - 5, baseY - 30, 10, 30, 4, color);
  fillEllipse(ctx, x, baseY - 40, 6, 10, '#ffb703');
  fillEllipse(ctx, x, baseY - 38, 3, 6, '#ffe89a');
}

function drawCatOnRug(ctx, changed) {
  // Grey cat sitting on the rug, tail wrapped around its paws.
  fillEllipse(ctx, 104, 522, 46, 11, 'rgba(0,0,0,0.14)');
  fillEllipse(ctx, 104, 492, 34, 34, '#8d99ae');
  fillEllipse(ctx, 104, 502, 20, 22, '#e8edf2');
  fillCircle(ctx, 104, 448, 27, '#8d99ae');
  fillPolygon(ctx, [[84, 434], [86, 410], [100, 426]], '#8d99ae');
  fillPolygon(ctx, [[124, 434], [122, 410], [108, 426]], '#8d99ae');
  fillPolygon(ctx, [[88, 430], [89, 418], [97, 427]], '#ffc8dd');
  fillPolygon(ctx, [[120, 430], [119, 418], [111, 427]], '#ffc8dd');
  fillCircle(ctx, 94, 447, 3.6, '#21303a');
  fillCircle(ctx, 114, 447, 3.6, '#21303a');
  fillPolygon(ctx, [[100, 456], [108, 456], [104, 461]], '#ef476f');
  drawCurve(ctx, 88, 464, 96, 470, 104, 465, '#5d6d7e', 3);
  drawCurve(ctx, 120, 464, 112, 470, 104, 465, '#5d6d7e', 3);
  drawCurve(ctx, 136, 516, 162, 512, 164, 488, '#7c8a9c', 11);
  fillEllipse(ctx, 86, 524, 14, 7, '#e8edf2');
  fillEllipse(ctx, 122, 524, 14, 7, '#e8edf2');
  // DIFFERENCE cat-bow: pink bow on the left, blue bow on the right.
  const bowColor = changed.has('cat-bow') ? '#4361ee' : '#ff5d8f';
  fillPolygon(ctx, [[104, 476], [84, 464], [84, 488]], bowColor);
  fillPolygon(ctx, [[104, 476], [124, 464], [124, 488]], bowColor);
  fillCircle(ctx, 104, 476, 7, bowColor);
  fillCircle(ctx, 104, 476, 3.4, '#ffffff');
}
