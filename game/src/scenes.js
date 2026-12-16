// Six hand-drawn vector scenes. Each scene is drawn twice: once as the original
// (side 0) and once with its differences applied (side 1). A difference is a
// small, named change at a known spot, so the game can test clicks against it
// and ring it on both pictures once found. Scene space is 580x510.

export const SCENE_W = 580;
export const SCENE_H = 510;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circle(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill;
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function cloud(c, x, y, s, fill = '#ffffff') {
  // Soft underside first, so clouds sit in the sky instead of floating flat.
  ellipse(c, x, y + 9 * s, 40 * s, 16 * s, 'rgba(120,150,190,0.35)');
  ellipse(c, x, y, 42 * s, 20 * s, fill);
  ellipse(c, x - 30 * s, y + 6 * s, 30 * s, 15 * s, fill);
  ellipse(c, x + 32 * s, y + 6 * s, 32 * s, 16 * s, fill);
  ellipse(c, x - 8 * s, y - 10 * s, 24 * s, 13 * s, fill);
}
function tree(c, x, y, s, leaf = '#3e9b4f', trunk = '#7a4a2b') {
  rect(c, x - 6 * s, y - 46 * s, 12 * s, 46 * s, trunk);
  circle(c, x, y - 78 * s, 38 * s, leaf);
  circle(c, x - 30 * s, y - 52 * s, 26 * s, leaf);
  circle(c, x + 30 * s, y - 52 * s, 26 * s, leaf);
  // Sunlit patches on the canopy, offset toward the light.
  circle(c, x - 14 * s, y - 92 * s, 13 * s, 'rgba(255,255,255,0.20)');
  circle(c, x - 38 * s, y - 60 * s, 8 * s, 'rgba(255,255,255,0.16)');
}
function flower(c, x, y, petal, s = 1) {
  line(c, x, y, x, y - 16 * s, '#2f7d3c', 3 * s);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circle(c, x + Math.cos(a) * 7 * s, y - 20 * s + Math.sin(a) * 7 * s, 6 * s, petal);
  }
  circle(c, x, y - 20 * s, 4.5 * s, '#ffd94d');
}
function bird(c, x, y, s, fill) {
  ellipse(c, x, y, 16 * s, 11 * s, fill);
  circle(c, x + 14 * s, y - 8 * s, 8 * s, fill);
  tri(c, x + 21 * s, y - 8 * s, x + 32 * s, y - 5 * s, x + 21 * s, y - 2 * s, '#f39c2c');
  circle(c, x + 16 * s, y - 10 * s, 2 * s, '#1c1c28');
  ellipse(c, x - 2 * s, y - 2 * s, 10 * s, 6 * s, 'rgba(0,0,0,0.18)', -0.4);
  tri(c, x - 14 * s, y, x - 28 * s, y - 8 * s, x - 26 * s, y + 4 * s, fill);
}
function star(c, x, y, r, fill) {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}

