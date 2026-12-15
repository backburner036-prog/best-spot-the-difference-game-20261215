// Gamelan-flavoured synth: every sound is oscillators, no audio files.
// Finds climb a pentatonic ladder with the streak; the gong is a low
// inharmonic bloom of partials, struck only by the Cermin Gong mechanic.
(function () {
  'use strict';
  var DC = window.DC = window.DC || {};
  var ctx = null;
  DC.muted = false;

  function ac() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when, slideTo) {
    var a = ac(); if (!a || DC.muted) return;
    var t = a.currentTime + (when || 0);
    var osc = a.createOscillator(), g = a.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.16, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(a.destination);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  // Pelog-ish ladder the find chime climbs as the streak grows.
  var LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];

  DC.sfx = {
    find: function (streak) {
      var f = LADDER[Math.min(streak, LADDER.length - 1)];
      tone(f, 0.5, 'sine', 0.2); tone(f * 2, 0.28, 'sine', 0.07);
      tone(f * 2.76, 0.16, 'sine', 0.035);
    },
    miss: function () { tone(196, 0.28, 'triangle', 0.16, 0, 130); },
    hint: function () { tone(1318.5, 0.35, 'sine', 0.12); tone(1760, 0.4, 'sine', 0.09, 0.12); },
    gong: function () {
      [98, 147.3, 196.5, 261.2, 392.7].forEach(function (f, i) {
        tone(f, 2.6 - i * 0.3, 'sine', 0.22 / (i + 1));
      });
      tone(65.4, 3.2, 'sine', 0.2);
    },
    win: function () {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
        tone(f, 0.7, 'sine', 0.17, i * 0.13);
      });
    },
    lose: function () {
      [392, 329.63, 261.63].forEach(function (f, i) { tone(f, 0.6, 'triangle', 0.15, i * 0.18); });
    },
    click: function () { tone(880, 0.08, 'sine', 0.06); }
  };
})();
