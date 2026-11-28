class WinScene extends Phaser.Scene {
  constructor() { super('Win'); }

  create() {
    Sfx.play('vitoria');
    Announce.say('Você consertou o helicóptero e escapou da clareira! Parabéns! Pressione Enter para voltar ao menu.');
    this.add.rectangle(W / 2, H / 2, W, H, 0x2f5a2a);
    const painel = this.add.image(W / 2, H / 2 - 10, 'painel_vitoria').setScale(0);
    this.tweens.add({ targets: painel, scale: 1, duration: 500, ease: 'Back.out' });

    this.add.text(W / 2, H - 28, 'Clique no painel ou pressione Enter para voltar ao menu', {
      fontFamily: FONT, fontSize: '18px', color: '#fff7e0',
    }).setOrigin(0.5);

    painel.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.scene.start('Menu'));
    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Menu'));
  }
}
