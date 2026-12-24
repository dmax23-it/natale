// Musica generata dal browser: una musichetta da ascensore che degenera in Jingle Bells (1857, pubblico dominio).
// passo(n, i, t, giro): suona l'ottavo numero i della fase n al tempo t.
function Musica(ac, uscita) {
  const comp = ac.createDynamicsCompressor(), vol = ac.createGain();
  comp.threshold.value = -16; comp.ratio.value = 8; vol.gain.value = .75;
  comp.connect(vol); vol.connect(uscita);
  const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function env(t, dur, g, att = .006) {
    const a = ac.createGain();
    a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + att);
    a.gain.exponentialRampToValueAtTime(.0001, t + dur); a.connect(comp); return a;
  }
  function osc(type, f, t, dur, dest, f2) {
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    o.connect(dest); o.start(t); o.stop(t + dur + .02); return o;
  }
  function filtro(type, f, q, dest) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(dest); return b; }
  function rumore(t, dur, g, type, f, q = 1) { const s = ac.createBufferSource(); s.buffer = nb; s.connect(filtro(type, f, q, env(t, dur, g, .002))); s.start(t, Math.random() * .5, dur + .02); }

  const piano = (m, t, d, g) => { const a = env(t, d, g); osc('sine', hz(m), t, d, a); osc('triangle', hz(m) * 1.003, t, d, a); };
  const carillon = (m, t, g) => { osc('sine', hz(m), t, .9, env(t, .9, g)); osc('sine', hz(m) * 2.76, t, .25, env(t, .25, g * .45)); };
  const tuba = (m, t, d, g) => osc('sawtooth', hz(m), t, d, filtro('lowpass', 420, 2, env(t, d, g, .02)));
  const kazoo = (m, t, d, g) => {
    const a = filtro('bandpass', 1500, .8, env(t, d, g, .02)), o = osc('sawtooth', hz(m) * .94, t, d, a);
    o.frequency.setValueAtTime(hz(m) * .94, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .05);
    const l = ac.createOscillator(), k = ac.createGain(); l.frequency.value = 7; k.gain.value = hz(m) * .022; l.connect(k); k.connect(o.frequency); l.start(t); l.stop(t + d + .02);
  };
  const papera = (t, g) => osc('sawtooth', 620, t, .16, filtro('bandpass', 1150, 4, env(t, .16, g)), 330);
  const bau = (m, t, g) => { osc('sawtooth', hz(m) * 1.5, t, .15, filtro('lowpass', 1100, 5, env(t, .15, g)), hz(m) * .8); rumore(t, .06, g * .5, 'bandpass', 900, 1); };
  const sonagli = (t, g) => { rumore(t, .09, g, 'highpass', 7500); rumore(t + .035, .06, g * .6, 'highpass', 8500); };
  const cassa = (t, g) => osc('sine', 150, t, .16, env(t, .16, g, .002), 45);
  const rullante = (t, g) => rumore(t, .12, g, 'bandpass', 2200, .6);
  const piatto = (t, g) => rumore(t, .9, g, 'highpass', 5000);
  const campanaccio = (t, g) => { const a = filtro('bandpass', 900, 3, env(t, .12, g)); osc('square', 562, t, .12, a); osc('square', 845, t, .12, a); };

  // ritornello: [nota, durata in ottavi]
  const JB = [[64,2],[64,2],[64,4],[64,2],[64,2],[64,4],[64,2],[67,2],[60,3],[62,1],[64,8],[65,2],[65,2],[65,3],[65,1],[65,2],[64,2],[64,2],[64,1],[64,1],[64,2],[62,2],[62,2],[64,2],[62,4],[67,4],
              [64,2],[64,2],[64,4],[64,2],[64,2],[64,4],[64,2],[67,2],[60,3],[62,1],[64,8],[65,2],[65,2],[65,3],[65,1],[65,2],[64,2],[64,2],[64,1],[64,1],[67,2],[67,2],[65,2],[62,2],[60,8]];
  const MEL = {}; let q = 0; for (const [m, d] of JB) { MEL[q] = [m, d]; q += d; }
  const ACC = [0,0,0,0, 5,0,2,7, 0,0,0,0, 5,0,7,0], TERZE = {0:[64,67], 5:[65,69], 2:[66,69], 7:[65,71]};
  const ASC = [67,0,64,0,69,67,0,64, 65,0,62,0,67,0,0,0, 64,0,60,0,65,64,0,60, 62,0,59,0,60,0,0,0], ABAS = [48,45,50,43];
  const BPM = [116,140,186,210];

  return {
    vol, lungo: 128,
    durata: (n, giro) => 30 / (BPM[n] + (n === 3 ? Math.min(giro, 4) * 8 : 0)),
    passo(n, i, t, giro) {
      const d = this.durata(n, giro), b = i % 8, bar = Math.floor(i / 8) % 16;
      if (n < 2) {                                     // ascensore
        const m = ASC[i % 32]; if (m) piano(m + 12, t, .5, n ? .13 : .22);
        if (b === 0 || b === 3 || b === 4 || b === 7) piano(ABAS[bar % 4] + (b === 4 || b === 7 ? 7 : 0), t, .35, .2);
        rumore(t, .04, b % 2 ? .02 : .04, 'highpass', 6000);
        if (n === 1) { const j = MEL[i % 128]; if (j) carillon(j[0] + 24, t, .2); if (b % 4 === 0) sonagli(t, .1); }
        return;
      }
      const su = n === 3 ? 3 + giro % 5 : 0, r = ACC[bar], j = MEL[i];
      if (b % 4 === 0) tuba(36 + su + r + (b === 4 ? 7 - (r > 4 ? 12 : 0) : 0), t, d * 1.7, .5);
      if (b % 4 === 2) for (const m of TERZE[r]) piano(m + su, t, .14, .12);
      if (b % 2 === 0) sonagli(t, .22);
      if (b % 4 === 0) cassa(t, .5); if (b % 4 === 2) rullante(t, .22);
      if (j) { const [m, l] = j; carillon(m + 12 + su, t, .26); piano(m + 12 + su, t, l * d, .16); }
      if (n < 3) return;
      if (j) { const [m, l] = j; kazoo(m + 12 + su, t, Math.max(.12, l * d * .92), .5); if (bar % 4 < 2) bau(m + su, t, .4); }
      sonagli(t, .16); if (b % 2) campanaccio(t, .16);
      if (i % 32 === 0) piatto(t, .25);
      if (bar % 4 === 3 && (b === 2 || b === 3 || b === 5)) papera(t, .6);
      if (bar % 8 === 7 && b === 6) osc('triangle', 500, t, .5, env(t, .5, .2), 1900);   // fischio a coulisse
    }
  };
}
