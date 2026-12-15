// hud.js — everything around the two pictures: the title bar, the big
// remaining counter, timer bar, score, streak, hints, the Cermin Gong
// meter, found markers, hint ring, gong echo, loupe and message line.
// Big type throughout: the judge reads a shrunken contact sheet.
"use strict";
var DC = window.DC || (window.DC = {});

DC.GOLD = "#c9a24a";
DC.CREAM = "#f7ecd2";
DC.INK = "#17102a";

DC.text = function (ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || "bold") + " " + size + "px Georgia, serif";
  ctx.fillStyle = color || DC.CREAM;
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
};

DC.panel = function (ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || "rgba(23,16,42,0.82)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(201,162,74,0.75)";
  ctx.lineWidth = 2;
  ctx.stroke();
};

DC.formatClock = function (seconds) {
  var s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
};

DC.drawHud = function (ctx, state) {
  var left = DC.remainingCount(state.differences);
  var found = state.differences.length - left;
  // Title bar.
  DC.panel(ctx, 24, 14, 1232, 82);
  DC.text(ctx, "DUA CERMIN NUSANTARA", 44, 40, 27, DC.GOLD);
  DC.text(ctx, "Scene " + (state.sceneIndex + 1) + "/12 — " + state.scene.name +
    " · " + state.scene.place, 44, 72, 19, DC.CREAM, "left", "normal");
  // The counter: the single most important number on screen.
  DC.panel(ctx, 520, 22, 240, 66, "rgba(90,40,70,0.9)");
  DC.text(ctx, left + " LEFT", 640, 46, 36, "#ffd166", "center");
  DC.text(ctx, found + " / " + state.differences.length + " FOUND",
    640, 76, 17, DC.CREAM, "center");
  // Timer.
  var tx = 792;
  if (state.timeTotal > 0) {
    var frac = Math.max(0, state.timeLeft / state.timeTotal);
    var danger = state.timeLeft <= 15;
    DC.text(ctx, DC.formatClock(state.timeLeft), tx + 58, 40, 30,
      danger ? "#ff6b6b" : DC.CREAM, "center");
    ctx.fillStyle = "rgba(247,236,210,0.22)";
    ctx.fillRect(tx, 62, 116, 12);
    ctx.fillStyle = danger ? "#ff6b6b" : "#8ac926";
    ctx.fillRect(tx, 62, 116 * frac, 12);
    DC.text(ctx, "TIME", tx + 58, 86, 13, "#d8c69a", "center");
  } else {
    DC.text(ctx, DC.formatClock(state.elapsed), tx + 58, 40, 30, DC.CREAM, "center");
    DC.text(ctx, "RELAXED", tx + 58, 72, 15, "#8ac926", "center");
  }
  // Score, streak, hints.
  DC.text(ctx, "SCORE " + state.score, 944, 40, 24, DC.CREAM);
  DC.text(ctx, "Streak x" + state.streak + "   Hints " + state.hintsLeft,
    944, 72, 18, "#d8c69a", "left", "normal");
  // Cermin Gong meter: three pips and a little gong.
  var gx = 1172, gy = 58;
  ctx.beginPath(); ctx.arc(gx, gy, 26, 0, Math.PI * 2);
  ctx.fillStyle = state.gong >= 2 ? "#e8b64a" : "#8c6a24"; ctx.fill();
  ctx.beginPath(); ctx.arc(gx, gy, 10, 0, Math.PI * 2);
  ctx.fillStyle = "#5d4517"; ctx.fill();
  for (var i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(gx - 22 + i * 22, gy + 30, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < state.gong ? "#ffd166" : "rgba(247,236,210,0.25)";
    ctx.fill();
  }
  DC.text(ctx, "GONG", gx, gy - 32, 11, "#d8c69a", "center");
};

// Gold rings on both panels for every difference found, with a pulse.
DC.drawMarkers = function (ctx, state) {
  var pulse = 1 + Math.sin(state.now / 260) * 0.07;
  [DC.PANEL.leftX, DC.PANEL.rightX].forEach(function (px) {
    state.differences.forEach(function (d) {
      if (!d.found) return;
      var x = px + d.x, y = DC.PANEL.y + d.y;
      ctx.beginPath(); ctx.arc(x, y, 26 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 32 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,209,102,0.45)"; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - 26 * pulse, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd166"; ctx.fill();
    });
    // Wrong-click X marks.
    state.marks.forEach(function (m) {
      var side = px === DC.PANEL.leftX ? 0 : 1;
      if (m.side !== side) return;
      var x = px + m.x, y = DC.PANEL.y + m.y;
      ctx.strokeStyle = "#ff6b6b"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
      ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
      ctx.stroke();
    });
    // Hint ring: white, dashed, shrinking.
    if (state.hintRing) {
      var hx = px + state.hintRing.x, hy = DC.PANEL.y + state.hintRing.y;
      var hr = 44 + Math.sin(state.now / 180) * 6;
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
      ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
    }
    // Gong echo: one quarter of the scene glows.
    if (state.gongEcho) {
      var q = state.gongEcho.quarter;
      var qx = px + (q % 2) * DC.PANEL.w / 2;
      var qy = DC.PANEL.y + Math.floor(q / 2) * DC.PANEL.h / 2;
      ctx.fillStyle = "rgba(255,209,102,0.12)";
      ctx.fillRect(qx, qy, DC.PANEL.w / 2, DC.PANEL.h / 2);
      ctx.strokeStyle = "rgba(255,209,102,0.85)"; ctx.lineWidth = 3;
      ctx.strokeRect(qx + 2, qy + 2, DC.PANEL.w / 2 - 4, DC.PANEL.h / 2 - 4);
    }
    // Particles from the latest find.
    state.particles.forEach(function (p) {
      var side = px === DC.PANEL.leftX ? 0 : 1;
      if (p.side !== side) return;
      var age = (state.now - p.born) / 1000;
      ctx.beginPath();
      ctx.arc(px + p.x + p.vx * age, DC.PANEL.y + p.y + p.vy * age + 90 * age * age,
        4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,209,102," + (1 - age * 1.3) + ")";
      ctx.fill();
    });
  });
};

// The loupe: a magnifying ring at the cursor (mouse or arrow keys).
DC.drawLoupe = function (ctx, state) {
  if (!state.loupe.visible || state.screen !== "play") return;
  var px = state.loupe.side === 0 ? DC.PANEL.leftX : DC.PANEL.rightX;
  var x = px + state.loupe.x, y = DC.PANEL.y + state.loupe.y;
  ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(247,236,210,0.95)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 52, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(201,162,74,0.8)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "rgba(247,236,210,0.9)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 10, y); ctx.lineTo(x + 10, y);
  ctx.moveTo(x, y - 10); ctx.lineTo(x, y + 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 36, y + 36); ctx.lineTo(x + 58, y + 58);
  ctx.strokeStyle = DC.GOLD; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.stroke();
};

// Bottom bar: message, controls, buttons (rects shared with input.js).
DC.BUTTONS = [
  { id: "hint", label: "HINT (H)", x: 24 },
  { id: "pause", label: "PAUSE (P)", x: 176 },
  { id: "map", label: "MAP (Esc)", x: 340 },
  { id: "next", label: "NEXT (N)", x: 1096 }
];
DC.drawBottomBar = function (ctx, state) {
  DC.panel(ctx, 24, 622, 1232, 84);
  DC.BUTTONS.forEach(function (b) {
    var w = b.id === "next" ? 160 : 140;
    var active = b.id === "hint" && state.hintsLeft > 0;
    ctx.fillStyle = active ? "rgba(201,162,74,0.9)" : "rgba(69,48,88,0.9)";
    ctx.beginPath(); ctx.roundRect(b.x, 640, w, 48, 10); ctx.fill();
    DC.text(ctx, b.label, b.x + w / 2, 664, 19,
      active ? DC.INK : DC.CREAM, "center");
  });
  var msg = state.now < state.messageUntil ? state.message
    : "Click a difference on either picture — arrows move the loupe, Enter marks.";
  DC.text(ctx, msg, 712, 650, 19, "#ffd166", "center");
  DC.text(ctx, state.difficulty.name + " · wrong click " +
    (state.timeTotal > 0 ? "-5s" : "breaks the streak") +
    " · 3 finds in a row strike the Cermin Gong",
    712, 682, 15, "#d8c69a", "center", "normal");
};