// ---------------------------------------------------------------- harbor
function drawHarbor(c, d) {
  const sky = c.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#8fd3f4'); sky.addColorStop(1, '#dff6ff');
  c.fillStyle = sky; c.fillRect(0, 0, SCENE_W, 330);
  circle(c, 492, 74, 36, '#ffd94d');                       // sun
  if (!d.has('sunface')) { circle(c, 480, 66, 4, '#8a5a00'); circle(c, 504, 66, 4, '#8a5a00'); }
  cloud(c, 120, 70, 1); cloud(c, 330, 48, 0.75);
  if (!d.has('cloud')) cloud(c, 452, 140, 0.6);
  bird(c, 205, 118, 0.8, '#ffffff');
  bird(c, 268, 92, 0.65, d.has('bird') ? '#ff8fab' : '#ffffff');
  // lighthouse
  rect(c, 56, 330, 96, 26, '#8d99ae');
  for (let i = 0; i < 4; i++) rect(c, 72 + i * 3, 330 - (i + 1) * 44, 64 - i * 6, 44, i % 2 ? '#f4f6f8' : '#e63946');
  rect(c, 84, 118, 40, 36, '#2b2d42');
  circle(c, 104, 136, 12, '#ffe66d');
  tri(c, 76, 118, 132, 118, 104, 88, '#2b2d42');
  if (!d.has('window')) { rr(c, 94, 238, 20, 26, 9); c.fillStyle = '#2b2d42'; c.fill(); }
  // sea
  const sea = c.createLinearGradient(0, 330, 0, SCENE_H);
  sea.addColorStop(0, '#2a9d8f'); sea.addColorStop(1, '#17616b');
  c.fillStyle = sea; c.fillRect(0, 330, SCENE_W, SCENE_H - 330);
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3; c.lineCap = 'round';
  for (const [x, y, w] of [[180, 368, 44], [330, 352, 34], [470, 384, 50], [230, 448, 40], [420, 466, 36], [90, 478, 30]]) {
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 8, x + w, y); c.stroke();
  }
  // sailboat
  const bx = 330, by = 408;
  tri(c, bx, by - 118, bx, by - 8, bx + 74, by - 8, d.has('sail') ? '#ffd166' : '#ffffff');
  tri(c, bx - 8, by - 96, bx - 8, by - 8, bx - 58, by - 8, '#ffe9ec');
  line(c, bx, by - 126, bx, by + 6, '#5b3a29', 5);
  if (!d.has('flag')) tri(c, bx, by - 126, bx + 34, by - 116, bx, by - 106, '#e63946');
  c.fillStyle = '#9c4a2f'; c.beginPath();
  c.moveTo(bx - 84, by); c.lineTo(bx + 92, by); c.lineTo(bx + 62, by + 34); c.lineTo(bx - 52, by + 34); c.closePath(); c.fill();
  rect(c, bx - 84, by, 176, 9, '#c96f4a');
  circle(c, bx - 30, by + 18, 7, '#ffe66d'); circle(c, bx + 4, by + 18, 7, '#ffe66d');
  if (!d.has('porthole')) circle(c, bx + 38, by + 18, 7, '#ffe66d');
  // buoy + fish
  ellipse(c, 508, 452, 26, 16, '#e63946'); rect(c, 494, 430, 28, 12, '#f4f6f8');
  if (!d.has('fish')) {
    ellipse(c, 168, 452, 24, 11, '#ffb703');
    tri(c, 146, 452, 128, 440, 128, 464, '#fb8500');
    circle(c, 180, 449, 3, '#1c1c28');
  }
}

