// ===== Áudio do jogo (Bloco B) =====
// Todos os sons são sintetizados por código (Web Audio), então o jogo não depende de arquivos de áudio.
// Para trocar um som por um arquivo real (.mp3/.ogg) no futuro, basta alterar a função dele em Sfx.SOUNDS.
//
// Uso:  Sfx.play('cortar')   •   Sfx.startMusic()   •   Sfx.engineStart() / engineSet(0..1) / engineStop()
const Sfx = {
  ctx: null,
  sfxBus: null,
  musicBus: null,
  engine: null,
  musicTimer: null,
  last: {},

  // Reaproveita o AudioContext do Phaser (ele cuida de "destravar" o áudio no primeiro clique/tecla)
  init(game) {
    if (this.ctx) return;
    const ctx = game.sound && game.sound.context;
    if (!ctx) return;                       // navegador sem Web Audio: o jogo roda mudo
    this.ctx = ctx;
    this.sfxBus = ctx.createGain();
    this.musicBus = ctx.createGain();
    this.sfxBus.connect(ctx.destination);
    this.musicBus.connect(ctx.destination);
    this.applyVolumes();
  },

  applyVolumes() {
    if (!this.ctx) return;
    const mudo = Settings.get('mudo'), t = this.ctx.currentTime;
    this.sfxBus.gain.setTargetAtTime(mudo ? 0 : Settings.get('efeitos'), t, 0.02);
    this.musicBus.gain.setTargetAtTime(mudo ? 0 : Settings.get('musica') * 0.6, t, 0.05);
  },

  _ready() {
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') this.ctx.resume();   // navegador só libera após um gesto do jogador
    return this.ctx.state === 'running';
  },

  // ---------- blocos de construção ----------
  // Nota: { f: freq inicial, to: freq final, dur, type, vol, attack, delay, bus }
  tone(o) {
    const c = this.ctx, t0 = c.currentTime + (o.delay || 0);
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + o.dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.3, t0 + (o.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    osc.connect(g);
    g.connect(o.bus || this.sfxBus);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.02);
  },

  // Ruído filtrado: { dur, type: bandpass|lowpass|highpass, f, to, q, vol, attack, delay }
  noise(o) {
    const c = this.ctx, t0 = c.currentTime + (o.delay || 0);
    if (!this._nb) {                                        // 1 s de ruído branco, criado uma vez
      this._nb = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = this._nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource(), filt = c.createBiquadFilter(), g = c.createGain();
    src.buffer = this._nb;
    src.loop = true;
    filt.type = o.type || 'bandpass';
    filt.Q.value = o.q || 1;
    filt.frequency.setValueAtTime(o.f, t0);
    if (o.to) filt.frequency.exponentialRampToValueAtTime(o.to, t0 + o.dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.3, t0 + (o.attack || 0.003));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.sfxBus);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + o.dur + 0.02);
  },

  // Sequência de notas: [freq, ...] com intervalo entre elas
  arpejo(notas, passo, o = {}) {
    notas.forEach((f, i) => this.tone({ type: 'triangle', dur: 0.14, vol: 0.2, ...o, f, delay: (o.delay || 0) + i * passo }));
  },

  // ---------- efeitos ----------
  SOUNDS: {
    // interface
    ui_mover:     s => s.tone({ f: 520, dur: 0.05, type: 'triangle', vol: 0.12 }),
    ui_confirmar: s => s.arpejo([523, 784], 0.06, { dur: 0.1 }),
    ui_voltar:    s => s.tone({ f: 440, to: 300, dur: 0.1, type: 'triangle', vol: 0.18 }),
    abrir:        s => { s.tone({ f: 330, to: 495, dur: 0.12, type: 'triangle', vol: 0.18 }); s.noise({ dur: 0.08, type: 'highpass', f: 2500, vol: 0.05 }); },
    fechar:       s => s.tone({ f: 495, to: 330, dur: 0.12, type: 'triangle', vol: 0.18 }),
    pausar:       s => s.tone({ f: 400, to: 250, dur: 0.14, type: 'triangle', vol: 0.2 }),
    erro:         s => { s.tone({ f: 220, to: 150, dur: 0.16, type: 'sawtooth', vol: 0.12 }); s.tone({ f: 200, to: 130, dur: 0.16, type: 'sawtooth', vol: 0.12, delay: 0.1 }); },
    equipar:      s => s.arpejo([600, 900], 0.05, { dur: 0.06, type: 'square', vol: 0.09 }),

    // movimento e mundo
    passo:        s => s.noise({ dur: 0.07, type: 'lowpass', f: 500 + Math.random() * 400, to: 250, vol: 0.1 }),
    bicho:        s => { s.tone({ f: 1400, to: 2000, dur: 0.06, vol: 0.08 }); s.tone({ f: 1600, to: 2300, dur: 0.06, vol: 0.08, delay: 0.07 }); },

    // coleta (um som por tipo de objeto, definido em NODES.sfx)
    cortar:       s => { s.noise({ dur: 0.09, f: 1200, to: 500, vol: 0.45 }); s.tone({ f: 160, to: 70, dur: 0.12, vol: 0.4 }); },
    quebrar:      s => { s.noise({ dur: 0.06, type: 'highpass', f: 1800, vol: 0.4 }); s.tone({ f: 260, to: 120, dur: 0.08, type: 'square', vol: 0.16 }); s.noise({ dur: 0.08, f: 3000, vol: 0.2, delay: 0.05 }); },
    galho:        s => { s.noise({ dur: 0.04, f: 2500, q: 4, vol: 0.35 }); s.tone({ f: 900, to: 600, dur: 0.05, type: 'triangle', vol: 0.1 }); },
    pedrinha:     s => { s.tone({ f: 700, to: 500, dur: 0.04, type: 'square', vol: 0.1 }); s.noise({ dur: 0.03, type: 'highpass', f: 3000, vol: 0.2 }); },
    fibra:        s => s.noise({ dur: 0.15, f: 3500, q: 0.8, vol: 0.18, attack: 0.03 }),
    resina:       s => { s.tone({ f: 300, to: 520, dur: 0.12, vol: 0.22 }); s.tone({ f: 400, to: 700, dur: 0.1, vol: 0.15, delay: 0.08 }); },
    esgotar:      s => { s.tone({ f: 110, to: 45, dur: 0.25, vol: 0.5 }); s.noise({ dur: 0.2, type: 'lowpass', f: 400, vol: 0.3 }); },

    // bancada e helicóptero
    fabricar:     s => { s.noise({ dur: 0.05, f: 1500, vol: 0.3 }); s.arpejo([523, 659, 784, 1047], 0.07, { delay: 0.05 }); },
    instalar:     s => { s.noise({ dur: 0.05, f: 1500, vol: 0.3 }); s.tone({ f: 392, to: 523, dur: 0.15, type: 'triangle', vol: 0.22, delay: 0.04 }); },
    consertado:   s => s.arpejo([523, 659, 784, 1047, 784, 1047, 1319], 0.1, { dur: 0.22, vol: 0.22 }),
    porta:        s => { s.tone({ f: 150, to: 80, dur: 0.12, vol: 0.4 }); s.noise({ dur: 0.1, type: 'lowpass', f: 600, vol: 0.25 }); },
    pronto:       s => s.arpejo([880, 1320], 0.12, { dur: 0.18, type: 'sine', vol: 0.25 }),
    vitoria:      s => s.arpejo([523, 659, 784, 1047, 880, 1047, 1319, 1568], 0.14, { dur: 0.3, vol: 0.22 }),
  },

  play(name) {
    const fn = this.SOUNDS[name];
    if (!fn || !this._ready()) return;
    const agora = this.ctx.currentTime;
    if (agora - (this.last[name] || -1) < 0.03) return;      // evita disparar o mesmo som várias vezes no mesmo instante
    this.last[name] = agora;
    try { fn(this); } catch (e) { /* um som nunca pode quebrar o jogo */ }
  },

  // ---------- motor do helicóptero (som contínuo) ----------
  engineStart() {
    if (this.engine || !this._ready()) return;
    const c = this.ctx;
    const osc = c.createOscillator(), filt = c.createBiquadFilter(), g = c.createGain();
    const lfo = c.createOscillator(), lfoG = c.createGain();   // lfo = batida das pás
    osc.type = 'sawtooth';
    osc.frequency.value = 38;
    filt.type = 'lowpass';
    filt.frequency.value = 180;
    g.gain.value = 0;
    lfoG.gain.value = 0;
    lfo.connect(lfoG);
    lfoG.connect(g.gain);
    osc.connect(filt);
    filt.connect(g);
    g.connect(this.sfxBus);
    osc.start();
    lfo.start();
    this.engine = { osc, filt, g, lfo, lfoG, hold: false, charge: 0, set: -1 };
  },

  engineSet(charge, force) {   // charge: 0 a 1 (só reajusta quando muda de verdade, para não lotar a agenda do áudio)
    const e = this.engine;
    if (!e) return;
    e.charge = charge;
    if (!force && Math.abs(charge - e.set) < 0.01) return;
    e.set = charge;
    const t = this.ctx.currentTime, vol = e.hold ? 0 : 0.04 + 0.22 * charge;
    e.osc.frequency.setTargetAtTime(38 + 70 * charge, t, 0.08);
    e.filt.frequency.setTargetAtTime(180 + 900 * charge, t, 0.08);
    e.g.gain.setTargetAtTime(vol, t, 0.08);
    e.lfo.frequency.setTargetAtTime(5 + 14 * charge, t, 0.1);
    e.lfoG.gain.setTargetAtTime(vol * 0.5, t, 0.1);
  },

  engineHold(on) {             // silencia o motor durante a pausa
    if (!this.engine) return;
    this.engine.hold = on;
    this.engineSet(this.engine.charge, true);
  },

  engineTakeoff() {
    const e = this.engine;
    if (!e) return;
    const t = this.ctx.currentTime;
    e.hold = false;
    e.osc.frequency.setTargetAtTime(170, t, 0.9);
    e.filt.frequency.setTargetAtTime(1600, t, 0.9);
    e.g.gain.setTargetAtTime(0.3, t, 0.3);
    e.lfoG.gain.setTargetAtTime(0.1, t, 0.3);
    this.noise({ dur: 3, f: 300, to: 2000, q: 0.6, vol: 0.25, attack: 0.6 });
  },

  engineStop() {
    const e = this.engine;
    if (!e) return;
    this.engine = null;
    const t = this.ctx.currentTime;
    e.g.gain.cancelScheduledValues(t);
    e.g.gain.setTargetAtTime(0, t, 0.1);
    e.osc.stop(t + 0.6);
    e.lfo.stop(t + 0.6);
  },

  // ---------- música de fundo (ambiente simples; troque por um arquivo quando tiver) ----------
  startMusic() {
    if (this.musicTimer || !this.ctx) return;
    const escala = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];   // pentatônica de Dó
    let i = 2;
    const nota = () => {
      if (this.ctx.state === 'running' && !document.hidden) {       // só toca com o áudio liberado e a aba visível
        i = Math.max(0, Math.min(escala.length - 1, i + Math.floor(Math.random() * 5) - 2));
        this.tone({ f: escala[i], dur: 2.2, vol: 0.5, attack: 0.4, bus: this.musicBus });
        if (Math.random() < 0.3) this.tone({ f: escala[i] / 2, dur: 3, type: 'triangle', vol: 0.25, attack: 0.6, bus: this.musicBus, delay: 0.1 });
      }
      this.musicTimer = setTimeout(nota, 1400 + Math.random() * 1400);
    };
    nota();
  },
};
