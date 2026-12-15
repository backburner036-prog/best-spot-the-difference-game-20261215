// screens.js — the three screens: the campaign map (12 scene cards with
// stars and locks, difficulty picker), the play screen (two panels plus
// HUD), and the codex gallery (scene postcards + difference legend).
// Card and button rects are exported for input.js hit-testing.
"use strict";
var DC = window.DC || (window.DC = {});

DC.drawBackdrop = function (ctx) {
  var g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, "#241640"); g.addColorStop(0.6, "#3a2358");
  g.addColorStop(1, "#17102a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  // Mega mendung scallops drifting across the top.
  ctx.strokeStyle = "rgba(201,162,74,0.35)"; ctx.lineWidth = 2.5;
  for (var row = 0; row < 2; row++) {
    for (var i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.arc(36 + i * 72 + row * 36, 26 + row * 30, 26, 0, Math.PI);
      ctx.stroke();
    }
  }
};

DC.mapCardRect = function (index) {
  var col = index % 4, row = Math.floor(index / 4);
  return { x: 44 + col * 302, y: 196 + row * 148, w: 282, h: 134 };
};
DC.difficultyRect = function (index) {
  return { x: 344 + index * 206, y: 116, w: 192, h: 46 };
};
DC.codexButtonRect = function () { return { x: 1036, y: 116, w: 200, h: 46 }; };

