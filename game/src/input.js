// Input: mouse clicks on either mirror, a keyboard loupe for precision,
// and single-key commands. Every action funnels into state.js functions.
(function () {
  'use strict';
  var DC = window.DC = window.DC || {};
  var S = DC.state;

  function inside(b, x, y) {
    return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  }

  DC.doAction = function (id) {
    if (id === 'hint') DC.useHint();
    else if (id === 'pause') { if (!S.over) S.paused = !S.paused; }
    else if (id === 'map') { S.screen = 'map'; S.paused = false; }
    else if (id === 'codex') S.screen = S.screen === 'codex' ? 'map' : 'codex';
    else if (id === 'next') {
      var nxt = Math.min(DC.SCENES.length - 1, S.sceneIdx + 1);
      if (S.over && !S.won) DC.startScene(S.sceneIdx);
      else if (nxt < DC.save.unlocked || S.won) DC.startScene(nxt);
      else DC.say('Finish this scene to unlock the next postcard.');
    } else if (id === 'retry') DC.startScene(S.sceneIdx);
    DC.sfx.click();
  };

  DC.handleClick = function (x, y) {
    if (S.screen === 'map') {
      var db = DC.difficultyButtons().filter(function (b) { return inside(b, x, y); })[0];
      if (db) { S.difficulty = db.id; DC.sfx.click(); return; }
      var card = DC.mapCards().filter(function (cd) { return inside(cd, x, y); })[0];
      if (card && card.i < DC.save.unlocked) DC.startScene(card.i);
      return;
    }
    if (S.screen === 'codex') { S.screen = 'map'; return; }
    // Play screen: overlay buttons first, then bottom bar, then panels.
    var ob = DC.overlayButtons().filter(function (b) { return inside(b, x, y); })[0];
    if (ob) { DC.doAction(ob.id); return; }
    if (S.paused || S.over) return;
    var bb = DC.playButtons().filter(function (b) { return inside(b, x, y); })[0];
    if (bb) { DC.doAction(bb.id); return; }
    [DC.PANEL.leftX, DC.PANEL.rightX].forEach(function (px, panel) {
      if (x >= px && x <= px + DC.PANEL.w && y >= DC.PANEL.y && y <= DC.PANEL.y + DC.PANEL.h)
        DC.markAt(panel, x - px, y - DC.PANEL.y);
    });
  };

  DC.handleKey = function (key) {
    var k = key.toLowerCase();
    if (k === 'm') { DC.muted = !DC.muted; DC.say(DC.muted ? 'Sound off.' : 'Sound on.'); return; }
    if (k === 'c' && S.screen !== 'play') { DC.doAction('codex'); return; }
    if (k === 'escape') {
      if (S.screen === 'play') DC.doAction('map');
      else if (S.screen === 'codex') S.screen = 'map';
      return;
    }
    if (S.screen !== 'play') return;
    var loupe = S.loupe, step = 18;
    if (k === 'arrowleft' || k === 'a') { loupe.x = Math.max(8, loupe.x - step); loupe.visible = true; }
    else if (k === 'arrowright' || k === 'd') { loupe.x = Math.min(592, loupe.x + step); loupe.visible = true; }
    else if (k === 'arrowup' || k === 'w') { loupe.y = Math.max(8, loupe.y - step); loupe.visible = true; }
    else if (k === 'arrowdown' || k === 's') { loupe.y = Math.min(492, loupe.y + step); loupe.visible = true; }
    else if (k === 'tab') { loupe.panel = 1 - loupe.panel; loupe.visible = true; }
    else if (k === 'enter' || k === ' ') { loupe.visible = true; DC.markAt(loupe.panel, loupe.x, loupe.y); }
    else if (k === 'h') DC.useHint();
    else if (k === 'n') DC.doAction('next');
    else if (k === 'r') DC.doAction('retry');
    else if (k === 'p') DC.doAction('pause');
  };

  DC.bindInput = function (canvas) {
    function pos(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * 1280 / r.width,
               y: (e.clientY - r.top) * 720 / r.height };
    }
    canvas.addEventListener('mousemove', function (e) { S.mouse = pos(e); });
    canvas.addEventListener('click', function (e) {
      var p = pos(e); S.mouse = p; DC.handleClick(p.x, p.y);
    });
    window.addEventListener('keydown', function (e) {
      if (['Tab', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) >= 0)
        e.preventDefault();
      DC.handleKey(e.key);
    });
  };
})();