// ---------------------------------------------------------------- garden
function drawGarden(c, d) {
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#aee7ff'); sky.addColorStop(1, '#f2fbff');
  c.fillStyle = sky; c.fillRect(0, 0, SCENE_W, 310);
  circle(c, 84, 72, 34, '#ffd94d');
  cloud(c, 300, 64, 0.9); cloud(c, 478, 104, 0.7);
  rect(c, 0, 310, SCENE_W, 200, '#69b455');
  ellipse(c, 120, 356, 190, 42, '#7cc464'); ellipse(c, 480, 340, 170, 36, '#7cc464');
  // house
  rect(c, 196, 196, 188, 140, '#fff3d6');
  tri(c, 176, 200, 404, 200, 290, 108, d.has('roof') ? '#7c5cbf' : '#d1495b');
  rect(c, 338, 122, 26, 48, '#b08968');
  if (!d.has('smoke')) { circle(c, 356, 104, 12, 'rgba(255,255,255,0.9)'); circle(c, 368, 84, 16, 'rgba(255,255,255,0.75)'); }
  rr(c, 268, 258, 46, 78, 8); c.fillStyle = '#8a5a33'; c.fill();
  circle(c, 304, 300, 4, '#ffd94d');
  for (const wx of [216, 330]) {
    rect(c, wx, 222, 36, 36, '#bfe9ff');
    line(c, wx + 18, 222, wx + 18, 258, '#8a5a33', 4); line(c, wx, 240, wx + 36, 240, '#8a5a33', 4);
    rect(c, wx - 3, 258, 42, 8, '#8a5a33');
  }
  if (!d.has('curtain')) rect(c, 330, 222, 36, 14, '#ff8fab');
  // path + fence
  c.fillStyle = '#e8dcc0'; c.beginPath();
  c.moveTo(272, 336); c.lineTo(312, 336); c.lineTo(344, 510); c.lineTo(238, 510); c.closePath(); c.fill();
  for (let x = 16; x < 560; x += 44) {
    if (x > 220 && x < 360) continue;
    rect(c, x, 330, 10, 52, '#f7ede2'); tri(c, x - 2, 330, x + 12, 330, x + 5, 316, '#f7ede2');
  }
  rect(c, 0, 348, 580, 8, '#e9dcc9');
  tree(c, 96, 420, 1.25);
  if (!d.has('apples')) { circle(c, 74, 316, 8, '#e63946'); circle(c, 118, 300, 8, '#e63946'); circle(c, 96, 344, 8, '#e63946'); }
  tree(c, 492, 430, 1.05, '#57a773');
  // cat on path
  const cx = 420, cy = 452;
  ellipse(c, cx, cy, 34, 20, '#f4a259');
  circle(c, cx + 32, cy - 16, 17, '#f4a259');
  tri(c, cx + 20, cy - 28, cx + 26, cy - 44, cx + 32, cy - 28, '#f4a259');
  tri(c, cx + 36, cy - 28, cx + 44, cy - 42, cx + 48, cy - 26, '#f4a259');
  circle(c, cx + 38, cy - 18, 2.6, '#1c1c28');
  if (!d.has('tail')) { c.strokeStyle = '#f4a259'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 32, cy); c.quadraticCurveTo(cx - 58, cy - 26, cx - 46, cy - 48); c.stroke(); }
  if (d.has('collar')) { c.strokeStyle = '#4361ee'; c.lineWidth = 6; c.beginPath(); c.arc(cx + 30, cy - 8, 15, 0.3, 2.4); c.stroke(); }
  // flowers + butterfly
  flower(c, 60, 486, '#ff5d8f', 1.1); flower(c, 140, 470, '#ffd166'); flower(c, 196, 492, '#c77dff', 1.15);
  flower(c, 520, 488, '#ff5d8f'); flower(c, 462, 500, '#4cc9f0', 1.1);
  if (!d.has('tulip')) flower(c, 356, 486, '#ef476f', 1.25);
  const bx = 168, by = 168;
  ellipse(c, bx - 14, by, 15, 9, '#c77dff', -0.6); ellipse(c, bx + 14, by, 15, 9, d.has('wing') ? '#ffd166' : '#c77dff', 0.6);
  ellipse(c, bx, by + 4, 4, 13, '#3a2e4f');
}