function drawStars(ctx, x, y, stars) {
  for (var i = 0; i < 3; i++) {
    var sx = x + i * 26;
    ctx.beginPath();
    for (var p = 0; p < 10; p++) {
      var a = -Math.PI / 2 + p * Math.PI / 5;
      var r = p % 2 ? 5 : 11;
      var px = sx + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < stars ? "#ffd166" : "rgba(247,236,210,0.22)";
    ctx.fill();
  }
}
DC.drawStars = drawStars;

// A miniature of a scene, painted by the same code as the real panel.
DC.drawSceneThumb = function (ctx, sceneIndex, x, y, w, h) {
  var scene = DC.SCENES[sceneIndex];
  var props = DC.layoutProps(scene, sceneIndex, DC.PANEL.w, DC.PANEL.h);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.clip();
  ctx.translate(x, y);
  ctx.scale(w / DC.PANEL.w, h / DC.PANEL.h);
  DC.paintPanel(ctx, scene, sceneIndex, props, null, 0, 0, DC.PANEL.w, DC.PANEL.h);
  ctx.restore();
};

DC.drawMap = function (ctx, state) {
  DC.drawBackdrop(ctx);
  DC.text(ctx, "DUA CERMIN NUSANTARA", 640, 52, 44, DC.GOLD, "center");
  DC.text(ctx, "12 scenes · 108 differences · one archipelago hunt — " +
    "two pictures, ring every change",
    640, 92, 20, DC.CREAM, "center", "normal");
  DC.DIFFICULTIES.forEach(function (d, i) {
    var r = DC.difficultyRect(i);
    var active = state.difficulty.id === d.id;
    ctx.fillStyle = active ? "rgba(201,162,74,0.95)" : "rgba(69,48,88,0.9)";
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill();
    DC.text(ctx, d.name.toUpperCase(), r.x + r.w / 2, r.y + 23, 20,
      active ? DC.INK : DC.CREAM, "center");
  });
  var cb = DC.codexButtonRect();
  ctx.fillStyle = "rgba(69,48,88,0.9)";
  ctx.beginPath(); ctx.roundRect(cb.x, cb.y, cb.w, cb.h, 10); ctx.fill();
  DC.text(ctx, "CODEX", cb.x + cb.w / 2, cb.y + 23, 20, DC.CREAM, "center");
  DC.text(ctx, state.difficulty.note, 640, 178, 16, "#d8c69a",
    "center", "normal");
  DC.SCENES.forEach(function (scene, i) {
    var r = DC.mapCardRect(i);
    var locked = i + 1 > state.save.unlocked;
    DC.panel(ctx, r.x, r.y, r.w, r.h,
      locked ? "rgba(30,22,52,0.92)" : "rgba(45,30,72,0.94)");
    DC.drawSceneThumb(ctx, i, r.x + 10, r.y + 12, 104, 92);
    if (locked) {
      ctx.fillStyle = "rgba(23,16,42,0.62)";
      ctx.fillRect(r.x + 10, r.y + 12, 104, 92);
      DC.text(ctx, "LOCKED", r.x + 62, r.y + 58, 16, DC.CREAM, "center");
    }
    DC.text(ctx, (i + 1) + ". " + scene.name, r.x + 124, r.y + 26, 13.5, DC.CREAM);
    DC.text(ctx, scene.place, r.x + 124, r.y + 50, 13, "#d8c69a",
      "left", "normal");
    DC.text(ctx, scene.diffs + " differences", r.x + 124, r.y + 72, 15, "#ffd166");
    drawStars(ctx, r.x + 136, r.y + 100, state.save.stars[scene.id] || 0);
    if (state.save.best[scene.id]) {
      DC.text(ctx, "best " + state.save.best[scene.id], r.x + 124, r.y + 122,
        13, "#d8c69a", "left", "normal");
    }
  });
  var totalStars = 0;
  DC.SCENES.forEach(function (s) { totalStars += state.save.stars[s.id] || 0; });
  DC.text(ctx, "Stars " + totalStars + "/36 · differences found all-time: " +
    state.save.totalFound + " · click a scene to play",
    640, 196 + 3 * 148 + 2, 17, "#d8c69a", "center", "normal");
};

DC.drawCodex = function (ctx, state) {
  DC.drawBackdrop(ctx);
  DC.text(ctx, "CODEX OF THE ARCHIPELAGO", 640, 46, 36, DC.GOLD, "center");
  DC.text(ctx, "Twelve postcards, six ways a picture can lie",
    640, 80, 19, DC.CREAM, "center", "normal");
  DC.SCENES.forEach(function (scene, i) {
    var col = i % 6, row = Math.floor(i / 6);
    var x = 36 + col * 204, y = 104 + row * 196;
    DC.panel(ctx, x, y, 192, 184, "rgba(45,30,72,0.94)");
    DC.drawSceneThumb(ctx, i, x + 8, y + 8, 176, 112);
    DC.text(ctx, scene.name, x + 96, y + 140, 15, DC.CREAM, "center");
    DC.text(ctx, scene.diffs + " differences · " + scene.place,
      x + 96, y + 162, 12, "#d8c69a", "center", "normal");
  });
  var ly = 104 + 2 * 196 + 14;
  DC.panel(ctx, 36, ly, 1208, 104);
  DC.text(ctx, "THE SIX LIES", 60, ly + 26, 19, DC.GOLD);
  DC.DIFF_TYPES.forEach(function (t, i) {
    var x = 60 + (i % 3) * 400, y = ly + 54 + Math.floor(i / 3) * 30;
    DC.text(ctx, t.name + " — " + t.hint, x, y, 16, DC.CREAM, "left", "normal");
  });
  DC.text(ctx, "Esc / click to return to the map", 640, ly + 116, 16,
    "#d8c69a", "center", "normal");
};

DC.drawPlay = function (ctx, state) {
  DC.drawBackdrop(ctx);
  var scene = state.scene, idx = state.sceneIndex;
  DC.paintPanel(ctx, scene, idx, state.props, null,
    DC.PANEL.leftX, DC.PANEL.y, DC.PANEL.w, DC.PANEL.h);
  DC.paintPanel(ctx, scene, idx, state.props, function (p, i) {
    return DC.mutatedProp(state.differences, p, i);
  }, DC.PANEL.rightX, DC.PANEL.y, DC.PANEL.w, DC.PANEL.h);
  DC.text(ctx, "ORIGINAL", DC.PANEL.leftX + 70, DC.PANEL.y + 24, 17,
    "rgba(247,236,210,0.92)", "center");
  DC.text(ctx, "THE MIRROR", DC.PANEL.rightX + 70, DC.PANEL.y + 24, 17,
    "rgba(247,236,210,0.92)", "center");
  DC.drawMarkers(ctx, state);
  DC.drawLoupe(ctx, state);
  DC.drawHud(ctx, state);
  DC.drawBottomBar(ctx, state);
  if (state.paused) {
    ctx.fillStyle = "rgba(23,16,42,0.72)";
    ctx.fillRect(0, 0, 1280, 720);
    DC.panel(ctx, 440, 280, 400, 160);
    DC.text(ctx, "PAUSED", 640, 330, 42, DC.GOLD, "center");
    DC.text(ctx, "Press P to keep hunting", 640, 386, 20, DC.CREAM, "center");
  }
  if (state.finished) {
    ctx.fillStyle = "rgba(23,16,42,0.55)";
    ctx.fillRect(0, 96, 1280, 520);
    DC.panel(ctx, 390, 236, 500, 252, "rgba(35,22,60,0.97)");
    if (state.finished === "won") {
      DC.text(ctx, "SCENE COMPLETE!", 640, 282, 38, "#ffd166", "center");
      drawStars(ctx, 640 - 38, 326, DC.starsFor(state));
      DC.text(ctx, "Score " + state.score + " · best streak x" + state.bestStreak,
        640, 364, 21, DC.CREAM, "center");
      DC.text(ctx, state.sceneIndex + 1 < DC.SCENES.length
        ? "Press N for the next scene" : "The whole archipelago, mirrored!",
        640, 404, 19, "#d8c69a", "center", "normal");
    } else {
      DC.text(ctx, "THE LIGHT FADED", 640, 282, 38, "#ff6b6b", "center");
      DC.text(ctx, DC.remainingCount(state.differences) +
        " differences stayed hidden", 640, 330, 21, DC.CREAM, "center");
      DC.text(ctx, "Press R to try this scene again", 640, 376, 19,
        "#d8c69a", "center", "normal");
    }
    DC.text(ctx, "Esc returns to the map", 640, 448, 16, "#d8c69a",
      "center", "normal");
  }
};

DC.render = function (ctx, state) {
  if (state.screen === "map") DC.drawMap(ctx, state);
  else if (state.screen === "codex") DC.drawCodex(ctx, state);
  else DC.drawPlay(ctx, state);
};
