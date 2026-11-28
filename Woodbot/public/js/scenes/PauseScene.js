// Menu de pausa: roda por cima da GameScene, que fica congelada
class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  init(data) {
    this.fase = data.fase || 1;
    this.seed = data.seed;
    this.layout = data.layout;
  }

  create() {
    this.events.off('resume', this.onResume, this);
    this.events.on('resume', this.onResume, this);
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55);
    this.add.rectangle(W / 2, H / 2, 380, 360, 0x5a3416).setStrokeStyle(4, 0xc98a45);
    this.add.text(W / 2, 125, 'Pausado', {
      fontFamily: FONT, fontSize: '42px', fontStyle: 'bold', color: '#ffe3a3',
    }).setOrigin(0.5);
    const mapa = this.layout === LAYOUT ? 'mapa reserva' : `mapa ${this.seed}`;   // o número identifica o mapa (útil para reproduzir um problema)
    this.add.text(W / 2, 163, `Fase ${this.fase}  •  ${mapa}`, { fontFamily: FONT, fontSize: '18px', color: '#e8d5b0' }).setOrigin(0.5);

    this.list = new ButtonList(this);
    this.list.add(225, 'CONTINUAR', () => this.resume());
    this.list.add(285, 'REINICIAR', () => this.restart());
    this.list.add(345, 'CONFIGURAÇÕES', () => this.openSettings());
    this.list.add(405, 'MENU', () => this.toMenu());
    this.keys = this.input.keyboard.addKeys({ p: 'P', esc: 'ESC' });
  }

  openSettings() {
    this.scene.launch('Settings', { from: 'Pause' });
    this.scene.pause();
  }

  onResume() { this.input.keyboard.resetKeys(); }

  resume() {
    Sfx.play('ui_voltar');
    this.scene.resume('Game');
    this.scene.stop();
  }

  // Reiniciar sorteia um mapa NOVO (semente nova). O sorteio leva ~35 ms e já vem conferido (ou cai no mapa reserva).
  restart() {
    const mapa = MapGen.generate(MapGen.novaSemente());
    this.scene.stop('Game');
    this.scene.start('Game', { fase: this.fase, seed: mapa.seed, layout: mapa.layout });
  }

  toMenu() {
    this.scene.stop('Game');
    this.scene.start('Menu');
  }

  update() {
    this.list.update();
    const JD = Phaser.Input.Keyboard.JustDown;
    if (JD(this.keys.p) || JD(this.keys.esc)) this.resume();
  }
}
