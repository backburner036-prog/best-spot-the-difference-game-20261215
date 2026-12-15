// Screens: the archipelago map (12 scene cards with live thumbnails),
// the codex postcard gallery with the six-lie legend, and the pause /
// win / lose overlays. Card and button geometry is exported for input.
(function () {
  'use strict';
  var DC = window.DC = window.DC || {};
  var S = DC.state, text = DC.text;

  function stars(c, x, y, n, size) {
    for (var i = 0; i < 3; i++) {
      c.save(); c.translate(x + i * (size * 2.2), y);
      c.beginPath();
      for (var k = 0; k < 10; k++) {
        var r = k % 2 ? size * 0.45 : size, a = -Math.PI / 2 + k * Math.PI / 5;
        if (k === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
      c.fillStyle = i < n ? '#ffd166' : 'rgba(248,243,227,0.22)'; c.fill();
      c.restore();
    }
  }
  DC.drawStars = stars;

  // Thumbnail: the real scene painter, scaled into the card.
  function thumb(c, scene, x, y, w, h, t) {
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.translate(x, y); c.scale(w / 600, h / 500);
    DC.paintPanel(c, scene, DC.makeProps(scene), t);
    c.restore();
    c.strokeStyle = '#c9a44a'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
  }

  DC.mapCards = function () {
    return DC.SCENES.map(function (scene, i) {
      var col = i % 4, row = Math.floor(i / 4);
      return { i: i, x: 36 + col * 308, y: 168 + row * 172, w: 292, h: 158 };
    });
  };
  DC.difficultyButtons = function () {
    return Object.keys(DC.DIFFICULTIES).map(function (id, i) {
      return { id: id, x: 392 + i * 172, y: 104, w: 160, h: 44,
               label: DC.DIFFICULTIES[id].label };
    });
  };

  DC.drawMap = function (c, t) {
    DC.drawBackdrop(c);
    text(c, 'DUA CERMIN NUSANTARA', 640, 52, 42, '#ffd166', 'center');
    text(c, '12 Scenes · 108 Differences · One Archipelago Hunt — pick a postcard',
         640, 84, 21, '#e8dcc0', 'center', 'normal');
    DC.difficultyButtons().forEach(function (b) {
      DC.drawButton(c, b, S.difficulty === b.id);
    });
    text(c, DC.DIFFICULTIES[S.difficulty].note + '   ·   Codex (C)   ·   Total found: ' +
         DC.save.totalFound, 640, 162, 17, '#a99bc4', 'center', 'normal');
    DC.mapCards().forEach(function (card) {
      var scene = DC.SCENES[card.i];
      var locked = card.i >= DC.save.unlocked;
      DC.roundRect(c, card.x, card.y, card.w, card.h, 12,
                   locked ? '#241c38' : '#33284d', '#c9a44a');
      thumb(c, scene, card.x + 10, card.y + 10, card.w - 20, 92, t);
      if (locked) {
        c.fillStyle = 'rgba(20,14,36,0.62)';
        c.fillRect(card.x + 10, card.y + 10, card.w - 20, 92);
        text(c, 'LOCKED', card.x + card.w / 2, card.y + 62, 26, '#e8dcc0', 'center');
      }
      text(c, (card.i + 1) + '. ' + scene.name, card.x + 14, card.y + 128, 19, '#f8f3e3');
      text(c, scene.diffs + ' differences', card.x + 14, card.y + 150, 15,
           '#a99bc4', 'left', 'normal');
      stars(c, card.x + card.w - 84, card.y + 136, DC.save.stars[scene.id] || 0, 11);
    });
  };

  DC.drawCodex = function (c, t) {
    DC.drawBackdrop(c);
    text(c, 'CODEX OF THE ARCHIPELAGO', 640, 48, 38, '#ffd166', 'center');
    text(c, 'Twelve postcards, six ways the mirror lies — Esc or C returns to the map',
         640, 78, 20, '#e8dcc0', 'center', 'normal');
    DC.SCENES.forEach(function (scene, i) {
      var col = i % 6, row = Math.floor(i / 6);
      var x = 30 + col * 206, y = 100 + row * 216;
      DC.roundRect(c, x, y, 196, 204, 10, '#f3e2b8', '#c9a44a');
      thumb(c, scene, x + 8, y + 8, 180, 128, t);
      text(c, scene.name, x + 98, y + 160, 16, '#3a2c20', 'center');
      text(c, scene.sub + ' · ' + scene.diffs + ' diffs', x + 98, y + 182, 13,
           '#6e5a44', 'center', 'normal');
      stars(c, x + 66, y + 194, DC.save.stars[scene.id] || 0, 7);
    });
    // Legend of the six difference types.
    var y = 548;
    DC.roundRect(c, 30, y, 1220, 142, 12, '#241a3f', '#c9a44a');
    text(c, 'THE SIX LIES OF THE RIGHT MIRROR', 640, y + 34, 22, '#ffd166', 'center');
    DC.DIFF_TYPES.forEach(function (d, i) {
      var x = 56 + (i % 3) * 410, yy = y + 72 + Math.floor(i / 3) * 44;
      text(c, '◆ ' + d.label, x, yy, 20, '#f8f3e3');
      text(c, d.blurb, x + 196, yy, 17, '#a99bc4', 'left', 'normal');
    });
  };

  DC.overlayButtons = function () {
    if (S.over) return [
      { id: 'next', label: S.won && S.sceneIdx < 11 ? 'Next Scene (N)' : 'Retry (R)',
        x: 440, y: 452, w: 190, h: 50 },
      { id: 'map', label: 'Map (Esc)', x: 650, y: 452, w: 190, h: 50 }
    ];
    if (S.paused) return [
      { id: 'pause', label: 'Resume (P)', x: 440, y: 400, w: 190, h: 50 },
      { id: 'map', label: 'Map (Esc)', x: 650, y: 400, w: 190, h: 50 }
    ];
    return [];
  };

  DC.drawOverlay = function (c) {
    if (!S.paused && !S.over) return;
    c.fillStyle = 'rgba(16,10,30,0.72)'; c.fillRect(0, 0, 1280, 720);
    DC.roundRect(c, 340, 170, 600, 370, 18, '#2c1e47', '#ffd166');
    var scene = DC.SCENES[S.sceneIdx];
    if (S.paused && !S.over) {
      text(c, 'PAUSED', 640, 268, 52, '#ffd166', 'center');
      text(c, scene.name + ' — the mirrors wait for you.', 640, 312, 21,
           '#e8dcc0', 'center', 'normal');
    } else if (S.won) {
      text(c, 'SCENE COMPLETE!', 640, 248, 48, '#ffd166', 'center');
      stars(c, 566, 300, S.stars, 26);
      text(c, scene.name + ' · Score ' + S.score + ' · Misses ' + S.misses +
           ' · Best streak x' + S.bestStreak, 640, 356, 21, '#f8f3e3', 'center', 'normal');
      text(c, S.sceneIdx < 11 ? 'Next postcard unlocked: ' +
           DC.SCENES[S.sceneIdx + 1].name : 'The whole archipelago is yours!',
           640, 392, 20, '#9fd8c9', 'center', 'normal');
    } else {
      text(c, 'TIME UP', 640, 248, 52, '#ef476f', 'center');
      text(c, DC.remaining() + ' differences stayed hidden in ' + scene.name + '.',
           640, 306, 22, '#f8f3e3', 'center', 'normal');
      text(c, 'Score ' + S.score + ' · Found ' + S.foundCount + '/' +
           S.built.diffs.length + ' — the gong believes in you.',
           640, 344, 20, '#e8dcc0', 'center', 'normal');
    }
    DC.overlayButtons().forEach(function (b) { DC.drawButton(c, b, b.id === 'next'); });
  };
})();
