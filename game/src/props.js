// Props: the small living details scattered over every postcard — palms,
// lanterns, kites, prau sails, market umbrellas. Placement is seeded, so a
// scene is identical on every visit and both mirror panels agree exactly.
(function () {
  'use strict';
  var DC = window.DC = window.DC || {};

  // Deterministic RNG (mulberry32): same seed, same archipelago.
  DC.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  var PALETTE = ['#e63946', '#f4a259', '#ffd166', '#2a9d8f', '#4361ee', '#ef476f', '#f8f3e3', '#7bc950'];
  DC.PALETTE = PALETTE;

  // Vertical band (panel-local y) each prop family lives in.
  var BAND = {
    bird: [46, 150], kite: [52, 168], flag: [120, 300], lantern: [96, 330],
    palm: [300, 452], tree: [296, 448], house: [318, 430], stall: [336, 446],
    umbrella: [322, 448], gong: [330, 440], komodo: [368, 462], boat: [356, 452],
    rock: [392, 474], flower: [404, 478]
  };

  // Scatter ~34 props: the scene mix repeats so every family appears, with a
  // minimum spacing so differences stay readable instead of stacking.
  DC.makeProps = function (scene) {
    var rand = DC.rng(scene.seed);
    var props = [], tries = 0;
    while (props.length < 34 && tries < 900) {
      tries++;
      var type = scene.mix[props.length % scene.mix.length];
      var band = BAND[type];
      var p = {
        type: type,
        x: 34 + rand() * 532,
        y: band[0] + rand() * (band[1] - band[0]),
        s: 0.8 + rand() * 0.55,
        color: PALETTE[Math.floor(rand() * PALETTE.length)],
        flip: rand() < 0.5 ? -1 : 1,
        lit: rand() < 0.55,
        phase: rand() * Math.PI * 2
      };
      var crowded = props.some(function (q) {
        var dx = q.x - p.x, dy = q.y - p.y;
        return dx * dx + dy * dy < 52 * 52;
      });
      if (!crowded) props.push(p);
    }
    return props.sort(function (a, b) { return a.y - b.y; });
  };

  function poly(c, pts, fill) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  function circ(c, x, y, r, fill) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
  }
  function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
  DC.draw = { poly: poly, circ: circ, rect: rect };

  // One painter per prop family; origin at the prop centre, unit ~26px.
  var PAINTERS = {
    tree: function (c, p) {
      rect(c, -3, 2, 6, 22, '#5e3a2e');
      circ(c, 0, -12, 17, '#2f7d4f'); circ(c, -13, -2, 12, '#35965e'); circ(c, 13, -3, 12, '#277047');
      circ(c, -6, -16, 3, p.color); circ(c, 8, -8, 3, p.color); circ(c, 1, -22, 3, p.color);
    },
    palm: function (c, p) {
      c.strokeStyle = '#6e4a2f'; c.lineWidth = 5; c.beginPath();
      c.moveTo(0, 26); c.quadraticCurveTo(p.flip * 8, 0, p.flip * 16, -20); c.stroke();
      c.strokeStyle = '#2e9e5b'; c.lineWidth = 4;
      for (var i = 0; i < 6; i++) {
        var a = -0.3 - i * 0.5;
        c.beginPath(); c.moveTo(p.flip * 16, -20);
        c.quadraticCurveTo(p.flip * 16 + Math.cos(a) * 20, -20 + Math.sin(a) * 14 - 8,
          p.flip * 16 + Math.cos(a) * 34, -20 + Math.sin(a) * 22 + 8); c.stroke();
      }
      circ(c, p.flip * 13, -16, 4, '#8a6d3b'); circ(c, p.flip * 19, -15, 4, '#8a6d3b');
    },
    lantern: function (c, p) {
      c.strokeStyle = 'rgba(20,16,32,0.7)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -14); c.stroke();
      if (p.lit) { var g = c.createRadialGradient(0, 0, 2, 0, 0, 30);
        g.addColorStop(0, 'rgba(255,214,120,0.85)'); g.addColorStop(1, 'rgba(255,214,120,0)');
        circ(c, 0, 0, 30, g); }
      c.beginPath(); c.ellipse(0, 0, 12, 15, 0, 0, Math.PI * 2);
      c.fillStyle = p.lit ? '#ffb703' : '#8d8577'; c.fill();
      c.strokeStyle = p.color; c.lineWidth = 2.4;
      [-8, 0, 8].forEach(function (dy) {
        c.beginPath(); c.ellipse(0, dy * 0.4, 12 - Math.abs(dy) * 0.5, 5, 0, 0, Math.PI); c.stroke();
      });
      rect(c, -5, -17, 10, 4, '#3a2c20'); rect(c, -5, 13, 10, 4, '#3a2c20');
      c.strokeStyle = p.color; c.beginPath(); c.moveTo(0, 17); c.lineTo(0, 27); c.stroke();
    },
    bird: function (c, p, t) {
      var flap = Math.sin(t * 6 + p.phase) * 5;
      c.strokeStyle = '#22304a'; c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-16, flap); c.quadraticCurveTo(-6, -7 - flap, 0, 0);
      c.quadraticCurveTo(7, -8 - flap, 17, flap - 2); c.stroke();
      circ(c, p.flip * 3, 1, 3.4, p.color);
    },
    kite: function (c, p, t) {
      var sway = Math.sin(t * 1.6 + p.phase) * 3;
      poly(c, [sway, -20, 15 + sway, 0, sway, 24, -15 + sway, 0], p.color);
      poly(c, [sway, -20, 15 + sway, 0, sway, 0], 'rgba(255,255,255,0.35)');
      c.strokeStyle = 'rgba(248,243,227,0.8)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(sway, 24); c.quadraticCurveTo(sway - 12, 40, sway + 4, 54); c.stroke();
      circ(c, sway - 6, 38, 3, '#ffd166'); circ(c, sway + 1, 48, 3, '#ef476f');
    },
    flag: function (c, p, t) {
      rect(c, -1.5, -26, 3, 52, '#4a3628');
      var wave = Math.sin(t * 3 + p.phase) * 3;
      poly(c, [1, -26, p.flip * 30, -20 + wave, 1, -12], p.color);
      poly(c, [1, -12, p.flip * 24, -8 + wave, 1, -2], '#f8f3e3');
    },
    flower: function (c, p) {
      c.strokeStyle = '#2f7d4f'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, 16); c.quadraticCurveTo(3, 4, 0, -4); c.stroke();
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        circ(c, Math.cos(a) * 8, -10 + Math.sin(a) * 8, 6.5, p.color);
      }
      circ(c, 0, -10, 5, '#ffd166');
      poly(c, [0, 8, -13, 2, -12, 13], '#35965e');
    },
    rock: function (c, p) {
      poly(c, [-20, 12, -12, -8, 2, -16, 18, -4, 22, 12], '#7d7a72');
      poly(c, [-12, -8, 2, -16, 6, 2, -8, 8], '#98948a');
      poly(c, [2, -16, 18, -4, 10, 6, 6, 2], '#66635c');
    },
    boat: function (c, p, t) {
      var bob = Math.sin(t * 1.8 + p.phase) * 2;
      c.save(); c.translate(0, bob);
      poly(c, [-30, 8, 30, 8, 20, 20, -20, 20], '#7a4a2e');
      rect(c, -30, 4, 60, 5, p.color);
      rect(c, -1.5, -34, 3, 40, '#4a3628');
      poly(c, [2, -34, 2, 2, p.flip * 26, 2], '#f8f3e3');
      poly(c, [-2, -28, -2, 2, p.flip * -19, 2], p.color);
      c.restore();
    },
    stall: function (c, p) {
      rect(c, -24, -2, 48, 26, '#8a5a3a');
      rect(c, -24, 8, 48, 4, '#6e452a');
      for (var i = 0; i < 5; i++)
        poly(c, [-28 + i * 12, -4, -16 + i * 12, -4, -19 + i * 12, -20, -25 + i * 12, -20],
          i % 2 ? '#f8f3e3' : p.color);
      circ(c, -14, 2, 5, '#ffd166'); circ(c, 0, 1, 5, '#ef476f'); circ(c, 14, 2, 5, '#2a9d8f');
    },
    umbrella: function (c, p) {
      c.strokeStyle = '#4a3628'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, 26); c.lineTo(0, -6); c.stroke();
      for (var i = 0; i < 6; i++) {
        var a0 = Math.PI + i * Math.PI / 6, a1 = Math.PI + (i + 1) * Math.PI / 6;
        poly(c, [0, -8, Math.cos(a0) * 30, -8 + Math.sin(a0) * 22,
                 Math.cos(a1) * 30, -8 + Math.sin(a1) * 22], i % 2 ? '#f8f3e3' : p.color);
      }
      circ(c, 0, -30, 3.4, '#ffd166');
    },
    gong: function (c, p) {
      rect(c, -26, -26, 5, 52, '#6e2f2f'); rect(c, 21, -26, 5, 52, '#6e2f2f');
      rect(c, -28, -30, 56, 6, '#8a3b3b');
      circ(c, 0, 0, 20, p.lit ? '#e9b949' : '#a8894a');
      circ(c, 0, 0, 14, p.lit ? '#f4cf6a' : '#b89a58');
      circ(c, 0, 0, 6, '#c9973f');
    },
    house: function (c, p) {
      rect(c, -22, -4, 44, 28, '#a9714b');
      poly(c, [-28, -4, 0, -34, 28, -4], p.color);
      poly(c, [-28, -4, 0, -34, 0, -4], 'rgba(0,0,0,0.18)');
      rect(c, -6, 6, 12, 18, '#4a3628');
      rect(c, -18, 4, 9, 9, p.lit ? '#ffd166' : '#3a4458');
      rect(c, 10, 4, 9, 9, p.lit ? '#ffd166' : '#3a4458');
      rect(c, -24, 22, 4, 8, '#5e3a2e'); rect(c, 20, 22, 4, 8, '#5e3a2e');
    },
    komodo: function (c, p, t) {
      var tongue = Math.sin(t * 2.4 + p.phase) > 0.55;
      c.save(); c.scale(p.flip, 1);
      poly(c, [-34, 10, -58, 16, -34, 18], '#6b7a4a');               // tail
      c.beginPath(); c.ellipse(0, 6, 36, 13, 0, 0, Math.PI * 2);
      c.fillStyle = '#7d8f57'; c.fill();
      c.beginPath(); c.ellipse(40, 0, 15, 9, -0.15, 0, Math.PI * 2); c.fill(); // head
      circ(c, 46, -4, 2.6, '#1c2416');
      if (tongue) { c.strokeStyle = '#e63946'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(54, 2); c.lineTo(66, 0); c.moveTo(66, 0); c.lineTo(71, -4);
        c.moveTo(66, 0); c.lineTo(71, 4); c.stroke(); }
      [[-22, 16], [20, 16]].forEach(function (leg) {
        poly(c, [leg[0] - 6, leg[1] - 6, leg[0] + 7, leg[1] - 6, leg[0] + 9, leg[1] + 8, leg[0] - 4, leg[1] + 8], '#67784a');
      });
      for (var i = 0; i < 7; i++) circ(c, -26 + i * 9, -2 + (i % 2) * 5, 3, '#5c6e42');
      c.restore();
    }
  };

  DC.paintProp = function (c, p, t) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    PAINTERS[p.type](c, p, t || 0);
    c.restore();
  };
})();
