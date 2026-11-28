// Configurações: roda por cima do Menu ou do Pause (a cena que abriu fica pausada).
// Teclado: ↑ ↓ escolher  •  ← → ajustar  •  Enter/Espaço alternar  •  Esc/P voltar.  Mouse: clicar nos controles.
const SETTINGS_ROWS = [
  { id: 'musica',           nome: 'Música',            icon: 'icon_musica', tipo: 'slider' },
  { id: 'efeitos',          nome: 'Efeitos sonoros',   icon: 'icon_som',    tipo: 'slider' },
  { id: 'mudo',             nome: 'Silenciar tudo',    icon: 'icon_mudo',   tipo: 'toggle' },
  { id: 'reduzirMovimento', nome: 'Reduzir movimento', desc: 'Sem tremor de tela e sem piscar',     tipo: 'toggle' },
  { id: 'textoGrande',      nome: 'Texto grande',      desc: 'Avisos e mensagens 25% maiores',      tipo: 'toggle' },
  { id: 'motorUmToque',     nome: 'Motor com um toque', desc: 'Aperte F uma vez, sem precisar segurar', tipo: 'toggle' },
];

class SettingsScene extends Phaser.Scene {
  constructor() { super('Settings'); }

  init(data) { this.from = (data && data.from) || 'Menu'; }

  create() {
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.7);
    this.add.rectangle(W / 2, H / 2, 680, 470, 0x5a3416).setStrokeStyle(4, 0xc98a45);
    this.add.image(W / 2 - 165, 68, 'icon_config').setScale(0.6);
    this.add.text(W / 2 + 20, 68, 'Configurações', {
      fontFamily: FONT, fontSize: '38px', fontStyle: 'bold', color: '#ffe3a3',
    }).setOrigin(0.5);

    this.items = [];
    SETTINGS_ROWS.forEach((def, i) => this.buildRow(def, i));

    // Botão voltar (último item da lista)
    const rect = this.add.rectangle(W / 2, 455, 200, 54, 0x8a5a2b).setInteractive({ useHandCursor: true });
    this.add.text(W / 2, 455, 'VOLTAR', { fontFamily: FONT, fontSize: '26px', fontStyle: 'bold', color: '#fff7e0' }).setOrigin(0.5);
    rect.on('pointerover', () => this.select(this.items.length));
    rect.on('pointerdown', () => this.close());
    this.backRect = rect;

    this.add.text(W / 2, 522, '↑ ↓ escolher   •   ← → ajustar   •   Enter alternar   •   Esc voltar', {
      fontFamily: FONT, fontSize: '15px', color: '#fff7e0',
    }).setOrigin(0.5);

