// HUD: the one-second read. Giant remaining counter in the middle, timer
// bar, score, streak, hints and the Cermin Gong meter across the top;
// Hint / Pause / Map / Next along the bottom with the message line.
(function () {
  'use strict';
  var DC = window.DC = window.DC || {};
  var S = DC.state;

  function text(c, str, x, y, size, color, align, weight) {
    c.fillStyle = color; c.textAlign = align || 'left';
    c.font = (weight || 'bold') + ' ' + size + 'px Georgia, "Times New Roman", serif';
    c.fillText(str, x, y);
  }
  DC.text = text;

  function roundRect(c, x, y, w, h, r, fill, stroke) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
  }
  DC.roundRect = roundRect;

  // Bottom-bar buttons during play; input.js hit-tests the same list.
  DC.playButtons = function () {
    var labels = [
      { id: 'hint', label: 'Hint (H) · ' + S.hintsLeft },
      { id: 'pause', label: S.paused ? 'Resume (P)' : 'Pause (P)' },
      { id: 'map', label: 'Map (Esc)' },
      { id: 'next', label: 'Next (N)' }
    ];
    return labels.map(function (b, i) {
      return { id: b.id, label: b.label, x: 24 + i * 158, y: 648, w: 146, h: 44 };
    });
  };

  DC.drawButton = function (c, b, hot) {
    var hover = S.mouse.x >= b.x && S.mouse.x <= b.x + b.w &&
                S.mouse.y >= b.y && S.mouse.y <= b.y + b.h;
    roundRect(c, b.x, b.y, b.w, b.h, 10,
      hot ? '#b8860b' : (hover ? '#4a3a63' : '#33284d'), '#c9a44a');
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 7, 19, '#f8f3e3', 'center');
  };

  DC.drawBackdrop = function (c) {
    var g = c.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, '#1b1430'); g.addColorStop(1, '#2c1e3f');
    c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
    // Batik kawung dots, faint, behind everything.
    c.fillStyle = 'rgba(201,164,74,0.10)';
    for (var x = 26; x < 1280; x += 52)
      for (var y = 22; y < 720; y += 52) {
        c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill();
      }
  };

  DC.drawHud = function (c, now) {
    var scene = DC.SCENES[S.sceneIdx];
    var diff = DC.DIFFICULTIES[S.difficulty];
    text(c, 'DUA CERMIN NUSANTARA', 24, 36, 25, '#ffd166');
    text(c, scene.name + ' · ' + scene.sub + ' · ' + diff.label,
         24, 64, 19, '#e8dcc0', 'left', 'normal');

    // The counter a judge reads in one second.
    var left = DC.remaining();
    roundRect(c, 508, 10, 264, 88, 14, '#241a3f', '#ffd166');
    text(c, left + ' LEFT', 640, 56, 46, left <= 2 ? '#ef476f' : '#ffd166', 'center');
    text(c, S.foundCount + '/' + S.built.diffs.length + ' FOUND',
         640, 86, 21, '#f8f3e3', 'center');

    // Timer bar + seconds (red under 15s), or the Relaxed promise.
    if (diff.time > 0) {
      var frac = Math.max(0, Math.min(1, S.timeLeft / diff.time));
      var urgent = S.timeLeft < 15;
      roundRect(c, 24, 80, 400, 18, 9, '#241a3f', '#8a7a5a');
      if (frac > 0) roundRect(c, 26, 82, 396 * frac, 14, 7,
                              urgent ? '#e63946' : '#2a9d8f');
      text(c, Math.ceil(S.timeLeft) + 's', 436, 96, 24,
           urgent ? '#ff6b7a' : '#f8f3e3');
    } else text(c, 'Relaxed — no timer', 24, 96, 21, '#9fd8c9', 'left', 'normal');

    // Score / streak / hints / gong meter, right side.
    text(c, 'Score ' + S.score, 1256, 36, 26, '#f8f3e3', 'right');
    text(c, 'Streak x' + S.streak + '   Hints ' + S.hintsLeft,
         1256, 64, 20, '#e8dcc0', 'right', 'normal');
    text(c, 'CERMIN GONG', 1136, 92, 16, '#c9a44a', 'right');
    for (var i = 0; i < 3; i++) {
      var gx = 1162 + i * 32;
      c.beginPath(); c.arc(gx, 86, 11, 0, Math.PI * 2);
      c.fillStyle = i < S.gongMeter ? '#ffd166' : '#3a2f55'; c.fill();
      c.strokeStyle = '#c9a44a'; c.lineWidth = 2; c.stroke();
      if (i < S.gongMeter) { c.beginPath(); c.arc(gx, 86, 4.5, 0, Math.PI * 2);
        c.fillStyle = '#b8860b'; c.fill(); }
    }

    // Bottom bar: buttons, message, controls reminder.
    DC.playButtons().forEach(function (b) { DC.drawButton(c, b, b.id === 'hint'); });
    if (now < S.messageUntil)
      text(c, S.message, 688, 676, 21, '#ffe3a3', 'left', 'normal');
    text(c, 'Click either mirror · Arrows/WASD loupe · Tab panel · Enter mark · M mute',
         1256, 712, 15, '#a99bc4', 'right', 'normal');
  };

  // Gold pulsing rings on BOTH panels for every found difference.
  DC.drawFoundRings = function (c, now) {
    var pulse = 30 + Math.sin(now / 240) * 3;
    S.built.diffs.forEach(function (d) {
      if (!S.found[d.index]) return;
      [DC.PANEL.leftX, DC.PANEL.rightX].forEach(function (px) {
        c.beginPath(); c.arc(px + d.x, DC.PANEL.y + d.y, pulse, 0, Math.PI * 2);
        c.strokeStyle = '#ffd166'; c.lineWidth = 5; c.stroke();
        c.beginPath(); c.arc(px + d.x, DC.PANEL.y + d.y, pulse + 6, 0, Math.PI * 2);
        c.strokeStyle = 'rgba(255,209,102,0.45)'; c.lineWidth = 2.5; c.stroke();
      });
    });
    // Hint: white ring on both mirrors.
    if (S.hintIdx >= 0) {
      var d = S.built.diffs[S.hintIdx];
      [DC.PANEL.leftX, DC.PANEL.rightX].forEach(function (px) {
        c.beginPath();
        c.arc(px + d.x, DC.PANEL.y + d.y, 40 + Math.sin(now / 130) * 6, 0, Math.PI * 2);
        c.strokeStyle = '#ffffff'; c.lineWidth = 4;
        c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]);
      });
    }
    // Gong echo: golden quadrant wash.
    if (S.gongEcho) {
      [DC.PANEL.leftX, DC.PANEL.rightX].forEach(function (px) {
        c.fillStyle = 'rgba(255,209,102,0.20)';
        c.fillRect(px + S.gongEcho.x, DC.PANEL.y + S.gongEcho.y, 300, 250);
        c.strokeStyle = 'rgba(255,209,102,0.8)'; c.lineWidth = 3;
        c.strokeRect(px + S.gongEcho.x, DC.PANEL.y + S.gongEcho.y, 300, 250);
      });
    }
    // Miss marks: red X fading out.
    S.marks.forEach(function (m) {
      c.strokeStyle = '#ff4757'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(m.x - 15, m.y - 15); c.lineTo(m.x + 15, m.y + 15);
      c.moveTo(m.x + 15, m.y - 15); c.lineTo(m.x - 15, m.y + 15);
      c.stroke();
    });
    // Find particles.
    S.particles.forEach(function (p) {
      c.globalAlpha = Math.max(0, p.life);
      c.beginPath(); c.arc(p.x, p.y, 4, 0, Math.PI * 2);
      c.fillStyle = p.color; c.fill(); c.globalAlpha = 1;
    });
  };
})();
