// audio.js — synthesized gamelan-flavoured sound: pentatonic metallophone
// pings that climb with the streak, a deep gong for Cermin Gong, a soft
// wooden knock for a miss. WebAudio only, no files, starts on first input.
"use strict";
var DC = window.DC || (window.DC = {});

DC.audioCtx = null;
DC.audioMuted = false;
// Pelog-ish ladder, low to high.
DC.PELOG = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0];

DC.audioWake = function () {
  if (DC.audioCtx) {
    if (DC.audioCtx.state === "suspended") DC.audioCtx.resume();
    return;
  }
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (AC) DC.audioCtx = new AC();
  } catch (e) { DC.audioCtx = null; }
};

function tone(freq, seconds, gain, type, slideTo) {
  if (!DC.audioCtx || DC.audioMuted) return;
  var ctx = DC.audioCtx, t = ctx.currentTime;
  var osc = ctx.createOscillator(), amp = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(amp); amp.connect(ctx.destination);
  osc.start(t); osc.stop(t + seconds + 0.05);
  // A faint octave partial gives the metallophone its shimmer.
  var osc2 = ctx.createOscillator(), amp2 = ctx.createGain();
  osc2.type = "sine"; osc2.frequency.setValueAtTime(freq * 2.76, t);
  amp2.gain.setValueAtTime(gain * 0.28, t);
  amp2.gain.exponentialRampToValueAtTime(0.0001, t + seconds * 0.6);
  osc2.connect(amp2); amp2.connect(ctx.destination);
  osc2.start(t); osc2.stop(t + seconds);
}

DC.audioFind = function (streak) {
  var step = Math.min(DC.PELOG.length - 1, Math.max(0, streak - 1));
  tone(DC.PELOG[step], 0.85, 0.16);
  tone(DC.PELOG[step] / 2, 0.6, 0.06);
};
DC.audioMiss = function () { tone(146.8, 0.22, 0.12, "triangle", 98); };
DC.audioHint = function () {
  tone(DC.PELOG[4], 0.5, 0.10); tone(DC.PELOG[6], 0.7, 0.10);
};
DC.audioGong = function () {
  tone(98, 2.6, 0.30); tone(147, 2.0, 0.16); tone(196, 1.4, 0.10);
  tone(261.6, 0.9, 0.06);
};
DC.audioWin = function () {
  DC.PELOG.slice(0, 6).forEach(function (f, i) {
    setTimeout(function () { tone(f, 1.0, 0.14); }, i * 130);
  });
  setTimeout(DC.audioGong, 700);
};
DC.audioLose = function () {
  [392, 329.6, 261.6].forEach(function (f, i) {
    setTimeout(function () { tone(f, 0.9, 0.11, "triangle"); }, i * 220);
  });
};
DC.audioClick = function () { tone(523.3, 0.18, 0.07); };
