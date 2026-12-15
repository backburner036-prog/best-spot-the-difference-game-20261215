// Painting one mirror panel: dusk sky, layered silhouettes, the scene's
// landmark, then the props. Both panels share this code — only the prop
// list differs, which is exactly where the six lies hide.
(function () {
  'use strict';
  var DC = window.DC = window.DC || {};
  var poly = DC.draw.poly, circ = DC.draw.circ, rect = DC.draw.rect;

  function ridge(c, baseY, amp, color, seed) {
    var rand = DC.rng(seed);
    c.beginPath(); c.moveTo(0, 500);
    for (var x = 0; x <= 600; x += 50)
      c.lineTo(x, baseY - rand() * amp);
    c.lineTo(600, 500); c.closePath(); c.fillStyle = color; c.fill();
  }

  function stupa(c, x, y, s, color) {
    c.beginPath(); c.arc(x, y, 16 * s, Math.PI, 0); c.fillStyle = color; c.fill();
    poly(c, [x - 4 * s, y - 16 * s, x + 4 * s, y - 16 * s, x, y - 34 * s], color);
    rect(c, x - 18 * s, y, 36 * s, 5 * s, color);
  }

  // Twelve landmark silhouettes, one per postcard.
  var LANDMARKS = {
    borobudur: function (c, sc) {
      ridge(c, 300, 90, sc.far, 41);
      for (var i = 0; i < 5; i++) {           // stepped pyramid terraces
        var w = 440 - i * 74, y = 452 - i * 42;
        rect(c, 300 - w / 2, y - 34, w, 36, i % 2 ? '#5a5248' : '#6b6257');
        rect(c, 300 - w / 2, y - 38, w, 6, '#7d7466');
      }
      stupa(c, 300, 218, 1.9, '#57503f');
      [-150, -84, 84, 150].forEach(function (dx) { stupa(c, 300 + dx, 300, 0.85, '#4c4638'); });
      [-190, -110, 110, 190].forEach(function (dx) { stupa(c, 300 + dx, 384, 0.7, '#453f33'); });
    },
    bali: function (c, sc) {
      ridge(c, 250, 110, sc.far, 42);
      for (var i = 0; i < 6; i++) {           // flooded rice terraces
        var y = 300 + i * 34;
        c.beginPath(); c.moveTo(0, y + 30);
        c.quadraticCurveTo(300, y - 26, 600, y + 30);
        c.lineTo(600, y + 52); c.quadraticCurveTo(300, y + 4, 0, y + 52);
        c.closePath(); c.fillStyle = i % 2 ? '#6fbf73' : '#9fd8c9'; c.fill();
      }
      [-1, 1].forEach(function (side) {        // split candi bentar gate
        var gx = 300 + side * 52;
        for (var j = 0; j < 6; j++)
          rect(c, gx - 26 + j * 3 * side * -1, 356 - j * 34, 52 - j * 6, 36, j % 2 ? '#8a5a48' : '#9c6a52');
      });
      rect(c, 268, 356, 64, 10, '#6e452a');
    },
    market: function (c, sc) {
      ridge(c, 270, 60, sc.far, 43);
      rect(c, 40, 250, 520, 130, '#7a4a3a');
      poly(c, [20, 252, 300, 178, 580, 252], '#93392f');
      poly(c, [20, 252, 300, 178, 300, 252], '#a8433a');
      for (var i = 0; i < 8; i++) {           // hanging batik cloths
        var x = 66 + i * 62, cols = ['#e63946', '#4361ee', '#2a9d8f', '#f4a259'];
        rect(c, x, 262, 44, 92, cols[i % 4]);
        circ(c, x + 22, 296, 11, 'rgba(248,243,227,0.75)');
        circ(c, x + 22, 330, 7, 'rgba(248,243,227,0.55)');
      }
      rect(c, 40, 378, 520, 10, '#5e3a2e');
    },
    harbour: function (c, sc) {
      ridge(c, 290, 50, sc.far, 44);
      rect(c, 0, 372, 600, 128, sc.water);
      for (var i = 0; i < 26; i++) {          // wave sparkle
        var r = DC.rng(500 + i);
        rect(c, r() * 580, 384 + r() * 100, 16 + r() * 22, 3, 'rgba(248,243,227,0.35)');
      }
      [[150, 330, 1.5], [420, 316, 1.8], [540, 352, 1.1]].forEach(function (b) {
        c.save(); c.translate(b[0], b[1]); c.scale(b[2], b[2]);
        poly(c, [-52, 26, 52, 26, 38, 44, -38, 44], '#6e452a');
        rect(c, -2, -86, 4, 112, '#4a3628'); rect(c, -30, -52, 60, 4, '#4a3628');
        poly(c, [3, -84, 3, 20, 44, 20], '#f8f3e3');
        poly(c, [-3, -70, -3, 20, -36, 20], '#e8d8b8');
        c.restore();
      });
      rect(c, 0, 446, 600, 54, '#7a5c3e');     // quay
    },
    toba: function (c, sc) {
      ridge(c, 300, 130, sc.far, 45);
      rect(c, 0, 352, 600, 148, sc.water);
      c.beginPath(); c.moveTo(120, 380);
      c.quadraticCurveTo(300, 250, 480, 380); c.closePath();
      c.fillStyle = sc.mid; c.fill();          // Samosir island
      [[240, 322], [330, 306], [392, 336]].forEach(function (h) {
        rect(c, h[0] - 20, h[1], 40, 26, '#8a5a3a');
        poly(c, [h[0] - 30, h[1], h[0], h[1] - 40, h[0] + 30, h[1]], '#93392f');
      });
      for (var i = 0; i < 20; i++) {
        var r = DC.rng(700 + i);
        rect(c, r() * 580, 400 + r() * 84, 18 + r() * 24, 3, 'rgba(248,243,227,0.3)');
      }
    },
    wayang: function (c, sc) {
      ridge(c, 320, 70, sc.far, 46);
      rect(c, 110, 120, 380, 300, '#f3e2b8');  // kelir screen, lamp-lit
      rect(c, 110, 120, 380, 300, 'rgba(244,162,89,0.25)');
      rect(c, 100, 108, 400, 14, '#6e2f2f'); rect(c, 100, 420, 400, 14, '#6e2f2f');
      // Shadow puppet silhouette with articulated arm.
      c.fillStyle = '#2a1a2e';
      c.beginPath(); c.ellipse(300, 268, 34, 74, 0.12, 0, Math.PI * 2); c.fill();
      circ(c, 316, 178, 24, '#2a1a2e');
      poly(c, [316, 156, 356, 96, 330, 150], '#2a1a2e');       // headdress
      c.strokeStyle = '#2a1a2e'; c.lineWidth = 13; c.lineCap = 'round';
      c.beginPath(); c.moveTo(322, 240); c.quadraticCurveTo(392, 268, 420, 208); c.stroke();
      c.beginPath(); c.moveTo(282, 330); c.lineTo(252, 416); c.stroke();
      c.beginPath(); c.moveTo(312, 336); c.lineTo(348, 414); c.stroke();
      circ(c, 420, 208, 9, '#2a1a2e');
      [[86, 392], [514, 392]].forEach(function (g) {           // great gongs
        rect(c, g[0] - 34, g[1] - 58, 8, 116, '#6e2f2f');
        rect(c, g[0] + 26, g[1] - 58, 8, 116, '#6e2f2f');
        circ(c, g[0], g[1], 34, '#e9b949'); circ(c, g[0], g[1], 12, '#c9973f');
      });
    },
    komodo: function (c, sc) {
      ridge(c, 300, 120, sc.far, 47);
      ridge(c, 380, 80, sc.mid, 48);
      rect(c, 0, 452, 600, 48, sc.water);
      c.save(); c.translate(300, 396); c.scale(2.1, 2.1);
      DC.paintProp(c, { type: 'komodo', x: 0, y: 0, s: 1, color: '#7d8f57',
                        flip: 1, lit: false, phase: 1 }, 0);
      c.restore();
    },
    bromo: function (c, sc) {
      ridge(c, 320, 90, sc.far, 49);
      poly(c, [60, 440, 250, 210, 420, 440], '#5c4a52');       // Batok cone
      for (var i = 0; i < 7; i++)
        poly(c, [250, 216, 96 + i * 48, 440, 128 + i * 48, 440], 'rgba(0,0,0,0.13)');
      poly(c, [330, 440, 470, 300, 600, 440], '#6e5648');      // Bromo crater
      c.beginPath(); c.ellipse(470, 302, 66, 15, 0, 0, Math.PI * 2);
      c.fillStyle = '#3a2c34'; c.fill();
      c.beginPath(); c.ellipse(470, 300, 44, 9, 0, 0, Math.PI * 2);
      c.fillStyle = '#e76f51'; c.fill();
      for (var j = 0; j < 6; j++)                              // smoke puffs
        circ(c, 470 + Math.sin(j * 1.7) * 16, 274 - j * 27, 11 + j * 4,
             'rgba(240,230,220,' + (0.34 - j * 0.045) + ')');
      rect(c, 0, 440, 600, 60, '#8a7a68');                      // sea of sand
    },
    prambanan: function (c, sc) {
      ridge(c, 320, 80, sc.far, 50);
      function spire(x, h, w) {
        for (var i = 0; i < 6; i++) {
          var ww = w * (1 - i * 0.13), y = 452 - i * (h / 6);
          rect(c, x - ww / 2, y - h / 6, ww, h / 6 + 2, i % 2 ? '#5a554c' : '#6b655a');
        }
        poly(c, [x - w * 0.14, 452 - h, x + w * 0.14, 452 - h, x, 452 - h - 42], '#4c463e');
        rect(c, x - 9, 408, 18, 44, '#332e28');
      }
      spire(300, 262, 118); spire(168, 196, 92); spire(432, 196, 92);
      spire(74, 132, 66); spire(526, 132, 66);
    },
    rajaampat: function (c, sc) {
      rect(c, 0, 330, 600, 170, sc.water);
      [[120, 330, 90, 170], [300, 352, 120, 210], [478, 336, 84, 150], [212, 386, 60, 96], [408, 392, 56, 88]]
        .forEach(function (k) {                                 // karst islets
          c.beginPath(); c.moveTo(k[0] - k[2] / 2, k[1] + 60);
          c.quadraticCurveTo(k[0] - k[2] / 2, k[1] - k[3] * 0.6, k[0], k[1] - k[3]);
          c.quadraticCurveTo(k[0] + k[2] / 2, k[1] - k[3] * 0.6, k[0] + k[2] / 2, k[1] + 60);
          c.closePath(); c.fillStyle = '#2a7d5f'; c.fill();
          c.beginPath(); c.ellipse(k[0], k[1] - k[3] + 12, k[2] * 0.42, 20, 0, 0, Math.PI * 2);
          c.fillStyle = '#35965e'; c.fill();
        });
      for (var i = 0; i < 24; i++) {
        var r = DC.rng(900 + i);
        rect(c, r() * 580, 420 + r() * 66, 16 + r() * 22, 3, 'rgba(248,243,227,0.4)');
      }
    },
    toraja: function (c, sc) {
      ridge(c, 300, 110, sc.far, 51);
      [[150, 392, 1.15], [330, 372, 1.45], [492, 398, 1.0]].forEach(function (h) {
        c.save(); c.translate(h[0], h[1]); c.scale(h[2], h[2]);
        rect(c, -46, -6, 92, 52, '#7a4a34');
        c.beginPath();                                          // saddle roof
        c.moveTo(-78, -44); c.quadraticCurveTo(0, 6, 78, -44);
        c.lineTo(62, -6); c.quadraticCurveTo(0, 34, -62, -6);
        c.closePath(); c.fillStyle = '#93392f'; c.fill();
        rect(c, -8, 12, 16, 34, '#3a2c20');
        circ(c, 0, -16, 9, '#f3e2b8'); circ(c, 0, -16, 4.5, '#93392f');
        c.restore();
      });
    },
    malioboro: function (c, sc) {
      var rand = DC.rng(52);
      for (var i = 0; i < 7; i++) {                             // shophouse row
        var x = i * 88, h = 190 + rand() * 90;
        rect(c, x + 4, 452 - h, 80, h, ['#54405a', '#6e4a52', '#44506e', '#5e5a44'][i % 4]);
        poly(c, [x, 452 - h, x + 44, 424 - h, x + 88, 452 - h], '#93392f');
        for (var r2 = 0; r2 < 3; r2++) for (var col = 0; col < 3; col++)
          rect(c, x + 14 + col * 24, 470 - h + r2 * 44, 15, 24,
               rand() < 0.65 ? '#ffd166' : '#2c3448');
      }
      rect(c, 0, 452, 600, 48, '#2e2a3c');                      // street
      rect(c, 0, 474, 600, 4, '#f3e2b8');
      rect(c, 216, 150, 168, 40, '#1f6f4a');                    // street sign
      c.fillStyle = '#f8f3e3'; c.font = 'bold 24px Georgia, serif';
      c.textAlign = 'center'; c.fillText('MALIOBORO', 300, 178);
    }
  };

  // Paint one 600x500 panel at the current transform origin.
  DC.paintPanel = function (c, scene, props, t) {
    var sky = c.createLinearGradient(0, 0, 0, 500);
    sky.addColorStop(0, scene.sky[0]); sky.addColorStop(0.72, scene.sky[1]);
    sky.addColorStop(1, scene.ground);
    rect(c, 0, 0, 600, 500, sky);
    // Low sun with a batik halo, fixed so both mirrors agree.
    circ(c, 486, 104, 58, 'rgba(255,209,102,0.28)');
    circ(c, 486, 104, 40, 'rgba(255,209,102,0.5)');
    circ(c, 486, 104, 27, '#ffe3a3');
    var rand = DC.rng(scene.seed + 5);                          // clouds + stars
    for (var i = 0; i < 7; i++) {
      var cx = 40 + rand() * 520, cy = 34 + rand() * 110, s = 0.55 + rand() * 0.7;
      c.fillStyle = 'rgba(248,243,227,0.38)';
      c.beginPath();
      c.ellipse(cx, cy, 40 * s, 11 * s, 0, 0, Math.PI * 2);
      c.ellipse(cx + 26 * s, cy + 4, 27 * s, 9 * s, 0, 0, Math.PI * 2);
      c.fill();
    }
    for (var j = 0; j < 26; j++)
      circ(c, rand() * 600, rand() * 150, 1.6, 'rgba(248,243,227,0.65)');
    LANDMARKS[scene.landmark](c, scene);
    if (!scene.water) {                                         // foreground ground
      c.beginPath(); c.moveTo(0, 500); c.lineTo(0, 462);
      c.quadraticCurveTo(300, 438, 600, 462); c.lineTo(600, 500);
      c.closePath(); c.fillStyle = scene.ground; c.fill();
    }
    props.forEach(function (p) { if (!p.gone) DC.paintProp(c, p, t); });
    // Mega-mendung wave trim along the panel foot.
    c.strokeStyle = 'rgba(248,243,227,0.5)'; c.lineWidth = 2.4;
    for (var x = 0; x < 600; x += 42) {
      c.beginPath(); c.arc(x + 21, 494, 15, Math.PI, 0); c.stroke();
    }
  };
})();