// ---------------------------------------------------------------- kitchen
function drawKitchen(c, d) {
  rect(c, 0, 0, SCENE_W, 360, '#ffe8d6');
  rect(c, 0, 360, SCENE_W, 150, '#c98f5f');
  for (let x = 0; x < 580; x += 72) line(c, x, 360, x - 30, 510, 'rgba(0,0,0,0.12)', 3);
  // window
  rect(c, 356, 44, 176, 168, '#aee7ff'); rect(c, 356, 44, 176, 168, 'rgba(0,0,0,0)');
  c.strokeStyle = '#8a5a33'; c.lineWidth = 10; c.strokeRect(356, 44, 176, 168);
  line(c, 444, 44, 444, 212, '#8a5a33', 7); line(c, 356, 128, 532, 128, '#8a5a33', 7);
  circle(c, 492, 84, 20, '#ffd94d'); cloud(c, 408, 92, 0.55);
  if (!d.has('birdwin')) bird(c, 404, 168, 0.7, '#4361ee');
  rect(c, 346, 212, 196, 12, '#8a5a33');
  flower(c, 392, 214, '#ff5d8f', 0.9);
  if (!d.has('herb')) { rect(c, 476, 188, 34, 26, '#d1495b'); circle(c, 493, 178, 18, '#3e9b4f'); }
  // cabinets + counter
  rect(c, 28, 56, 264, 104, '#5e8c7b');
  for (let i = 0; i < 3; i++) {
    rr(c, 40 + i * 86, 68, 74, 80, 6); c.fillStyle = '#6fa38d'; c.fill();
    circle(c, 104 + i * 86, 108, 5, '#ffd94d');
  }
  rect(c, 20, 268, 540, 22, '#8a5a33');
  rect(c, 28, 290, 524, 130, '#5e8c7b');
  for (let i = 0; i < 4; i++) { rr(c, 42 + i * 130, 304, 112, 100, 6); c.fillStyle = '#54806d'; c.fill(); }
  // stove + kettle
  rect(c, 56, 238, 128, 30, '#2b2d42');
  circle(c, 88, 253, 13, '#45475e'); circle(c, 150, 253, 13, '#45475e');
  ellipse(c, 88, 222, 30, 24, d.has('kettle') ? '#4361ee' : '#e63946');
  tri(c, 112, 214, 136, 200, 116, 232, d.has('kettle') ? '#4361ee' : '#e63946');
  c.strokeStyle = '#2b2d42'; c.lineWidth = 6; c.beginPath(); c.arc(88, 206, 20, Math.PI, 0); c.stroke();
  if (!d.has('steam')) { c.strokeStyle = 'rgba(120,140,160,0.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(132, 192); c.quadraticCurveTo(140, 176, 132, 160); c.stroke(); }
  // fruit bowl
  c.fillStyle = '#4361ee'; c.beginPath(); c.arc(268, 244, 46, 0.15 * Math.PI, 0.85 * Math.PI); c.closePath(); c.fill();
  circle(c, 240, 232, 17, '#ffb703'); circle(c, 272, 224, 17, '#e63946'); circle(c, 300, 234, 16, '#8ac926');
  if (!d.has('banana')) { c.strokeStyle = '#ffd94d'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(238, 220); c.quadraticCurveTo(268, 196, 302, 214); c.stroke(); }
  // clock + picture
  circle(c, 160, 200, 30, '#ffffff'); c.strokeStyle = '#2b2d42'; c.lineWidth = 5; c.beginPath(); c.arc(160, 200, 30, 0, Math.PI * 2); c.stroke();
  line(c, 160, 200, 160, 182, '#2b2d42', 4);
  line(c, 160, 200, d.has('clock') ? 146 : 174, d.has('clock') ? 212 : 208, '#2b2d42', 4);
  // cat on rug + mug
  ellipse(c, 300, 468, 150, 30, '#d1495b'); ellipse(c, 300, 468, 112, 20, '#ef7d9b');
  const cx = 300, cy = 452;
  ellipse(c, cx, cy, 40, 22, '#6c757d'); circle(c, cx + 38, cy - 18, 19, '#6c757d');
  tri(c, cx + 24, cy - 32, cx + 30, cy - 50, cx + 38, cy - 32, '#6c757d');
  tri(c, cx + 42, cy - 32, cx + 52, cy - 48, cx + 56, cy - 30, '#6c757d');
  circle(c, cx + 45, cy - 20, 3, '#ffd94d');
  if (!d.has('mug')) { rect(c, 448, 238, 30, 30, '#ffd166'); c.strokeStyle = '#ffd166'; c.lineWidth = 6; c.beginPath(); c.arc(484, 253, 11, -1.2, 1.2); c.stroke(); }
  if (d.has('spoon')) line(c, 500, 268, 516, 232, '#adb5bd', 7);
}

// ---------------------------------------------------------------- space
function drawSpace(c, d) {
  const bg = c.createLinearGradient(0, 0, 0, SCENE_H);
  bg.addColorStop(0, '#0d1230'); bg.addColorStop(1, '#2a1e5c');
  c.fillStyle = bg; c.fillRect(0, 0, SCENE_W, SCENE_H);
  const stars = [[40, 60], [120, 140], [210, 50], [300, 110], [390, 44], [520, 70], [70, 250], [540, 220], [250, 190], [460, 300], [90, 360], [330, 330]];
  for (const [x, y] of stars) star(c, x, y, 6, '#ffe66d');
  if (!d.has('bigstar')) star(c, 176, 96, 13, '#ffd166');
  // planet
  circle(c, 448, 150, 74, d.has('planet') ? '#ff8fab' : '#7b6fd6');
  ellipse(c, 420, 122, 26, 15, 'rgba(255,255,255,0.28)', -0.4);
  ellipse(c, 478, 182, 20, 12, 'rgba(0,0,0,0.18)', -0.4);
  c.strokeStyle = '#ffd166'; c.lineWidth = 11;
  c.beginPath(); c.ellipse(448, 158, 118, 30, -0.22, 0.15 * Math.PI, 0.92 * Math.PI); c.stroke();
  c.beginPath(); c.ellipse(448, 158, 118, 30, -0.22, 1.08 * Math.PI, 1.9 * Math.PI); c.stroke();
  // moon
  circle(c, 96, 420, 62, '#e8e6df'); circle(c, 76, 400, 13, '#cfccc2'); circle(c, 118, 442, 10, '#cfccc2');
  if (!d.has('flag')) { line(c, 96, 420, 96, 366, '#adb5bd', 4); tri(c, 96, 366, 132, 376, 96, 388, '#e63946'); }
  // rocket
  const rx = 268, ry = 300;
  c.save(); c.translate(rx, ry); c.rotate(0.5);
  ellipse(c, 0, 0, 42, 96, '#f4f6f8');
  tri(c, -40, -52, 40, -52, 0, -128, '#e63946');
  circle(c, 0, -28, 22, '#8fd3f4'); c.strokeStyle = '#adb5bd'; c.lineWidth = 6; c.beginPath(); c.arc(0, -28, 22, 0, Math.PI * 2); c.stroke();
  if (!d.has('alien')) { circle(c, 0, -24, 11, '#8ac926'); circle(c, -4, -28, 2.4, '#1c1c28'); circle(c, 4, -28, 2.4, '#1c1c28'); }
  tri(c, -38, 40, -78, 104, -34, 92, '#e63946');
  tri(c, 38, 40, 78, 104, 34, 92, d.has('fin') ? '#4361ee' : '#e63946');
  rect(c, -30, 84, 60, 16, '#adb5bd');
  tri(c, -24, 100, 24, 100, 0, 168, '#ffb703');
  tri(c, -13, 100, 13, 100, 0, 140, '#fb8500');
  c.restore();
  // astronaut cat
  const ax = 468, ay = 412;
  circle(c, ax, ay, 40, 'rgba(200,230,255,0.35)');
  c.strokeStyle = '#e8e6df'; c.lineWidth = 5; c.beginPath(); c.arc(ax, ay, 40, 0, Math.PI * 2); c.stroke();
  circle(c, ax, ay + 4, 26, '#f4a259');
  tri(c, ax - 20, ay - 14, ax - 14, ay - 34, ax - 4, ay - 18, '#f4a259');
  tri(c, ax + 20, ay - 14, ax + 14, ay - 34, ax + 4, ay - 18, '#f4a259');
  circle(c, ax - 9, ay, 3.4, '#1c1c28'); circle(c, ax + 9, ay, 3.4, '#1c1c28');
  ellipse(c, ax, ay + 12, 6, 4, '#ff8fab');
  if (d.has('patch')) star(c, ax + 30, ay + 34, 10, '#ffd166');
  // satellite
  rect(c, 128, 250, 44, 30, '#adb5bd');
  rect(c, 66, 254, 54, 22, '#4361ee'); rect(c, 180, 254, 54, 22, d.has('panel') ? '#8ac926' : '#4361ee');
  line(c, 150, 250, 150, 222, '#adb5bd', 4); circle(c, 150, 218, 6, '#e63946');
}

// ---------------------------------------------------------------- forest
function drawForest(c, d) {
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#ffe9b8'); sky.addColorStop(1, '#fff7e0');
  c.fillStyle = sky; c.fillRect(0, 0, SCENE_W, 320);
  circle(c, 500, 70, 34, '#ffb703');
  cloud(c, 140, 66, 0.85);
  rect(c, 0, 320, SCENE_W, 190, '#4e7a3a');
  ellipse(c, 290, 470, 330, 66, '#5d8f46');
  for (const [x, s] of [[52, 1.5], [140, 1.15], [452, 1.35], [536, 1.6]]) {
    rect(c, x - 8 * s, 330 - 60 * s, 16 * s, 90 * s, '#6b4226');
    tri(c, x - 52 * s, 330 - 40 * s, x + 52 * s, 330 - 40 * s, x, 330 - 150 * s, '#2f6b33');
    tri(c, x - 42 * s, 330 - 105 * s, x + 42 * s, 330 - 105 * s, x, 330 - 195 * s, '#38803e');
  }
  // tent
  tri(c, 196, 420, 384, 420, 290, 268, d.has('tent') ? '#4361ee' : '#f4842c');
  tri(c, 248, 420, 332, 420, 290, 330, '#7a3b14');
  tri(c, 290, 330, 332, 420, 290, 420, '#5d2c0e');
  line(c, 290, 268, 290, 238, '#6b4226', 4);
  if (!d.has('pennant')) tri(c, 290, 238, 322, 246, 290, 256, '#e63946');
  // campfire
  line(c, 96, 462, 152, 438, '#6b4226', 10); line(c, 152, 462, 96, 438, '#8a5a33', 10);
  tri(c, 104, 446, 144, 446, 124, 392, '#fb8500');
  tri(c, 114, 446, 136, 446, 124, 410, '#ffd166');
  if (!d.has('smoke2')) { circle(c, 130, 372, 10, 'rgba(255,255,255,0.75)'); circle(c, 142, 348, 14, 'rgba(255,255,255,0.55)'); }
  // owl
  const ox = 452, oy = 300;
  line(c, 404, 330, 520, 318, '#6b4226', 9);
  ellipse(c, ox, oy, 28, 36, '#9c6644');
  circle(c, ox - 11, oy - 14, 11, '#fff3d6'); circle(c, ox + 11, oy - 14, 11, '#fff3d6');
  circle(c, ox - 11, oy - 14, 4.5, '#1c1c28'); circle(c, ox + 11, oy - 14, 4.5, '#1c1c28');
  tri(c, ox - 5, oy - 4, ox + 5, oy - 4, ox, oy + 5, '#f39c2c');
  if (d.has('hat')) { rect(c, ox - 24, oy - 46, 48, 8, '#2b2d42'); rect(c, ox - 15, oy - 72, 30, 28, '#2b2d42'); }
  // mushrooms + fox
  for (const [x, y, s] of [[196, 486, 1], [238, 498, 0.75]]) {
    rect(c, x - 6 * s, y - 18 * s, 12 * s, 18 * s, '#fff3d6');
    c.fillStyle = '#e63946'; c.beginPath(); c.arc(x, y - 18 * s, 20 * s, Math.PI, 0); c.fill();
    circle(c, x - 8 * s, y - 30 * s, 3.5 * s, '#ffffff'); circle(c, x + 7 * s, y - 24 * s, 3 * s, '#ffffff');
  }
  if (!d.has('shroom')) {
    rect(c, 502, 470, 12, 20, '#fff3d6');
    c.fillStyle = '#c77dff'; c.beginPath(); c.arc(508, 470, 21, Math.PI, 0); c.fill();
  }
  const fx = 420, fy = 458;
  ellipse(c, fx, fy, 38, 21, '#f4842c');
  circle(c, fx + 38, fy - 16, 18, '#f4842c');
  tri(c, fx + 26, fy - 28, fx + 30, fy - 48, fx + 38, fy - 30, '#f4842c');
  tri(c, fx + 44, fy - 30, fx + 54, fy - 46, fx + 56, fy - 26, '#f4842c');
  ellipse(c, fx + 48, fy - 8, 12, 8, '#fff3d6');
  circle(c, fx + 44, fy - 20, 3, '#1c1c28');
  if (!d.has('foxtail')) { ellipse(c, fx - 46, fy - 8, 26, 13, '#f4842c', -0.5); ellipse(c, fx - 64, fy - 16, 12, 8, '#fff3d6', -0.5); }
  flower(c, 60, 500, '#ffd166'); flower(c, 330, 496, '#ff5d8f', 1.1);
}

// ---------------------------------------------------------------- city
function drawCity(c, d) {
  const sky = c.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#2b2d5c'); sky.addColorStop(1, '#7b5ea7');
  c.fillStyle = sky; c.fillRect(0, 0, SCENE_W, 380);
  circle(c, 88, 76, 30, '#ffe66d');
  circle(c, 104, 66, 26, '#3a3470');
  for (const [x, y] of [[190, 60], [300, 96], [420, 52], [520, 120], [250, 150]]) star(c, x, y, 6, '#ffffff');
  const buildings = [
    [18, 150, 92, '#3d405b'], [118, 96, 104, '#454a6e'], [230, 176, 84, '#3d405b'],
    [322, 120, 110, '#4a4e73'], [440, 160, 122, '#3d405b'],
  ];
  for (const [x, y, w, col] of buildings) {
    rect(c, x, y, w, 380 - y, col);
    for (let wy = y + 18; wy < 356; wy += 34) {
      for (let wx = x + 12; wx < x + w - 16; wx += 28) {
        const lit = ((wx * 7 + wy * 13) % 5) !== 0;
        rect(c, wx, wy, 16, 20, lit ? '#ffd166' : '#2a2c44');
      }
    }
  }
  if (!d.has('antenna')) { line(c, 170, 96, 170, 52, '#adb5bd', 4); circle(c, 170, 48, 6, '#e63946'); }
  if (d.has('billboard')) { rect(c, 336, 150, 82, 44, '#ff5d8f'); star(c, 377, 172, 15, '#ffffff'); }
  else { rect(c, 336, 150, 82, 44, '#2a2c44'); }
  // street
  rect(c, 0, 380, SCENE_W, 130, '#23233a');
  rect(c, 0, 380, SCENE_W, 14, '#4a4e73');
  for (let x = 14; x < 580; x += 64) rect(c, x, 446, 36, 7, '#ffd166');
  // tram / bus
  const bx = 120, by = 392;
  rr(c, bx, by, 250, 78, 16); c.fillStyle = d.has('bus') ? '#4361ee' : '#e63946'; c.fill();
  for (let i = 0; i < 4; i++) rr(c, bx + 18 + i * 56, by + 14, 44, 34, 6), c.fillStyle = '#bfe9ff', c.fill();
  circle(c, bx + 52, by + 82, 17, '#1c1c28'); circle(c, bx + 52, by + 82, 7, '#adb5bd');
  circle(c, bx + 198, by + 82, 17, '#1c1c28'); circle(c, bx + 198, by + 82, 7, '#adb5bd');
  if (!d.has('headlight')) circle(c, bx + 240, by + 58, 9, '#ffe66d');
  // lamp + cat
  line(c, 470, 470, 470, 340, '#2b2d42', 8);
  line(c, 470, 340, 508, 340, '#2b2d42', 7);
  circle(c, 514, 350, 13, '#ffe66d');
  ellipse(c, 514, 372, 44, 30, 'rgba(255,230,109,0.20)');
  const cx = 470, cy = 478;
  ellipse(c, cx, cy, 30, 17, '#1c1c28'); circle(c, cx + 28, cy - 14, 15, '#1c1c28');
  tri(c, cx + 18, cy - 24, cx + 22, cy - 40, cx + 29, cy - 25, '#1c1c28');
  tri(c, cx + 34, cy - 25, cx + 42, cy - 38, cx + 44, cy - 22, '#1c1c28');
  circle(c, cx + 33, cy - 16, 3, '#8ac926');
  if (!d.has('mooncat')) { c.strokeStyle = '#1c1c28'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 28, cy); c.quadraticCurveTo(cx - 52, cy - 20, cx - 42, cy - 42); c.stroke(); }
  if (!d.has('hydrant')) { rect(c, 52, 448, 22, 34, '#e63946'); circle(c, 63, 446, 12, '#e63946'); rect(c, 44, 458, 38, 9, '#c1121f'); }
}

