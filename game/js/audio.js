// MONSOON PASS GP — audio.js
// WebAudio-only music + SFX. Every call is guarded: no AudioContext,
// no audio support, or no user gesture yet => silent no-op, game still runs.
MPG.audio = (function () {
  var ctx = null, master = null, engOsc = null, engGain = null, rainSrc = null, rainGain = null, muted = false, started = false;
  function ensure() {
    if (started) return !!ctx;
    started = true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
      // Engine hum: two detuned sawtooths through a lowpass.
      engOsc = ctx.createOscillator(); engOsc.type = 'sawtooth'; engOsc.frequency.value = 60;
      var engOsc2 = ctx.createOscillator(); engOsc2.type = 'square'; engOsc2.frequency.value = 90;
      engGain = ctx.createGain(); engGain.gain.value = 0.0;
      var filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 700;
      engOsc.connect(filt); engOsc2.connect(filt); filt.connect(engGain); engGain.connect(master);
      engOsc.start(); engOsc2.start();
      // Rain noise: looped white-noise buffer through a bandpass.
      var len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      rainSrc = ctx.createBufferSource(); rainSrc.buffer = buf; rainSrc.loop = true;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.4;
      rainGain = ctx.createGain(); rainGain.gain.value = 0.0;
      rainSrc.connect(bp); bp.connect(rainGain); rainGain.connect(master);
      rainSrc.start();
    } catch (e) { ctx = null; }
    return !!ctx;
  }
  function tone(freq, dur, type, vol, when) {
    if (!ensure() || muted) return;
    try {
      var t = ctx.currentTime + (when || 0);
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || 0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
  }
  function noiseBurst(dur, vol, freq) {
    if (!ensure() || muted) return;
    try {
      var len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var s = ctx.createBufferSource(); s.buffer = buf;
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 1200;
      var g = ctx.createGain(); g.gain.value = vol || 0.25;
      s.connect(f); f.connect(g); g.connect(master); s.start();
    } catch (e) {}
  }
  return {
    unlock: function () { ensure(); if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} } },
    toggleMute: function () { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
    isMuted: function () { return muted; },
    engine: function (pct, surging, rain) {
      if (!ctx || muted) return;
      try {
        var f = 55 + pct * 165 + (surging ? 90 : 0);
        engOsc.frequency.setTargetAtTime(f, ctx.currentTime, 0.08);
        engGain.gain.setTargetAtTime(0.05 + pct * 0.06, ctx.currentTime, 0.1);
        rainGain.gain.setTargetAtTime(Math.min(0.14, rain * 0.12), ctx.currentTime, 0.3);
      } catch (e) {}
    },
    chime: function () { tone(880, 0.25, 'sine', 0.22); tone(1318, 0.35, 'sine', 0.18, 0.09); },
    draftChime: function () { tone(1046, 0.15, 'triangle', 0.2); tone(1568, 0.2, 'triangle', 0.15, 0.07); },
    boost: function () { noiseBurst(0.7, 0.3, 2400); tone(220, 0.6, 'sawtooth', 0.12); tone(440, 0.6, 'sawtooth', 0.1, 0.1); },
    bump: function () { noiseBurst(0.18, 0.3, 500); },
    crash: function () { noiseBurst(0.5, 0.4, 350); tone(90, 0.4, 'square', 0.2); },
    thunder: function () { noiseBurst(1.4, 0.22, 220); },
    fanfare: function () {
      var notes = [523, 659, 784, 1046, 784, 1046];
      for (var i = 0; i < notes.length; i++) tone(notes[i], 0.32, 'triangle', 0.22, i * 0.14);
    },
    titleMelody: function () {
      if (!ensure() || muted) return;
      var notes = [392, 523, 659, 784, 659, 523, 587, 659];
      for (var i = 0; i < notes.length; i++) tone(notes[i], 0.3, 'triangle', 0.14, i * 0.16);
    },
    click: function () { tone(660, 0.08, 'square', 0.1); }
  };
})();
