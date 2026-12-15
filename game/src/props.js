// props.js — the small painted things that populate every scene:
// trees, palms, lanterns, birds, boats, stalls, dragons and friends.
// layoutProps places ~30 of them deterministically per scene; the
// differences (differences.js) then mutate a chosen few on the right
// panel. Every prop is drawn with canvas paths — no image files.
"use strict";
var DC = window.DC || (window.DC = {});

DC.PROP_COLORS = ["#e4572e", "#f2b134", "#2a9d8f", "#e76f9b", "#f4f1de",
  "#7b5ea7", "#4ea5d9", "#d1495b", "#8ac926", "#ff8c42"];

// Zones keep props readable: sky props high, ground props low, and a
// clear stage in the middle where the landmark stands.
DC.PROP_ZONES = {
  bird:    { yMin: 0.06, yMax: 0.30 },
  kite:    { yMin: 0.08, yMax: 0.34 },
  lantern: { yMin: 0.16, yMax: 0.62 },
  flag:    { yMin: 0.30, yMax: 0.66 },
  tree:    { yMin: 0.48, yMax: 0.86 },
  palm:    { yMin: 0.44, yMax: 0.84 },
  house:   { yMin: 0.52, yMax: 0.80 },
  stall:   { yMin: 0.56, yMax: 0.84 },
  boat:    { yMin: 0.62, yMax: 0.88 },
  dragon:  { yMin: 0.66, yMax: 0.90 },
  umbrella:{ yMin: 0.58, yMax: 0.88 },
  drum:    { yMin: 0.70, yMax: 0.92 },
  stone:   { yMin: 0.72, yMax: 0.94 },
  flower:  { yMin: 0.74, yMax: 0.95 }
};

DC.layoutProps = function (scene, sceneIndex, w, h) {
  var rand = DC.seededRandom(DC.sceneSeed(sceneIndex));
  var props = [];
  var count = 30;
  for (var i = 0; i < count; i++) {
    var kind = scene.props[i % scene.props.length];
    var zone = DC.PROP_ZONES[kind] || { yMin: 0.2, yMax: 0.9 };
    // Spread x in shuffled columns so props never stack into a blob.
    var col = (i * 11 + Math.floor(rand() * 5)) % count;
    var x = 0.07 + 0.86 * (col / (count - 1)) + (rand() - 0.5) * 0.03;
    var y = zone.yMin + rand() * (zone.yMax - zone.yMin);
    props.push({
      kind: kind,
      x: Math.round(x * w),
      y: Math.round(y * h),
      size: 15 + Math.floor(rand() * 13),
      color: DC.PROP_COLORS[Math.floor(rand() * DC.PROP_COLORS.length)],
      flip: rand() < 0.5 ? -1 : 1,
      lit: rand() < 0.6
    });
  }
  props.sort(function (a, b) { return a.y - b.y; });
  return props;
};

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}