export const LEVELS = [
  {
    name: 'Harbor Morning', draw: drawHarbor, time: 150,
    diffs: [
      { id: 'sunface', x: 492, y: 74, r: 40, label: "The sun lost its eyes" },
      { id: 'cloud', x: 452, y: 140, r: 52, label: 'A cloud drifted away' },
      { id: 'bird', x: 268, y: 92, r: 38, label: 'A gull turned pink' },
      { id: 'window', x: 104, y: 251, r: 30, label: 'The lighthouse window vanished' },
      { id: 'sail', x: 368, y: 348, r: 62, label: 'The big sail changed colour' },
      { id: 'flag', x: 348, y: 286, r: 34, label: 'The boat flag is gone' },
      { id: 'porthole', x: 368, y: 426, r: 26, label: 'A porthole went missing' },
      { id: 'fish', x: 162, y: 452, r: 38, label: 'The fish swam off' },
    ],
  },
  {
    name: 'Garden Cottage', draw: drawGarden, time: 150,
    diffs: [
      { id: 'roof', x: 290, y: 150, r: 78, label: 'The roof turned purple' },
      { id: 'smoke', x: 360, y: 92, r: 40, label: 'The chimney smoke cleared' },
      { id: 'curtain', x: 348, y: 229, r: 30, label: 'A pink curtain appeared' },
      { id: 'apples', x: 96, y: 318, r: 46, label: 'The apples were picked' },
      { id: 'tail', x: 380, y: 424, r: 40, label: "The cat's tail vanished" },
      { id: 'collar', x: 452, y: 440, r: 30, label: 'The cat got a blue collar' },
      { id: 'tulip', x: 356, y: 466, r: 32, label: 'A tulip went missing' },
      { id: 'wing', x: 182, y: 168, r: 30, label: 'A butterfly wing turned gold' },
    ],
  },
  {
    name: 'Cozy Kitchen', draw: drawKitchen, time: 140,
    diffs: [
      { id: 'birdwin', x: 404, y: 168, r: 38, label: 'The bird left the window' },
      { id: 'herb', x: 493, y: 192, r: 36, label: 'The herb pot vanished' },
      { id: 'kettle', x: 92, y: 220, r: 46, label: 'The kettle turned blue' },
      { id: 'steam', x: 134, y: 176, r: 32, label: 'The steam stopped' },
      { id: 'banana', x: 270, y: 212, r: 44, label: 'The banana was eaten' },
      { id: 'clock', x: 162, y: 202, r: 36, label: 'The clock hands moved' },
      { id: 'mug', x: 466, y: 252, r: 34, label: 'The mug disappeared' },
      { id: 'spoon', x: 508, y: 250, r: 32, label: 'A spoon appeared' },
    ],
  },
  {
    name: 'Cat in Orbit', draw: drawSpace, time: 140,
    diffs: [
      { id: 'bigstar', x: 176, y: 96, r: 30, label: 'The big star burned out' },
      { id: 'planet', x: 448, y: 150, r: 80, label: 'The planet turned pink' },
      { id: 'flag', x: 108, y: 384, r: 40, label: 'The moon flag is gone' },
      { id: 'alien', x: 282, y: 278, r: 36, label: 'The alien left the window' },
      { id: 'fin', x: 305, y: 405, r: 44, label: 'A rocket fin turned blue' },
      { id: 'patch', x: 498, y: 446, r: 30, label: 'A star patch appeared' },
      { id: 'panel', x: 207, y: 265, r: 40, label: 'A solar panel turned green' },
    ],
  },
  {
    name: 'Forest Camp', draw: drawForest, time: 130,
    diffs: [
      { id: 'tent', x: 290, y: 352, r: 84, label: 'The tent turned blue' },
      { id: 'pennant', x: 304, y: 246, r: 32, label: 'The pennant blew away' },
      { id: 'smoke2', x: 136, y: 358, r: 38, label: 'The campfire smoke cleared' },
      { id: 'hat', x: 452, y: 252, r: 40, label: 'The owl got a top hat' },
      { id: 'shroom', x: 508, y: 472, r: 34, label: 'The purple mushroom vanished' },
      { id: 'foxtail', x: 368, y: 442, r: 44, label: "The fox lost its tail" },
    ],
  },
  {
    name: 'City Night', draw: drawCity, time: 130,
    diffs: [
      { id: 'antenna', x: 170, y: 72, r: 36, label: 'The antenna light went out' },
      { id: 'billboard', x: 377, y: 172, r: 52, label: 'The billboard lit up pink' },
      { id: 'bus', x: 245, y: 430, r: 90, label: 'The bus turned blue' },
      { id: 'headlight', x: 360, y: 450, r: 30, label: 'The headlight went dark' },
      { id: 'mooncat', x: 432, y: 456, r: 40, label: "The cat's tail vanished" },
      { id: 'hydrant', x: 63, y: 462, r: 34, label: 'The hydrant disappeared' },
    ],
  },
];
