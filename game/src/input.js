// input.js — mouse and keyboard. Click either picture to mark; arrow
// keys (or WASD) move the loupe and Enter/Space marks where it sits;
// H hint, N next scene, R retry, P pause, M mute, Esc back to the map.
"use strict";
var DC = window.DC || (window.DC = {});

DC.canvasPoint = function (canvas, event) {
  var rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height
  };
};

// Which panel a canvas point falls in: {side, x, y} in panel coords.
DC.panelPoint = function (pt) {
  var y = pt.y - DC.PANEL.y;
  if (y < 0 || y > DC.PANEL.h) return null;
  if (pt.x >= DC.PANEL.leftX && pt.x <= DC.PANEL.leftX + DC.PANEL.w) {
    return { side: 0, x: pt.x - DC.PANEL.leftX, y: y };
  }
  if (pt.x >= DC.PANEL.rightX && pt.x <= DC.PANEL.rightX + DC.PANEL.w) {
    return { side: 1, x: pt.x - DC.PANEL.rightX, y: y };
  }
  return null;
};

function inside(pt, r) {
  return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
}

DC.handleClick = function (state, pt) {
  DC.audioWake();
  if (state.screen === "codex") { state.screen = "map"; return; }
  if (state.screen === "map") {
    for (var d = 0; d < DC.DIFFICULTIES.length; d++) {
      if (inside(pt, DC.difficultyRect(d))) {
        state.difficulty = DC.DIFFICULTIES[d];
        DC.audioClick();
        return;
      }
    }
    if (inside(pt, DC.codexButtonRect())) {
      state.screen = "codex"; DC.audioClick(); return;
    }
    for (var i = 0; i < DC.SCENES.length; i++) {
      if (inside(pt, DC.mapCardRect(i))) {
        if (i + 1 <= state.save.unlocked) {
          DC.startScene(state, i, state.difficulty);
          DC.audioClick();
        }
        return;
      }
    }
    return;
  }
  // Play screen: bottom buttons first, then the pictures.
  for (var b = 0; b < DC.BUTTONS.length; b++) {
    var btn = DC.BUTTONS[b];
    var w = btn.id === "next" ? 160 : 140;
    if (inside(pt, { x: btn.x, y: 640, w: w, h: 48 })) {
      if (btn.id === "hint") DC.useHint(state);
      else if (btn.id === "pause") state.paused = !state.paused;
      else if (btn.id === "map") state.screen = "map";
      else if (btn.id === "next") {
        if (state.finished === "won") DC.nextScene(state);
        else DC.say(state, "Finish this scene first — " +
          DC.remainingCount(state.differences) + " to go");
      }
      return;
    }
  }
  var pp = DC.panelPoint(pt);
  if (pp) {
    state.loupe = { x: pp.x, y: pp.y, side: pp.side, visible: true };
    DC.markAt(state, pp.x, pp.y, pp.side);
  }
};

DC.handleMove = function (state, pt) {
  if (state.screen !== "play") return;
  var pp = DC.panelPoint(pt);
  if (pp) state.loupe = { x: pp.x, y: pp.y, side: pp.side, visible: true };
};

DC.handleKey = function (state, key) {
  DC.audioWake();
  var k = key.toLowerCase();
  if (k === "m") { DC.audioMuted = !DC.audioMuted; return; }
  if (state.screen === "codex") {
    if (k === "escape") state.screen = "map";
    return;
  }
  if (state.screen === "map") {
    if (k === "c") state.screen = "codex";
    if (k === "enter" || k === " ") {
      DC.startScene(state, Math.min(state.save.unlocked - 1, 11),
        state.difficulty);
    }
    return;
  }
  var step = 22;
  if (k === "arrowleft" || k === "a") {
    state.loupe.x = Math.max(8, state.loupe.x - step); state.loupe.visible = true;
  } else if (k === "arrowright" || k === "d") {
    state.loupe.x = Math.min(DC.PANEL.w - 8, state.loupe.x + step);
    state.loupe.visible = true;
  } else if (k === "arrowup" || k === "w") {
    state.loupe.y = Math.max(8, state.loupe.y - step); state.loupe.visible = true;
  } else if (k === "arrowdown" || k === "s") {
    state.loupe.y = Math.min(DC.PANEL.h - 8, state.loupe.y + step);
    state.loupe.visible = true;
  } else if (k === "tab") {
    state.loupe.side = 1 - state.loupe.side; state.loupe.visible = true;
  } else if (k === "enter" || k === " ") {
    DC.markAt(state, state.loupe.x, state.loupe.y, state.loupe.side);
  } else if (k === "h") {
    DC.useHint(state);
  } else if (k === "p") {
    state.paused = !state.paused;
  } else if (k === "n") {
    if (state.finished === "won") DC.nextScene(state);
    else DC.say(state, "Finish this scene first — " +
      DC.remainingCount(state.differences) + " to go");
  } else if (k === "r") {
    DC.startScene(state, state.sceneIndex, state.difficulty);
  } else if (k === "escape") {
    state.screen = "map";
  }
};

DC.attachInput = function (canvas, state) {
  canvas.addEventListener("click", function (e) {
    DC.handleClick(state, DC.canvasPoint(canvas, e));
  });
  canvas.addEventListener("mousemove", function (e) {
    DC.handleMove(state, DC.canvasPoint(canvas, e));
  });
  window.addEventListener("keydown", function (e) {
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright", "tab"]
        .indexOf(e.key.toLowerCase()) >= 0) e.preventDefault();
    DC.handleKey(state, e.key);
  });
};
