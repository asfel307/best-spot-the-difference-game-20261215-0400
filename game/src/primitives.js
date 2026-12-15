// primitives.js - small canvas drawing helpers shared by every scene.
// All artwork in Twin Picture Hunt is procedural vector drawing: no image
// files, no fonts to download, nothing fetched from the network.

/** Trace a rounded rectangle path (does not fill or stroke it). */
export function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/** Fill a rounded rectangle. */
export function fillRoundedRect(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color;
  roundedRectPath(ctx, x, y, width, height, radius);
  ctx.fill();
}

/** Fill a circle. */
export function fillCircle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Stroke a circle outline. */
export function strokeCircle(ctx, x, y, radius, color, lineWidth) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

/** Fill an ellipse. */
export function fillEllipse(ctx, x, y, radiusX, radiusY, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
  ctx.fill();
}

/** Fill a polygon from a flat list of [x, y] points. */
export function fillPolygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

/** Draw a straight line with round caps. */
export function drawLine(ctx, x1, y1, x2, y2, color, lineWidth) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** Draw a quadratic curve with round caps. */
export function drawCurve(ctx, x1, y1, controlX, controlY, x2, y2, color, lineWidth) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(controlX, controlY, x2, y2);
  ctx.stroke();
}

/** Vertical two-stop gradient fill for a rectangle (skies, walls, water). */
export function fillVerticalGradient(ctx, x, y, width, height, topColor, bottomColor) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + height);
  gradient.addColorStop(0, topColor);
  gradient.addColorStop(1, bottomColor);
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, width, height);
}

/** Draw text with a single call; alignment and baseline default to centered. */
export function drawText(ctx, text, x, y, options = {}) {
  const {
    size = 20,
    weight = 'bold',
    color = '#21303a',
    align = 'center',
    baseline = 'middle',
    family = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif',
  } = options;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
}

/** A soft puffy cloud made of overlapping circles. */
export function drawCloud(ctx, x, y, scale, color = 'rgba(255,255,255,0.95)') {
  fillEllipse(ctx, x, y, 46 * scale, 20 * scale, color);
  fillCircle(ctx, x - 28 * scale, y + 4 * scale, 20 * scale, color);
  fillCircle(ctx, x + 4 * scale, y - 12 * scale, 26 * scale, color);
  fillCircle(ctx, x + 32 * scale, y + 3 * scale, 19 * scale, color);
}

/** A simple five-petal flower with a contrasting center. */
export function drawFlower(ctx, x, y, petalColor, centerColor = '#ffd166', scale = 1) {
  drawLine(ctx, x, y + 6 * scale, x, y + 22 * scale, '#2e7d4f', 3 * scale);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
    fillCircle(
      ctx,
      x + Math.cos(angle) * 8 * scale,
      y + Math.sin(angle) * 8 * scale,
      7 * scale,
      petalColor,
    );
  }
  fillCircle(ctx, x, y, 5.5 * scale, centerColor);
}

/** A small bird silhouette: two arcs like a distant gull. */
export function drawBird(ctx, x, y, scale, color = '#33566b') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

/** A four-point sparkle star, used for hint glints and victory confetti. */
export function drawSparkle(ctx, x, y, radius, color) {
  fillPolygon(ctx, [
    [x, y - radius],
    [x + radius * 0.28, y - radius * 0.28],
    [x + radius, y],
    [x + radius * 0.28, y + radius * 0.28],
    [x, y + radius],
    [x - radius * 0.28, y + radius * 0.28],
    [x - radius, y],
    [x - radius * 0.28, y - radius * 0.28],
  ], color);
}

/** Deterministic pseudo-random generator so staged screenshots never change. */
export function seededRandom(seed) {
  let state = seed >>> 0 || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
