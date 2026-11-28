// Interface fixa: HUD, textos flutuantes e mensagens (toast)
// (métodos adicionados à GameScene)
Object.assign(GameScene.prototype, {
  text(x, y, msg, size, color = '#fff7e0', bold = true) {
    return this.add.text(x, y, msg, {
      fontFamily: FONT, fontSize: size + 'px', fontStyle: bold ? 'bold' : 'normal', color,
    });
  },

  createHUD() {
    const g = this.add.graphics().setDepth(10000);
    g.fillStyle(0x5a3416, 1).fillRoundedRect(10, 10, 442, 52, 10);
    g.lineStyle(3, 0xc98a45, 1).strokeRoundedRect(10, 10, 442, 52, 10);
    this.hudCount = {};
    BASE_RESOURCES.forEach((k, i) => {
      const x = 20 + i * 88;
      g.fillStyle(0x3a2208, 1).fillRoundedRect(x, 17, 80, 38, 8);
      this.add.image(x + 22, 36, RESOURCES[k].icon).setDepth(10001);
      this.hudCount[k] = this.text(x + 44, 36, '0', 22).setOrigin(0, 0.5).setDepth(10001);
    });
    // Ferramenta equipada
    const tx = 20 + BASE_RESOURCES.length * 88;
    g.fillStyle(0x3a2208, 1).fillRoundedRect(tx, 17, 72, 38, 8);
    this.hudTool = {
      icon: this.add.image(tx + 36, 36, 'ferr_machado').setDepth(10001).setVisible(false),
      txt: this.text(tx + 36, 36, 'Mãos', 18).setOrigin(0.5).setDepth(10001),
    };

    g.fillStyle(0x5a3416, 1).fillRoundedRect(560, 10, 390, 52, 10);
    g.lineStyle(3, 0xc98a45, 1).strokeRoundedRect(560, 10, 390, 52, 10);
    this.text(578, 36, 'Conserte o helicóptero!', 20).setOrigin(0, 0.5).setDepth(10001);
    this.hudMission = this.text(932, 36, '', 22, '#ffd35a').setOrigin(1, 0.5).setDepth(10001);

    const dica = this.dica = this.add.text(W / 2, H - 16,
      'Setas/WASD: mover  •  E: interagir  •  I: inventário  •  Q: trocar ferramenta  •  P: pausa', {
        fontFamily: FONT, fontSize: fontPx(15), color: '#fff7e0', stroke: '#3a2208', strokeThickness: 4,
      }).setOrigin(0.5).setDepth(10001);
    this.tweens.add({ targets: dica, alpha: 0, delay: 8000, duration: 800 });

    // Botão de pausa (também: P ou Esc)
    const pb = this.add.rectangle(505, 36, 44, 44, 0x5a3416).setStrokeStyle(3, 0xc98a45)
      .setDepth(10001).setInteractive({ useHandCursor: true });
    pb.on('pointerdown', () => this.pause());
    this.add.rectangle(498, 36, 6, 20, 0xfff1d0).setDepth(10002);
    this.add.rectangle(512, 36, 6, 20, 0xfff1d0).setDepth(10002);
  },

  updateHUD() {
    BASE_RESOURCES.forEach(k => this.hudCount[k].setText(this.inv[k]));
    this.hudMission.setText(`${Object.keys(this.installed).length} / ${COMPONENTES.length}`);
    const t = TOOLS.find(x => x.id === this.tool);
    this.hudTool.icon.setVisible(!!t.icon);
    if (t.icon) this.hudTool.icon.setTexture(t.icon);
    this.hudTool.txt.setVisible(!t.icon);
  },

  floatText(x, y, msg) {
    const t = this.add.text(x, y, msg, {
      fontFamily: FONT, fontSize: fontPx(16), fontStyle: 'bold', color: '#ffffff',
      stroke: '#3a2208', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(9500);
    this.tweens.add({ targets: t, y: y - 30, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  },

  toast(msg) {
    Announce.say(msg);
    if (this.toastTxt) this.toastTxt.destroy();
    const t = this.add.text(W / 2, H - 50, msg, {
      fontFamily: FONT, fontSize: fontPx(20), fontStyle: 'bold', color: '#fff7e0',
      backgroundColor: 'rgba(40,20,5,0.85)', padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setDepth(30000);
    this.toastTxt = t;
    this.tweens.add({ targets: t, alpha: 0, delay: 1800, duration: 400, onComplete: () => t.destroy() });
  },
});