    this.keys = this.input.keyboard.addKeys({
      up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT',
      w: 'W', a: 'A', s: 'S', d: 'D', enter: 'ENTER', space: 'SPACE', esc: 'ESC', p: 'P',
    });
    this.idx = 0;
    this.refresh();
    Announce.say('Configurações. ' + this.describe(this.items[0]));
  }

  buildRow(def, i) {
    const y = 128 + i * 54, tem = !!def.desc;
    const rect = this.add.rectangle(W / 2, y, 620, 48, 0x3a2208).setStrokeStyle(3, 0x8a5a2b).setInteractive({ useHandCursor: true });
    const it = { def, rect, y, i };
    rect.on('pointerover', () => this.select(i));
    if (def.icon) this.add.image(W / 2 - 280, y, def.icon).setScale(0.55);
    this.add.text(W / 2 - 252, tem ? y - 10 : y, def.nome, {
      fontFamily: FONT, fontSize: '19px', fontStyle: 'bold', color: '#fff7e0',
    }).setOrigin(0, 0.5);
    if (tem) this.add.text(W / 2 - 252, y + 12, def.desc, { fontFamily: FONT, fontSize: '13px', color: '#e8d5b0' }).setOrigin(0, 0.5);

    if (def.tipo === 'slider') this.buildSlider(it); else this.buildToggle(it);
    this.items.push(it);
  }

  buildSlider(it) {
    const x0 = W / 2 + 62, w = 140, y = it.y;
    const seta = (x, s) => this.add.text(x, y, s, { fontFamily: FONT, fontSize: '20px', color: '#ffd35a', padding: { x: 8, y: 6 } })
      .setOrigin(0.5).setInteractive({ useHandCursor: true });
    const menos = seta(W / 2 + 40, '◀'), mais = seta(W / 2 + 224, '▶');
    const trilho = this.add.rectangle(x0, y, w, 14, 0x1f1206).setOrigin(0, 0.5).setStrokeStyle(2, 0xc98a45)
      .setInteractive({ useHandCursor: true });
    it.barra = this.add.rectangle(x0, y, w, 10, 0xffd35a).setOrigin(0, 0.5);
    it.pct = this.add.text(W / 2 + 302, y, '', { fontFamily: FONT, fontSize: '17px', fontStyle: 'bold', color: '#fff7e0' }).setOrigin(1, 0.5);

    menos.on('pointerdown', () => { this.select(it.i); this.step(it, -1); });
    mais.on('pointerdown', () => { this.select(it.i); this.step(it, 1); });
    trilho.on('pointerdown', p => {
      this.select(it.i);
      this.setValor(it, Math.round(Phaser.Math.Clamp((p.x - x0) / w, 0, 1) * 10) / 10);
    });
  }

  buildToggle(it) {
    const x = W / 2 + 235;
    it.pill = this.add.rectangle(x, it.y, 140, 32, 0x6b5a46).setStrokeStyle(2, 0x2a1808).setInteractive({ useHandCursor: true });
    it.pillTxt = this.add.text(x, it.y, '', { fontFamily: FONT, fontSize: '16px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
    const alternar = () => { this.select(it.i); this.flip(it); };
    it.pill.on('pointerdown', alternar);
    it.rect.on('pointerdown', alternar);
  }

  // ---------- estado ----------
  select(i) {
    if (i === this.idx) return;
    this.idx = i;
    Sfx.play('ui_mover');
    this.refresh();
    Announce.say(i < this.items.length ? this.describe(this.items[i]) : 'Voltar');
  }

  describe(it) {
    const v = Settings.get(it.def.id);
    return `${it.def.nome}: ` + (it.def.tipo === 'slider' ? Math.round(v * 100) + '%' : v ? 'ligado' : 'desligado');
  }

  refresh() {
    this.items.forEach((it, i) => {
      const on = i === this.idx, v = Settings.get(it.def.id);
      it.rect.setFillStyle(on ? 0x4a2c12 : 0x3a2208).setStrokeStyle(on ? 4 : 3, on ? 0xffd35a : 0x8a5a2b);
      if (it.def.tipo === 'slider') {
        it.barra.setScale(Math.max(v, 0.001), 1);
        it.pct.setText(Math.round(v * 100) + '%');
      } else {
        it.pill.setFillStyle(v ? 0x4f8a3a : 0x6b5a46);
        it.pillTxt.setText(v ? 'Ligado' : 'Desligado');
      }
    });
    const back = this.idx === this.items.length;
    this.backRect.setStrokeStyle(back ? 5 : 4, back ? 0xffd35a : 0x4a2a0c);
  }

  setValor(it, v) {
    Settings.set(it.def.id, v);
    this.refresh();
    if (it.def.id === 'efeitos') Sfx.play('equipar');      // prévia do volume
    Announce.say(this.describe(it));
  }

  step(it, dir) {
    this.setValor(it, Phaser.Math.Clamp(Math.round((Settings.get(it.def.id) + dir * 0.1) * 10) / 10, 0, 1));
  }

  flip(it) {
    Settings.set(it.def.id, !Settings.get(it.def.id));
    this.refresh();
    Sfx.play('ui_confirmar');
    Announce.say(this.describe(it));
  }

  close() {
    Sfx.play('ui_voltar');
    this.scene.resume(this.from);
    this.scene.stop();
  }

  update() {
    const JD = Phaser.Input.Keyboard.JustDown, k = this.keys, n = this.items.length + 1;
    const it = this.items[this.idx];
    if (JD(k.esc) || JD(k.p)) { this.close(); return; }
    if (JD(k.up) || JD(k.w)) this.select((this.idx + n - 1) % n);
    if (JD(k.down) || JD(k.s)) this.select((this.idx + 1) % n);
    if (!it) { if (JD(k.enter) || JD(k.space)) this.close(); return; }     // item "voltar"

    const esq = JD(k.left) || JD(k.a), dir = JD(k.right) || JD(k.d);
    if (it.def.tipo === 'slider') {
      if (esq) this.step(it, -1);
      if (dir) this.step(it, 1);
    } else if (esq || dir || JD(k.enter) || JD(k.space)) this.flip(it);
  }
}