DC.drawProp = function (ctx, p) {
  var s = p.size, x = p.x, y = p.y, c = p.color;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p.flip, 1);
  ctx.lineCap = "round";
  if (p.kind === "tree") {
    box(ctx, -2, -s * 0.4, 4, s * 0.9, "#5a3d2b");
    circle(ctx, 0, -s * 0.75, s * 0.62, "#2f6b3a");
    circle(ctx, -s * 0.45, -s * 0.45, s * 0.42, "#3d8a4a");
    circle(ctx, s * 0.45, -s * 0.45, s * 0.42, "#357a40");
    circle(ctx, -s * 0.2, -s * 0.8, 3, c); circle(ctx, s * 0.3, -s * 0.6, 3, c);
  } else if (p.kind === "palm") {
    ctx.strokeStyle = "#7a5c3e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, s * 0.6);
    ctx.quadraticCurveTo(s * 0.25, -s * 0.3, s * 0.45, -s * 0.95); ctx.stroke();
    ctx.strokeStyle = "#2f8a4a"; ctx.lineWidth = 3.5;
    for (var i = 0; i < 6; i++) {
      var a = -0.4 - i * 0.5;
      ctx.beginPath(); ctx.moveTo(s * 0.45, -s * 0.95);
      ctx.quadraticCurveTo(s * 0.45 + Math.cos(a) * s * 0.7,
        -s * 0.95 + Math.sin(a) * s * 0.55 - s * 0.25,
        s * 0.45 + Math.cos(a) * s * 1.05,
        -s * 0.95 + Math.sin(a) * s * 0.8 + s * 0.15);
      ctx.stroke();
    }
    circle(ctx, s * 0.38, -s * 0.88, 4, c);
  } else if (p.kind === "lantern") {
    ctx.strokeStyle = "rgba(20,14,40,0.65)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.lineTo(0, -s * 0.62); ctx.stroke();
    if (p.lit) {
      var glow = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 1.15);
      glow.addColorStop(0, "rgba(255,205,110,0.55)");
      glow.addColorStop(1, "rgba(255,205,110,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 0, s * 1.15, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.52, s * 0.66, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.lit ? c : "#6e6280"; ctx.fill();
    ctx.strokeStyle = "rgba(30,20,50,0.55)"; ctx.lineWidth = 1.4;
    for (var r = -1; r <= 1; r++) {
      ctx.beginPath();
      ctx.ellipse(r * s * 0.26, 0, s * 0.26, s * 0.66, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    box(ctx, -s * 0.3, -s * 0.78, s * 0.6, 4, "#3a2a1a");
    box(ctx, -s * 0.3, s * 0.66, s * 0.6, 4, "#3a2a1a");
  } else if (p.kind === "bird") {
    ctx.strokeStyle = c; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(-s * 0.42, 0, s * 0.42, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.42, 0, s * 0.42, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    circle(ctx, 0, s * 0.08, 3.2, c);
  } else if (p.kind === "kite") {
    tri(ctx, 0, -s * 0.85, s * 0.6, 0, 0, s * 0.35, c);
    tri(ctx, 0, -s * 0.85, -s * 0.6, 0, 0, s * 0.35, "#f4f1de");
    tri(ctx, 0, s * 0.35, s * 0.6, 0, 0, s * 0.95, "#2a9d8f");
    tri(ctx, 0, s * 0.35, -s * 0.6, 0, 0, s * 0.95, c);
    ctx.strokeStyle = "rgba(247,236,210,0.8)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, s * 0.95);
    ctx.quadraticCurveTo(s * 0.5, s * 1.5, s * 0.1, s * 2.0); ctx.stroke();
  } else if (p.kind === "flag") {
    ctx.strokeStyle = "#4a3626"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, s * 0.9); ctx.lineTo(0, -s * 1.15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 1.15);
    ctx.quadraticCurveTo(s * 0.75, -s * 0.95, s * 1.25, -s * 1.08);
    ctx.quadraticCurveTo(s * 0.7, -s * 0.72, 0, -s * 0.62);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    circle(ctx, s * 0.42, -s * 0.9, 3.4, "#f7ecd2");
  } else if (p.kind === "flower") {
    ctx.strokeStyle = "#2f7a3a"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, s * 0.6); ctx.lineTo(0, -s * 0.2); ctx.stroke();
    for (var f = 0; f < 6; f++) {
      var fa = f * Math.PI / 3;
      circle(ctx, Math.cos(fa) * s * 0.34, -s * 0.42 + Math.sin(fa) * s * 0.34,
        s * 0.3, c);
    }
    circle(ctx, 0, -s * 0.42, s * 0.24, "#ffd166");
  } else if (p.kind === "stone") {
    ctx.beginPath();
    ctx.moveTo(-s * 0.8, s * 0.4); ctx.lineTo(-s * 0.45, -s * 0.35);
    ctx.lineTo(s * 0.25, -s * 0.55); ctx.lineTo(s * 0.8, s * 0.05);
    ctx.lineTo(s * 0.6, s * 0.4); ctx.closePath();
    ctx.fillStyle = "#8d8577"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.35);
    ctx.lineTo(s * 0.25, -s * 0.55); ctx.lineTo(s * 0.1, s * 0.1);
    ctx.lineTo(-s * 0.3, s * 0.15); ctx.closePath();
    ctx.fillStyle = c; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
  } else if (p.kind === "boat") {
    ctx.beginPath(); ctx.moveTo(-s * 1.15, 0); ctx.lineTo(s * 1.15, 0);
    ctx.lineTo(s * 0.8, s * 0.55); ctx.lineTo(-s * 0.8, s * 0.55);
    ctx.closePath(); ctx.fillStyle = "#6b4226"; ctx.fill();
    box(ctx, -s * 1.15, -4, s * 2.3, 5, c);
    ctx.strokeStyle = "#4a3626"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 1.7); ctx.stroke();
    tri(ctx, 3, -s * 1.68, 3, -s * 0.15, s * 0.95, -s * 0.15, "#f4f1de");
    tri(ctx, -3, -s * 1.5, -3, -s * 0.15, -s * 0.8, -s * 0.15, c);
  } else if (p.kind === "stall") {
    box(ctx, -s * 0.85, -s * 0.1, s * 1.7, s * 0.85, "#8a5a3a");
    box(ctx, -s * 0.85, s * 0.28, s * 1.7, 4, "#5a3d2b");
    for (var st = 0; st < 5; st++) {
      box(ctx, -s * 1.0 + st * s * 0.4, -s * 0.62, s * 0.4, s * 0.34,
        st % 2 ? "#f4f1de" : c);
    }
    tri(ctx, -s * 1.0, -s * 0.28, s * 1.0, -s * 0.28, 0, -s * 0.95, c);
    circle(ctx, -s * 0.45, s * 0.12, 4.5, "#f2b134");
    circle(ctx, 0, s * 0.12, 4.5, "#e4572e");
    circle(ctx, s * 0.45, s * 0.12, 4.5, "#8ac926");
  } else if (p.kind === "umbrella") {
    ctx.strokeStyle = "#4a3626"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, s * 0.8); ctx.lineTo(0, -s * 0.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.95, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.55, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = "rgba(244,241,222,0.85)"; ctx.fill();
    circle(ctx, 0, -s * 1.32, 3, "#ffd166");
  } else if (p.kind === "drum") {
    ctx.beginPath(); ctx.ellipse(0, -s * 0.45, s * 0.62, s * 0.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#f4e3c2"; ctx.fill();
    box(ctx, -s * 0.62, -s * 0.45, s * 1.24, s * 0.95, c);
    ctx.beginPath(); ctx.ellipse(0, s * 0.5, s * 0.62, s * 0.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#5a3d2b"; ctx.fill();
    ctx.strokeStyle = "#f7ecd2"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-s * 0.62, -s * 0.2); ctx.lineTo(s * 0.62, s * 0.25);
    ctx.moveTo(s * 0.62, -s * 0.2); ctx.lineTo(-s * 0.62, s * 0.25); ctx.stroke();
  } else if (p.kind === "house") {
    box(ctx, -s * 0.8, -s * 0.25, s * 1.6, s * 0.95, "#a9744f");
    ctx.beginPath();
    ctx.moveTo(-s * 1.25, -s * 0.55);
    ctx.quadraticCurveTo(0, -s * 0.1, s * 1.25, -s * 0.55);
    ctx.quadraticCurveTo(s * 1.05, -s * 1.25, s * 0.72, -s * 0.95);
    ctx.quadraticCurveTo(0, -s * 0.62, -s * 0.72, -s * 0.95);
    ctx.quadraticCurveTo(-s * 1.05, -s * 1.25, -s * 1.25, -s * 0.55);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    box(ctx, -s * 0.22, s * 0.05, s * 0.44, s * 0.65, p.lit ? "#ffd98a" : "#3a2a1a");
  } else if (p.kind === "dragon") {
    ctx.fillStyle = "#6e7a4a";
    ctx.beginPath(); ctx.ellipse(0, 0, s * 1.25, s * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 1.1, 0);
    ctx.quadraticCurveTo(-s * 2.1, s * 0.25, -s * 2.5, s * 0.55);
    ctx.quadraticCurveTo(-s * 1.7, s * 0.45, -s * 1.0, s * 0.35);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 1.45, -s * 0.32, s * 0.5, s * 0.3, -0.25, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, s * 1.6, -s * 0.45, 3.4, "#17102a");
    ctx.strokeStyle = c; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(s * 1.9, -s * 0.2); ctx.lineTo(s * 2.25, -s * 0.12);
    ctx.moveTo(s * 2.25, -s * 0.12); ctx.lineTo(s * 2.42, -s * 0.24);
    ctx.moveTo(s * 2.25, -s * 0.12); ctx.lineTo(s * 2.42, 0); ctx.stroke();
    ctx.fillStyle = "#57653c";
    box(ctx, -s * 0.75, s * 0.3, s * 0.32, s * 0.5, "#57653c");
    box(ctx, s * 0.55, s * 0.3, s * 0.32, s * 0.5, "#57653c");
    for (var sp = 0; sp < 6; sp++) {
      tri(ctx, -s * 0.9 + sp * s * 0.36, -s * 0.34,
        -s * 0.72 + sp * s * 0.36, -s * 0.62,
        -s * 0.54 + sp * s * 0.36, -s * 0.34, "#57653c");
    }
  }
  ctx.restore();
};
