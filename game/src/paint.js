// paint.js — paints one scene panel: sky, sun, far hills, the landmark
// itself, ground or water, then the props. Twelve landmark painters,
// one per scene, all canvas paths in a shared senja (dusk) palette so
// both panels always read as the same picture.
"use strict";
var DC = window.DC || (window.DC = {});

function grad(ctx, w, h, stops) {
  var g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, stops[0]); g.addColorStop(0.55, stops[1]);
  g.addColorStop(1, stops[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
function hill(ctx, w, h, baseY, amp, color, seed) {
  var rand = DC.seededRandom(seed);
  ctx.beginPath(); ctx.moveTo(0, h);
  ctx.lineTo(0, baseY);
  for (var x = 0; x <= w; x += w / 8) {
    ctx.quadraticCurveTo(x + w / 16, baseY - amp * (0.4 + rand()),
      x + w / 8, baseY - amp * rand() * 0.5);
  }
  ctx.lineTo(w, h); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
}
function stupa(ctx, x, y, r, color) {
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.fillRect(x - r * 0.16, y - r * 1.55, r * 0.32, r * 0.6);
  ctx.fillStyle = "rgba(23,16,42,0.55)";
  for (var i = -1; i <= 1; i++) ctx.fillRect(x + i * r * 0.45 - 2, y - r * 0.55, 4, 7);
}
function spire(ctx, x, baseY, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.quadraticCurveTo(x - w * 0.34, baseY - h * 0.55, x - w * 0.1, baseY - h * 0.86);
  ctx.lineTo(x, baseY - h);
  ctx.lineTo(x + w * 0.1, baseY - h * 0.86);
  ctx.quadraticCurveTo(x + w * 0.34, baseY - h * 0.55, x + w / 2, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(247,236,210,0.20)";
  for (var i = 1; i < 6; i++) {
    var yy = baseY - h * i / 6, ww = w * (1 - i / 7) * 0.42;
    ctx.fillRect(x - ww, yy, ww * 2, 3);
  }
}
function roofTongkonan(ctx, x, y, w, h, color) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x, y + h * 0.45, x + w / 2, y);
  ctx.quadraticCurveTo(x + w * 0.36, y - h, x + w * 0.2, y - h * 0.62);
  ctx.quadraticCurveTo(x, y - h * 0.3, x - w * 0.2, y - h * 0.62);
  ctx.quadraticCurveTo(x - w * 0.36, y - h, x - w / 2, y);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}

DC.LANDMARKS = {
  borobudur: function (ctx, w, h, scene) {
    var cx = w / 2, base = h * 0.86;
    for (var t = 0; t < 6; t++) {
      var tw = w * (0.86 - t * 0.115), ty = base - t * h * 0.085;
      ctx.fillStyle = t % 2 ? "#4c4258" : "#5d5069";
      ctx.fillRect(cx - tw / 2, ty - h * 0.085, tw, h * 0.085);
      ctx.fillStyle = "rgba(247,236,210,0.16)";
      ctx.fillRect(cx - tw / 2, ty - h * 0.085, tw, 3);
    }
    stupa(ctx, cx, base - h * 0.51, w * 0.085, "#6b5c7a");
    for (var i = -2; i <= 2; i++) {
      if (i !== 0) stupa(ctx, cx + i * w * 0.13, base - h * 0.425, w * 0.045, "#5d5069");
      stupa(ctx, cx + i * w * 0.17, base - h * 0.34, w * 0.036, "#554863");
    }
    ctx.fillStyle = "#3d3348";
    ctx.fillRect(cx - 16, base - h * 0.51, 32, h * 0.51);
    ctx.fillStyle = "#8a7a94";
    for (var s2 = 0; s2 < 9; s2++) ctx.fillRect(cx - 16, base - s2 * h * 0.057, 32, 3);
  },
  terraces: function (ctx, w, h, scene) {
    for (var t = 0; t < 7; t++) {
      var y = h * (0.42 + t * 0.085);
      ctx.beginPath(); ctx.moveTo(0, y + 14);
      ctx.quadraticCurveTo(w * 0.3, y - 16 - t * 2, w * 0.58, y + 6);
      ctx.quadraticCurveTo(w * 0.82, y + 22, w, y + 2);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      ctx.fillStyle = ["#8fd16a", "#79bd55", "#a5dd7d", "#6cab4a",
        "#93cf66", "#5f9c42", "#7fb855"][t];
      ctx.fill();
      ctx.strokeStyle = "rgba(220,245,220,0.65)"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, y + 14);
      ctx.quadraticCurveTo(w * 0.3, y - 16 - t * 2, w * 0.58, y + 6);
      ctx.quadraticCurveTo(w * 0.82, y + 22, w, y + 2); ctx.stroke();
    }
    // Split gate (candi bentar) on the ridge.
    var gx = w * 0.5, gy = h * 0.44;
    spire(ctx, gx - 34, gy, 52, h * 0.34, "#6e4a3a");
    spire(ctx, gx + 34, gy, 52, h * 0.34, "#7d5540");
  },
  market: function (ctx, w, h, scene) {
    ctx.fillStyle = "#4a3049";
    ctx.fillRect(0, h * 0.30, w, h * 0.16);
    for (var i = 0; i < 7; i++) {
      var x = w * (0.06 + i * 0.145);
      ctx.fillStyle = ["#7a3b4f", "#8c5a2b", "#5d4a7a", "#7a3b4f",
        "#2f6b6a", "#8c5a2b", "#7a3b4f"][i];
      ctx.fillRect(x, h * 0.30, w * 0.11, h * 0.16);
      ctx.fillStyle = "#ffd98a";
      ctx.fillRect(x + 8, h * 0.35, 14, 18);
      ctx.fillRect(x + w * 0.11 - 22, h * 0.35, 14, 18);
    }
    // Hanging batik cloths across the street.
    var cloth = ["#e4572e", "#2a9d8f", "#f2b134", "#7b5ea7", "#d1495b", "#4ea5d9"];
    ctx.strokeStyle = "rgba(23,16,42,0.7)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, h * 0.20);
    ctx.quadraticCurveTo(w / 2, h * 0.30, w, h * 0.20); ctx.stroke();
    for (var c = 0; c < 6; c++) {
      var cx = w * (0.09 + c * 0.16), cy = h * (0.225 + Math.sin(c) * 0.012);
      ctx.fillStyle = cloth[c];
      ctx.fillRect(cx, cy, w * 0.085, h * 0.17);
      ctx.strokeStyle = "rgba(247,236,210,0.75)"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx + w * 0.042, cy + h * 0.07, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + w * 0.042, cy + h * 0.07, 5, 0, Math.PI * 2); ctx.stroke();
    }
  },
  harbour: function (ctx, w, h, scene) {
    // A row of pinisi masts with furled sails behind the water line.
    for (var i = 0; i < 5; i++) {
      var x = w * (0.14 + i * 0.18), top = h * (0.16 + (i % 2) * 0.05);
      ctx.strokeStyle = "#3d2a1a"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x, h * 0.72); ctx.lineTo(x, top); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 26, h * 0.72); ctx.lineTo(x + 26, top + 26); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + 26, top + 26);
      ctx.moveTo(x, top); ctx.lineTo(x - 44, h * 0.70);
      ctx.moveTo(x + 26, top + 26); ctx.lineTo(x + 72, h * 0.70); ctx.stroke();
      ctx.fillStyle = i % 2 ? "#e8dcc0" : "#d9c9a8";
      ctx.beginPath(); ctx.moveTo(x + 3, top + 12);
      ctx.lineTo(x + 3, h * 0.52); ctx.lineTo(x + 40, h * 0.52);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#5a3d2b";
      ctx.beginPath(); ctx.moveTo(x - 52, h * 0.72); ctx.lineTo(x + 78, h * 0.72);
      ctx.lineTo(x + 58, h * 0.80); ctx.lineTo(x - 34, h * 0.80);
      ctx.closePath(); ctx.fill();
    }
  },
  toba: function (ctx, w, h, scene) {
    // Samosir island ridge across the lake.
    ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.68);
    ctx.quadraticCurveTo(w * 0.30, h * 0.40, w * 0.52, h * 0.50);
    ctx.quadraticCurveTo(w * 0.74, h * 0.38, w * 0.94, h * 0.68);
    ctx.closePath(); ctx.fillStyle = "#3d6b52"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(w * 0.20, h * 0.62);
    ctx.quadraticCurveTo(w * 0.42, h * 0.44, w * 0.62, h * 0.54);
    ctx.quadraticCurveTo(w * 0.48, h * 0.62, w * 0.20, h * 0.62);
    ctx.closePath(); ctx.fillStyle = "#4f8262"; ctx.fill();
    for (var i = 0; i < 4; i++) {
      roofTongkonan(ctx, w * (0.30 + i * 0.13), h * 0.60, 62, 30, "#8c3b2e");
      ctx.fillStyle = "#a9744f";
      ctx.fillRect(w * (0.30 + i * 0.13) - 20, h * 0.60, 40, 20);
    }
  },
  wayang: function (ctx, w, h, scene) {
    // The kelir screen, gunungan at centre, puppets either side.
    ctx.fillStyle = "#f2e3c2";
    ctx.fillRect(w * 0.16, h * 0.18, w * 0.68, h * 0.58);
    ctx.strokeStyle = "#8c5a2b"; ctx.lineWidth = 7;
    ctx.strokeRect(w * 0.16, h * 0.18, w * 0.68, h * 0.58);
    var cx = w / 2, base = h * 0.76;
    ctx.beginPath();
    ctx.moveTo(cx, h * 0.24);
    ctx.quadraticCurveTo(cx + w * 0.13, h * 0.44, cx + w * 0.09, base);
    ctx.lineTo(cx - w * 0.09, base);
    ctx.quadraticCurveTo(cx - w * 0.13, h * 0.44, cx, h * 0.24);
    ctx.closePath(); ctx.fillStyle = "#3a2a1a"; ctx.fill();
    ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2.5;
    for (var b = 0; b < 5; b++) {
      ctx.beginPath(); ctx.arc(cx, h * (0.38 + b * 0.075), 26 - b * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Two shadow puppets flanking the tree of life.
    [-1, 1].forEach(function (side) {
      var px = cx + side * w * 0.24, py = h * 0.66;
      ctx.strokeStyle = "#241a30"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + side * 8, py - h * 0.20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px + side * 6, py - h * 0.14);
      ctx.lineTo(px - side * 34, py - h * 0.05); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - side * 16, base); ctx.stroke();
      ctx.beginPath(); ctx.arc(px + side * 12, py - h * 0.25, 13, 0, Math.PI * 2);
      ctx.fillStyle = "#241a30"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(px + side * 12, py - h * 0.25 - 13);
      ctx.lineTo(px + side * 30, py - h * 0.25 - 34);
      ctx.lineTo(px + side * 2, py - h * 0.25 - 30);
      ctx.closePath(); ctx.fill();
    });
    // Gamelan gongs along the foot of the screen.
    for (var g = 0; g < 5; g++) {
      var gx = w * (0.26 + g * 0.12);
      ctx.beginPath(); ctx.arc(gx, h * 0.86, 24, 0, Math.PI * 2);
      ctx.fillStyle = "#c9a24a"; ctx.fill();
      ctx.beginPath(); ctx.arc(gx, h * 0.86, 9, 0, Math.PI * 2);
      ctx.fillStyle = "#8c6a24"; ctx.fill();
    }
  },
  komodo: function (ctx, w, h, scene) {
    hill(ctx, w, h, h * 0.52, h * 0.20, "#8a955e", 4242);
    hill(ctx, w, h, h * 0.64, h * 0.13, "#a8a05e", 777);
    // One great dragon in profile, centre stage.
    ctx.save(); ctx.translate(w * 0.5, h * 0.78); ctx.scale(2.6, 2.6);
    DC.drawProp(ctx, { kind: "dragon", x: 0, y: 0, size: 26,
      color: "#d1495b", flip: 1, lit: true });
    ctx.restore();
  },
  bromo: function (ctx, w, h, scene) {
    // Batok's ribbed cone, then Bromo's smoking crater.
    ctx.beginPath(); ctx.moveTo(w * 0.55, h * 0.78);
    ctx.quadraticCurveTo(w * 0.72, h * 0.34, w * 0.80, h * 0.30);
    ctx.quadraticCurveTo(w * 0.90, h * 0.36, w * 1.0, h * 0.78);
    ctx.closePath(); ctx.fillStyle = "#5d4a58"; ctx.fill();
    ctx.strokeStyle = "rgba(247,236,210,0.25)"; ctx.lineWidth = 2.5;
    for (var r = 0; r < 6; r++) {
      ctx.beginPath();
      ctx.moveTo(w * (0.66 + r * 0.045), h * 0.78);
      ctx.quadraticCurveTo(w * (0.74 + r * 0.02), h * 0.52, w * 0.80, h * 0.32);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(w * 0.02, h * 0.82);
    ctx.lineTo(w * 0.30, h * 0.48); ctx.lineTo(w * 0.52, h * 0.48);
    ctx.lineTo(w * 0.78, h * 0.82); ctx.closePath();
    ctx.fillStyle = "#6e5560"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.41, h * 0.48, w * 0.11, h * 0.035, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#3a2c38"; ctx.fill();
    // Smoke plume curling from the crater.
    ctx.fillStyle = "rgba(240,230,225,0.55)";
    for (var s = 0; s < 7; s++) {
      ctx.beginPath();
      ctx.arc(w * (0.41 + s * 0.028), h * (0.44 - s * 0.045),
        10 + s * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Pura Luhur Poten temple on the ash plain.
    spire(ctx, w * 0.24, h * 0.88, 44, h * 0.20, "#4a3a44");
    spire(ctx, w * 0.32, h * 0.88, 34, h * 0.15, "#55444e");
  },
  prambanan: function (ctx, w, h, scene) {
    var base = h * 0.88;
    spire(ctx, w * 0.50, base, w * 0.20, h * 0.66, "#5d4a63");
    spire(ctx, w * 0.30, base, w * 0.15, h * 0.50, "#55455e");
    spire(ctx, w * 0.70, base, w * 0.15, h * 0.50, "#55455e");
    spire(ctx, w * 0.15, base, w * 0.10, h * 0.34, "#4c3e55");
    spire(ctx, w * 0.85, base, w * 0.10, h * 0.34, "#4c3e55");
    ctx.fillStyle = "#43354d";
    ctx.fillRect(w * 0.08, base - 14, w * 0.84, 14);
    ctx.fillStyle = "#ffd98a";
    ctx.fillRect(w * 0.485, base - h * 0.20, w * 0.03, h * 0.09);
  },
  karst: function (ctx, w, h, scene) {
    var isles = [[0.20, 0.52, 0.30], [0.48, 0.44, 0.38], [0.76, 0.54, 0.28]];
    isles.forEach(function (isle, i) {
      var cx = w * isle[0], topY = h * isle[1], iw = w * isle[2];
      ctx.beginPath();
      ctx.moveTo(cx - iw * 0.28, h * 0.78);
      ctx.quadraticCurveTo(cx - iw * 0.5, topY + h * 0.10, cx - iw * 0.34, topY);
      ctx.quadraticCurveTo(cx, topY - h * 0.07, cx + iw * 0.34, topY);
      ctx.quadraticCurveTo(cx + iw * 0.5, topY + h * 0.10, cx + iw * 0.28, h * 0.78);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? "#2e7a5e" : "#35916b"; ctx.fill();
      ctx.fillStyle = "rgba(247,236,210,0.28)";
      ctx.beginPath(); ctx.ellipse(cx, h * 0.79, iw * 0.42, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  },
  toraja: function (ctx, w, h, scene) {
    for (var i = 0; i < 3; i++) {
      var x = w * (0.26 + i * 0.24), y = h * (0.62 - (i % 2) * 0.05);
      var ww = w * 0.30;
      ctx.fillStyle = "#8a5a3a";
      ctx.fillRect(x - ww * 0.30, y, ww * 0.60, h * 0.20);
      ctx.fillStyle = "#6b4226";
      for (var p = 0; p < 4; p++) ctx.fillRect(x - ww * 0.30 + p * ww * 0.17, y, 5, h * 0.20);
      roofTongkonan(ctx, x, y + 6, ww, h * 0.24, i % 2 ? "#7a3327" : "#8c3b2e");
      ctx.fillStyle = "#ffd98a";
      ctx.fillRect(x - 9, y + h * 0.07, 18, 24);
    }
  },
  street: function (ctx, w, h, scene) {
    // Shophouse row with lit windows.
    for (var i = 0; i < 6; i++) {
      var x = w * (0.03 + i * 0.165), bh = h * (0.34 + (i % 3) * 0.07);
      ctx.fillStyle = ["#453058", "#513a4a", "#3a2c52", "#5d3a3a",
        "#453058", "#513a4a"][i];
      ctx.fillRect(x, h * 0.78 - bh, w * 0.145, bh);
      ctx.fillStyle = "#2e2148";
      ctx.beginPath(); ctx.moveTo(x - 4, h * 0.78 - bh);
      ctx.lineTo(x + w * 0.072, h * 0.78 - bh - 26);
      ctx.lineTo(x + w * 0.145 + 4, h * 0.78 - bh);
      ctx.closePath(); ctx.fill();
      for (var r = 0; r < 3; r++) for (var c = 0; c < 2; c++) {
        ctx.fillStyle = (i + r + c) % 3 ? "#ffd98a" : "#241a38";
        ctx.fillRect(x + 12 + c * w * 0.065, h * 0.78 - bh + 16 + r * 34, 20, 24);
      }
    }
    // Andong carriage silhouette.
    var ax = w * 0.68, ay = h * 0.86;
    ctx.strokeStyle = "#17102a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(ax, ay, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(ax + 92, ay, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#241a38";
    ctx.fillRect(ax - 14, ay - 58, 118, 40);
    ctx.beginPath(); ctx.arc(ax + 45, ay - 58, 58, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = "#3a2a55"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(ax + 168, ay - 34, 44, 20, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = "#241a38"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(ax + 200, ay - 44); ctx.lineTo(ax + 232, ay - 72);
    ctx.lineTo(ax + 244, ay - 52); ctx.lineTo(ax + 214, ay - 26);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#241a38"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(ax + 140, ay - 16); ctx.lineTo(ax + 134, ay + 22);
    ctx.moveTo(ax + 196, ay - 16); ctx.lineTo(ax + 204, ay + 22); ctx.stroke();
  }
};

// Paints the whole panel picture (without markers/HUD) into the rect.
// `mutate` is null for the left panel, or a function(prop, index) that
// returns the prop as the right panel shows it (or null to vanish it).
DC.paintPanel = function (ctx, scene, sceneIndex, props, mutate, x, y, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.translate(x, y);
  grad(ctx, w, h, scene.sky);
  // Sun or moon with a soft halo.
  var sx = scene.sunX * w, sy = scene.sunY * h;
  var halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 90);
  halo.addColorStop(0, "rgba(255,220,150,0.65)");
  halo.addColorStop(1, "rgba(255,220,150,0)");
  ctx.fillStyle = halo; ctx.fillRect(sx - 90, sy - 90, 180, 180);
  ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2);
  ctx.fillStyle = scene.sun; ctx.fill();
  // Clouds: flat dusk bands.
  ctx.fillStyle = "rgba(247,236,210,0.20)";
  var rand = DC.seededRandom(DC.sceneSeed(sceneIndex) + 5);
  for (var c = 0; c < 5; c++) {
    var cy = h * (0.08 + rand() * 0.22), cx = rand() * w;
    ctx.beginPath(); ctx.ellipse(cx, cy, 70 + rand() * 60, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  hill(ctx, w, h, h * 0.58, h * 0.16, scene.far, DC.sceneSeed(sceneIndex) + 11);
  hill(ctx, w, h, h * 0.70, h * 0.10, scene.mid, DC.sceneSeed(sceneIndex) + 23);
  if (scene.water) {
    ctx.fillStyle = scene.water;
    ctx.fillRect(0, h * 0.70, w, h * 0.30);
    ctx.strokeStyle = "rgba(247,236,210,0.45)"; ctx.lineWidth = 2;
    var wr = DC.seededRandom(DC.sceneSeed(sceneIndex) + 31);
    for (var r2 = 0; r2 < 14; r2++) {
      var ry = h * (0.73 + wr() * 0.24), rx = wr() * w * 0.9;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 26 + wr() * 40, ry);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = scene.ground;
    ctx.fillRect(0, h * 0.80, w, h * 0.20);
    ctx.fillStyle = "rgba(23,16,42,0.18)";
    ctx.fillRect(0, h * 0.80, w, 5);
  }
  DC.LANDMARKS[scene.landmark](ctx, w, h, scene);
  for (var i = 0; i < props.length; i++) {
    var p = props[i];
    if (mutate) {
      p = mutate(p, i);
      if (!p) continue;
    }
    DC.drawProp(ctx, p);
  }
  ctx.restore();
  // Batik mega-mendung frame: scalloped gold border.
  ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  ctx.strokeStyle = "rgba(201,162,74,0.55)"; ctx.lineWidth = 2;
  for (var s = 0; s < Math.floor(w / 36); s++) {
    ctx.beginPath();
    ctx.arc(x + 18 + s * 36, y + 9, 9, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 18 + s * 36, y + h - 9, 9, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
};
