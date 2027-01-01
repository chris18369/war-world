// War World: chiptune sounds, all made in code.
const SND = (() => {
  let ac, master, muted = false, timer, step = 0, next = 0, boss = false, level = 0;
  try { muted = localStorage.getItem('ww-mute') === '1'; } catch {}
  function start() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); master = ac.createGain(); master.gain.value = muted ? 0 : .5; master.connect(ac.destination); }
    ac.resume?.().catch(() => {});
  }
  function tone(f, d, { type = 'square', v = .12, to, at = 0 } = {}) {
    if (!ac) return; const t = Math.max(ac.currentTime, at || ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d + .02);
  }
  let nb;
  function noise(d, v = .15, at = 0, hp = 800) {
    if (!ac) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const t = Math.max(ac.currentTime, at || 0), s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    s.buffer = nb; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + d);
  }
  const seq = (ns, gap, o) => ac && ns.forEach((n, i) => tone(n, gap * 1.6, { ...o, at: ac.currentTime + i * gap }));
  const fx = {
    jump: () => tone(260, .16, { to: 560 }), spring: () => tone(380, .2, { to: 980 }), swing: () => noise(.09, .12, 0, 2500), sling: () => tone(700, .08, { to: 240, type: 'triangle', v: .25 }),
    hit: () => { noise(.1, .2); tone(200, .1, { to: 90 }); }, ko: () => { noise(.22, .22, 0, 400); tone(420, .25, { to: 60 }); }, hurt: () => tone(330, .3, { to: 80, type: 'sawtooth', v: .16 }),
    medal: () => seq([659, 784, 988, 1319, 1568], .09), coin: () => seq([1319, 1760], .05, { v: .05 }), buy: () => seq([784, 988, 1175, 1568], .07), scrap: () => seq([988, 1319], .05, { v: .06 }), heart: () => seq([523, 659, 784], .06), item: () => seq([523, 659, 784, 1047], .08), deflect: () => seq([1400, 1900], .04, { v: .1 }),
    crate: () => noise(.14, .25, 0, 300), alert: () => seq([740, 740], .07, { v: .07 }), blast: () => { noise(.28, .32, 0, 200); tone(170, .2, { to: 45, type: 'triangle', v: .3 }); }, rattle: () => { noise(.05, .12, 0, 900); tone(210, .05, { to: 90, v: .05 }); }, shot: () => tone(620, .09, { to: 300, v: .05 }), check: () => seq([659, 784, 988], .09), disguise: () => seq([392, 523, 440, 587], .06),
    slam: () => { noise(.35, .35, 0, 60); tone(90, .3, { to: 35, type: 'triangle', v: .4 }); }, dead: () => seq([440, 392, 349, 262, 196], .13), win: () => seq([523, 523, 523, 698, 880, 784, 698, 880, 1047], .13, { v: .14 }), toy: () => tone(1200, .04, { v: .04 }),
    boom: () => { noise(.4, .3, 0, 90); tone(140, .35, { to: 36, type: 'triangle', v: .35 }); }, laser: () => tone(1500, .16, { to: 260, type: 'sawtooth', v: .07 }),
    clank: () => { noise(.08, .2, 0, 3000); tone(900, .12, { to: 500, v: .1 }); tone(1340, .18, { to: 1200, type: 'triangle', v: .12 }); },
    thunder: () => { noise(.12, .3, 0, 1500); noise(.9, .3, 0, 50); tone(70, .7, { to: 28, type: 'triangle', v: .35 }); }, wind: () => { noise(1.1, .07, 0, 1400); tone(300, 1, { to: 520, type: 'sine', v: .04 }); }, tornado: () => { noise(1.6, .25, 0, 120); tone(60, 1.5, { to: 130, type: 'sawtooth', v: .1 }); }
  };
  // tunes: meadow walk, boss fight, storm, castle, volcano, space. 0 is a rest; numbers are semitones from A3.
  const T = [
    { bpm: 132, lead: [3,0,7,0,10,0,7,8, 10,0,12,0,10,7,0,0, 8,0,12,0,15,0,12,10, 7,0,10,0,7,3,0,0, 3,0,7,0,10,0,12,13, 15,0,12,0,10,0,7,0, 8,10,12,0,10,8,7,0, 5,0,2,0,3,0,0,0], bass: [-9,-2,-4,-2,-9,-2,-4,-9] },
    { bpm: 160, lead: [0,1,0,12,0,1,0,10, 0,1,0,12,13,12,10,8, 5,6,5,17,5,6,5,15, 8,0,7,0,5,0,3,0].map(n => n || -99), bass: [-12,-12,-7,-9] },
    { bpm: 144, lead: [0,0,3,0,7,0,8,7, 0,0,3,0,2,0,-2,0, 5,0,8,0,12,0,10,8, 7,0,11,0,7,0,0,0, 12,0,10,0,8,0,7,0, 8,7,5,0,3,0,2,0, 3,5,7,0,11,0,14,0, 12,0,0,7,12,0,0,0], bass: [-12,-12,-7,-5,-4,-7,-5,-12] },
    { bpm: 120, lead: [5,0,5,5,9,0,12,0, 10,0,9,0,7,0,5,0, 7,0,7,7,10,0,14,0, 12,0,0,10,9,0,0,0, 12,0,12,10,9,0,10,12, 14,0,12,0,10,0,9,0, 7,0,9,10,9,0,7,0, 5,0,0,5,5,0,0,0], bass: [-7,-2,-5,0,-7,-2,-5,-7] },
    { bpm: 152, lead: [-5,0,-5,-4,-5,0,2,0, 3,0,2,0,-4,0,-5,0, -5,0,-5,-4,-5,0,7,0, 6,0,3,0,2,0,0,0, 7,0,7,8,7,0,3,0, 6,0,3,2,3,0,-4,0, -5,-4,2,3,6,7,8,11, 12,0,11,0,7,0,0,0], bass: [-17,-17,-16,-17,-12,-13,-16,-17] },
    { bpm: 112, lead: [4,0,0,11,0,0,16,0, 14,0,0,11,0,0,9,0, 2,0,0,9,0,0,14,0, 11,0,0,7,0,0,0,0, 4,0,0,11,0,0,18,0, 16,0,14,0,11,0,9,0, 7,0,9,0,11,0,14,0, 16,0,0,0,0,0,0,0], bass: [-8,-8,-10,-5,-8,-8,-5,-8] }
  ];
  const hz = n => 220 * 2 ** (n / 12);
  function tick() {
    if (!ac || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) { const m = T[boss ? 1 : [0, 2, 3, 4, 5][level] ?? 0], d = 30 / m.bpm, i = step % m.lead.length, n = m.lead[i];
      if (n && n > -50) tone(hz(n), d * .9, { v: .045, at: next }); const b = m.bass[(i >> 3) % m.bass.length];
      if (i % 2 === 0) tone(hz(b - 12 + (i % 4 ? 12 : 0)), d * .9, { type: 'triangle', v: .16, at: next }); if (i % 4 === 2) noise(.04, .05, next, 5000); step++; next += d; }
  }
  return { start, level(i) { level = i; step = 0; }, play: n => fx[n]?.(), music(on, b = false) { clearInterval(timer); if (boss !== b) step = 0; boss = b; if (on) timer = setInterval(tick, 80); },
    get muted() { return muted; }, toggle() { muted = !muted; if (master) master.gain.value = muted ? 0 : .5; try { localStorage.setItem('ww-mute', muted ? '1' : '0'); } catch {} return muted; } };
})();
