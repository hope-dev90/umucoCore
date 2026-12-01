// Original soundtrack for the 3D museum tour, generated live with the Web Audio API
// (nothing is downloaded). Ingoma-style drums in a 12/8 feel, an inanga-like
// plucked pentatonic melody, a low drone and a large-hall reverb.
//
// To use a recorded song instead, set `audioSrc` on the museum slide in
// src/data/showcase.js; createFileTrack() below then plays that file.

const BPM = 92;
const STEP = 60 / BPM / 3; // triplet eighths → 12 steps per bar of 12/8
const LOOKAHEAD = 0.15; // seconds scheduled ahead
const TICK_MS = 25;

// Two bars (24 steps). 1 = hit.
const LOW = [1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0];
const MID = [0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0];
const SLAP = [0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1];

// D minor pentatonic over two octaves.
const SCALE = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66, 349.23, 392.0, 440.0];
const _ = null;
// Four bars (48 steps) of melody: scale indices.
const MELODY = [
  5, _, _, 4, _, 3, _, _, 4, _, _, _,
  2, _, 3, _, 4, _, 3, _, _, _, _, _,
  5, _, 7, _, 6, _, 5, _, _, 4, _, _,
  3, _, _, 2, _, 1, 0, _, _, _, _, _,
];

function makeImpulse(ctx, seconds = 3.2, decay = 2.6) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** decay;
  }
  return impulse;
}

function makeNoise(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

export function createMuseumSoundtrack() {
  let ctx;
  let master;
  let dry;
  let wet;
  let noise;
  let drone = [];
  let timer;
  let step = 0;
  let nextTime = 0;
  let running = false;

  const envelope = (gainNode, t, peak, decay) => {
    gainNode.gain.setValueAtTime(0.0001, t);
    gainNode.gain.exponentialRampToValueAtTime(peak, t + 0.005);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  };

  const out = (node, reverb = 0.35) => {
    node.connect(dry);
    const send = ctx.createGain();
    send.gain.value = reverb;
    node.connect(send).connect(wet);
  };

  function drum(t, from, to, peak, decay) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + decay * 0.5);
    envelope(gain, t, peak, decay);
    osc.connect(gain);
    out(gain, 0.25);
    osc.start(t);
    osc.stop(t + decay + 0.05);
  }

  function slap(t, peak) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1900;
    band.Q.value = 1.2;
    const gain = ctx.createGain();
    envelope(gain, t, peak, 0.09);
    src.connect(band).connect(gain);
    out(gain, 0.3);
    src.start(t);
    src.stop(t + 0.12);
  }

  function pluck(t, freq) {
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 4;
    filter.frequency.setValueAtTime(4200, t);
    filter.frequency.exponentialRampToValueAtTime(500, t + 1.2);
    envelope(gain, t, 0.22, 2.2);
    [0, 6].forEach((detune, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      const level = ctx.createGain();
      level.gain.value = i === 0 ? 1 : 0.35;
      osc.connect(level).connect(filter);
      osc.start(t);
      osc.stop(t + 2.3);
    });
    filter.connect(gain);
    out(gain, 0.55);
  }

  function schedule(s, t) {
    const bar = Math.floor(s / 12);
    const i = s % 24;
    // Build up: low drum first, then mid + slaps, then the inanga melody.
    if (LOW[i]) drum(t, 95, 48, 0.9, 0.7);
    if (bar >= 2 && MID[i]) drum(t, 190, 120, 0.45, 0.3);
    if (bar >= 2 && SLAP[i]) slap(t, i % 3 === 0 ? 0.28 : 0.16);
    const note = MELODY[s % 48];
    if (bar >= 4 && note !== null) pluck(t, SCALE[note]);
  }

  function tick() {
    while (nextTime < ctx.currentTime + LOOKAHEAD) {
      // Slight human timing.
      schedule(step, nextTime + (Math.random() - 0.5) * 0.008);
      nextTime += STEP;
      step += 1;
    }
  }

  function startDrone() {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 380;
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoDepth.gain.value = 160;
    lfo.connect(lfoDepth).connect(filter.frequency);
    const gain = ctx.createGain();
    gain.gain.value = 0.06;
    const oscs = [73.42, 110.0, 146.83].map((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = f;
      osc.detune.value = (i - 1) * 5;
      osc.connect(filter);
      osc.start();
      return osc;
    });
    filter.connect(gain);
    out(gain, 0.6);
    lfo.start();
    drone = [...oscs, lfo];
  }

  return {
    async start() {
      if (running) return;
      running = true;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        ctx = new AudioCtx();
        master = ctx.createGain();
        const comp = ctx.createDynamicsCompressor();
        master.connect(comp).connect(ctx.destination);
        dry = ctx.createGain();
        dry.connect(master);
        const convolver = ctx.createConvolver();
        convolver.buffer = makeImpulse(ctx);
        wet = ctx.createGain();
        wet.connect(convolver).connect(master);
        noise = makeNoise(ctx);
      }
      await ctx.resume();
      if (!running) return;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.8, now + 2.5);
      step = 0;
      nextTime = now + 0.1;
      startDrone();
      timer = setInterval(tick, TICK_MS);
    },

    stop() {
      if (!running) return;
      running = false;
      clearInterval(timer);
      if (!ctx) return;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      const oldDrone = drone;
      drone = [];
      setTimeout(() => {
        oldDrone.forEach((osc) => osc.stop());
        if (!running) ctx.suspend();
      }, 900);
    },
  };
}

/** Same start/stop interface, for a recorded audio file (looped, with fades). */
export function createFileTrack(src) {
  const audio = new Audio(src);
  audio.loop = true;
  audio.preload = 'auto';
  let fade;

  const fadeTo = (target, done) => {
    clearInterval(fade);
    fade = setInterval(() => {
      const next = audio.volume + (target > audio.volume ? 0.05 : -0.05);
      audio.volume = Math.min(1, Math.max(0, next));
      if (Math.abs(audio.volume - target) < 0.05) {
        audio.volume = target;
        clearInterval(fade);
        done?.();
      }
    }, 60);
  };

  return {
    start() {
      audio.volume = 0;
      audio.currentTime = 0;
      audio.play().catch(() => {});
      fadeTo(0.9);
    },
    stop() {
      fadeTo(0, () => audio.pause());
    },
  };
}
