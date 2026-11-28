// Lista de botões navegável por teclado (↑/↓ + Enter) e por mouse.
// Usada no menu principal e no menu de pausa.
class ButtonList {
  constructor(scene) {
    this.scene = scene;
    this.k = scene.input.keyboard.addKeys({
      up: 'UP', down: 'DOWN', w: 'W', s: 'S', enter: 'ENTER', space: 'SPACE',
    });
    this.reset(null);
  }

  reset(box) {
    this.box = box;
    this.items = [];
    this.idx = 0;
  }

  // Registra qualquer retângulo como item selecionável
  register(rect, cb) {
    const i = this.items.length;
    rect.setInteractive({ useHandCursor: true });
    rect.on('pointerover', () => this.select(i));
    rect.on('pointerdown', () => this.go(cb));
    this.items.push({ rect, cb });
    if (i === 0) this.select(0);
  }

  add(y, label, cb, w = 300) {   // largura única: todos os botões do menu e da pausa ficam iguais
    const rect = this.scene.add.rectangle(W / 2, y, w, 54, 0x8a5a2b);
    const txt = this.scene.add.text(W / 2, y, label, {
      fontFamily: FONT, fontSize: '26px', fontStyle: 'bold', color: '#fff7e0',
    }).setOrigin(0.5);
    if (this.box) this.box.add([rect, txt]);
    this.register(rect, cb);
  }

  // Executa a ação do botão com som de confirmação
  go(cb) { Sfx.play('ui_confirmar'); cb(); }

  select(i) {
    if (i !== this.idx) Sfx.play('ui_mover');
    this.idx = i;
    this.items.forEach((it, j) => it.rect.setStrokeStyle(j === i ? 5 : 4, j === i ? 0xffd35a : 0x4a2a0c));
  }

  update() {
    const JD = Phaser.Input.Keyboard.JustDown, k = this.k, n = this.items.length;
    if (!n) return;
    if (JD(k.up) || JD(k.w)) this.select((this.idx + n - 1) % n);
    if (JD(k.down) || JD(k.s)) this.select((this.idx + 1) % n);
    if (JD(k.enter) || JD(k.space)) this.go(this.items[this.idx].cb);
  }
}
