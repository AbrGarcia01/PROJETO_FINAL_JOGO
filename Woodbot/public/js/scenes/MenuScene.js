class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  preload() {
    this.load.setPath('assets/');
    ASSETS.forEach(k => this.load.image(k, k + '.png'));
  }

  create() {
    Sfx.init(this.game);
    Sfx.startMusic();
    this.events.off('resume', this.onResume, this);
    this.events.on('resume', this.onResume, this);
    this.add.rectangle(W / 2, H / 2, W, H, 0x7cb85a);
    this.add.image(70, 535, 'arvore').setOrigin(0.5, 1).setScale(1.5);
    this.add.image(890, 535, 'pinheiro').setOrigin(0.5, 1).setScale(1.5);
    this.add.image(W / 2, 88, 'logo').setScale(0.75);
    this.add.text(W - 14, 12, 'v' + VERSION, {
      fontFamily: FONT, fontSize: '15px', fontStyle: 'bold', color: '#fff7e0', stroke: '#4a2a0c', strokeThickness: 4,
    }).setOrigin(1, 0);

    this.list = new ButtonList(this);
    this.keyEsc = this.input.keyboard.addKey('ESC');
    this.view = '';
    this.showMain();
  }

  // Troca a tela atual (limpa a anterior e devolve o contêiner da nova)
  openView(name) {
    this.tweens.killAll();
    if (this.ui) this.ui.destroy();
    this.view = name;
    this.ui = this.add.container(0, 0);
    this.list.reset(this.ui);
    return this.ui;
  }

  label(ui, y, msg, size = 20, color = '#fff7e0') {
    ui.add(this.add.text(W / 2, y, msg, {
      fontFamily: FONT, fontSize: size + 'px', fontStyle: 'bold', color,
      stroke: color === '#fff7e0' ? '#4a2a0c' : undefined, strokeThickness: color === '#fff7e0' ? 5 : 0,
    }).setOrigin(0.5));
  }

  showMain() {
    const ui = this.openView('main');
    this.label(ui, 192, 'Conserte o helicóptero e escape da clareira', 24);
    const robo = this.add.image(200, 470, 'robo_frente_idle').setOrigin(0.5, 1).setScale(1.8);
    ui.add([robo, this.add.image(770, 470, 'helicoptero').setOrigin(0.5, 1)]);
    this.tweens.add({ targets: robo, y: 460, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    this.list.add(272, 'JOGAR', () => this.showLevels());
    this.list.add(342, 'COMO JOGAR', () => this.showHelp());
    this.list.add(412, 'CONFIGURAÇÕES', () => this.openSettings());
    this.label(ui, 515, '↑ ↓ navegar   •   Enter confirmar');
  }

  showLevels() {
    const ui = this.openView('levels');
    this.label(ui, 190, 'Selecionar fase', 32);
    Announce.say('Selecionar fase. Fase 1: Clareira, disponível. Fase 2: em desenvolvimento.');

    // Fase 1 (disponível)
    const c1 = this.add.rectangle(370, 320, 240, 180, 0xf1dfb0);
    ui.add([c1,
      this.add.text(370, 260, 'FASE 1', { fontFamily: FONT, fontSize: '28px', fontStyle: 'bold', color: '#4a2a0c' }).setOrigin(0.5),
      this.add.image(370, 322, 'helicoptero').setScale(0.5),
      this.add.text(370, 380, 'Clareira', { fontFamily: FONT, fontSize: '20px', color: '#4a2a0c' }).setOrigin(0.5)]);
    this.list.register(c1, () => this.play(1));

    // Fase 2 (em desenvolvimento): moinho e cabana esmaecidos com uma faixa por cima. Não é jogável.
    const c2 = this.add.rectangle(650, 320, 240, 180, 0x9a8f78).setStrokeStyle(4, 0x4a2a0c).setInteractive();
    c2.on('pointerdown', () => { Sfx.play('erro'); Announce.say('Fase 2 em desenvolvimento'); });
    ui.add([c2,
      this.add.image(592, 392, 'fase2_moinho').setOrigin(0.5, 1).setAlpha(0.5),
      this.add.image(702, 392, 'fase2_cabana').setOrigin(0.5, 1).setAlpha(0.5),
      this.add.text(650, 260, 'FASE 2', { fontFamily: FONT, fontSize: '28px', fontStyle: 'bold', color: '#5c5440' }).setOrigin(0.5),
      this.add.rectangle(650, 332, 240, 34, 0x4a2a0c),
      this.add.text(650, 332, 'EM DESENVOLVIMENTO', { fontFamily: FONT, fontSize: '16px', fontStyle: 'bold', color: '#ffe3a3' }).setOrigin(0.5)]);

    this.list.add(465, 'VOLTAR', () => this.showMain(), 200);
  }

  showHelp() {
    const ui = this.openView('help');
    ui.add(this.add.rectangle(W / 2, 314, 760, 280, 0xf1dfb0).setStrokeStyle(4, 0x4a2a0c));
    const linhas = [
      'Objetivo: colete recursos, fabrique 3 componentes\ne conserte o helicóptero.',
      'Setas ou WASD: mover   •   E: interagir',
      'I: inventário (equipar ferramenta)   •   Q: trocar ferramenta',
      'Bancada: ← → categoria, ↑ ↓ escolher, Enter fabricar',
      'Helicóptero consertado: E entrar, segurar F ligar o motor, F decolar',
      'P ou Esc: pausar o jogo',
    ];
    ui.add(this.add.text(W / 2, 314, linhas.join('\n\n'), {
      fontFamily: FONT, fontSize: '17px', color: '#4a2a0c', align: 'center',
    }).setOrigin(0.5));
    this.list.add(482, 'VOLTAR', () => this.showMain(), 200);
  }

  play(fase) { this.scene.start('Load', { fase }); }

  // Configurações abrem por cima do menu (que fica pausado até voltar)
  openSettings() {
    this.scene.launch('Settings', { from: 'Menu' });
    this.scene.pause();
  }

  onResume() { this.input.keyboard.resetKeys(); }

  update() {
    this.list.update();
    if (Phaser.Input.Keyboard.JustDown(this.keyEsc) && this.view !== 'main') { Sfx.play('ui_voltar'); this.showMain(); }
  }
}
