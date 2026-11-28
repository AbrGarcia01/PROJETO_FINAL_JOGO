// Tela de loading: sorteia e confere o mapa, mostra o resumo da história e pede confirmação para iniciar
class LoadScene extends Phaser.Scene {
  constructor() { super('Load'); }

  init(data) {
    this.fase = (data && data.fase) || 1;
    this.seed = (data && data.seed != null) ? data.seed : MapGen.novaSemente();   // JOGAR sempre sorteia um mapa novo
    this.mapa = null;
  }

  preload() {
    this.load.setPath('assets/');
    this.load.image('historia', 'historia.jpg');
  }

  create() {
    this.cameras.main.fadeIn(400);
    this.add.image(W / 2, H / 2, 'historia').setDisplaySize(W, H);
    this.ready = false;

    this.add.rectangle(W / 2, 498, 400, 52, 0x000000, 0.55);
    this.status = this.add.text(W / 2, 484, 'Gerando o mapa...', {
      fontFamily: FONT, fontSize: '18px', fontStyle: 'bold', color: '#fff7e0',
    }).setOrigin(0.5);
    this.trilho = this.add.rectangle(W / 2, 508, 364, 14, 0x3a2208).setStrokeStyle(2, 0xc98a45);
    this.barra = this.add.rectangle(W / 2 - 180, 508, 360, 8, 0xffd35a).setOrigin(0, 0.5).setScale(0.001, 1);

    // O mapa é sorteado e conferido primeiro (leva milissegundos); a barra só anda depois que ele está pronto.
    this.time.delayedCall(80, () => this.prepararMapa());

    this.input.keyboard.on('keydown-ENTER', () => this.start());
    this.input.keyboard.on('keydown-SPACE', () => this.start());
    this.input.on('pointerdown', () => this.start());
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('Menu'));
  }

  prepararMapa() {
    this.mapa = MapGen.generate(this.seed);
    if (this.mapa.fallback) console.warn(`Woodbot: o sorteio do mapa ${this.seed} não passou na conferência; usando o mapa reserva.`);
    else console.info(`Woodbot: mapa ${this.seed} pronto (${this.mapa.tentativas} tentativa(s)).`);
    this.status.setText('Carregando...');
    this.tweens.add({
      targets: this.barra, scaleX: 1, duration: 1500, ease: 'Sine.inOut',
      onComplete: () => {
        this.ready = true;
        this.trilho.setVisible(false);
        this.barra.setVisible(false);
        this.status.setText('Pressione Enter para começar').setFontSize(22).setY(498);
        if (!Settings.get('reduzirMovimento')) this.tweens.add({ targets: this.status, alpha: 0.4, duration: 500, yoyo: true, repeat: -1 });
      },
    });
  }

  start() {
    if (!this.ready) return;
    this.ready = false;
    Sfx.play('ui_confirmar');
    this.scene.start('Game', { fase: this.fase, seed: this.mapa.seed, layout: this.mapa.layout });   // o jogo usa exatamente o mapa conferido
  }
}
