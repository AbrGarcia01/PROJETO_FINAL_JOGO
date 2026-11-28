// Inventário: painel, equipar e trocar ferramenta
// (métodos adicionados à GameScene)
Object.assign(GameScene.prototype, {
  createInvPanel() {
    const c = this.add.container(W / 2, H / 2).setDepth(20000).setVisible(false);
    c.add(this.add.rectangle(0, 0, 560, 330, 0x5a3416).setStrokeStyle(4, 0xc98a45));
    c.add(this.text(0, -140, 'Inventário', 26, '#ffe3a3').setOrigin(0.5));
    c.add(this.text(-250, -105, 'Ferramentas', 16, '#e8d5b0').setOrigin(0, 0.5));

    this.toolSlots = TOOLS.map((t, i) => {
      const x = -140 + i * 140, y = -45;
      const rect = this.add.rectangle(x, y, 120, 84, 0x3a2208).setStrokeStyle(3, 0x8a5a2b)
        .setInteractive({ useHandCursor: true });
      rect.on('pointerdown', () => { this.invSel = i; this.equip(t.id); });
      const icon = t.icon ? this.add.image(x, y - 10, t.icon) : null;
      const nome = this.text(x, t.icon ? y + 26 : y, t.nome, 18).setOrigin(0.5);
      c.add([rect, nome]);
      if (icon) c.add(icon);
      return { t, rect, icon, nome };
    });

    c.add(this.text(-250, 20, 'Materiais', 16, '#e8d5b0').setOrigin(0, 0.5));
    this.matSlots = Object.keys(RESOURCES).map((k, i) => {
      const x = -176 + i * 88, y = 75;
      c.add(this.add.rectangle(x, y, 80, 70, 0x3a2208).setStrokeStyle(2, 0x8a5a2b));
      c.add(this.add.image(x, y - 10, RESOURCES[k].icon));
      const cnt = this.text(x, y + 22, '0', 18).setOrigin(0.5);
      c.add(cnt);
      return { k, cnt };
    });

    c.add(this.text(0, 148, '← →  escolher   •   Enter equipar   •   I / Esc fechar', 15, '#e8d5b0', false).setOrigin(0.5));
    this.invPanel = c;
  },

  ownsTool(id) { return id === 'maos' || !!this.crafted[id]; },

  refreshInv() {
    this.toolSlots.forEach((s, i) => {
      const owned = this.ownsTool(s.t.id), equipped = this.tool === s.t.id, on = i === this.invSel;
      s.rect.setStrokeStyle(on ? 4 : 3, on ? 0xffd35a : equipped ? 0x9be37a : 0x8a5a2b);
      s.rect.setAlpha(owned ? 1 : 0.5);
      if (s.icon) s.icon.setAlpha(owned ? 1 : 0.35);
      s.nome.setText(s.t.nome + (equipped ? ' •' : '')).setColor(equipped ? '#9be37a' : '#fff7e0');
    });
    this.matSlots.forEach(m => m.cnt.setText(this.inv[m.k]));
  },

  toggleInv(open) {
    this.invOpen = open;
    Sfx.play(open ? 'abrir' : 'fechar');
    this.invPanel.setVisible(open);
    if (open) {
      this.invSel = TOOLS.findIndex(t => t.id === this.tool);
      this.player.setVelocity(0);
      this.prompt.setVisible(false);
      this.refreshInv();
    }
  },

  equip(id) {
    const t = TOOLS.find(x => x.id === id);
    if (!this.ownsTool(id)) { Sfx.play('erro'); this.toast('Você ainda não tem: ' + t.nome); return; }
    this.tool = id;
    Sfx.play('equipar');
    this.updateHUD();
    this.refreshInv();
    this.toast('Equipado: ' + t.nome);
  },

  cycleTool() {
    const own = TOOLS.filter(t => this.ownsTool(t.id));
    const i = own.findIndex(t => t.id === this.tool);
    this.equip(own[(i + 1) % own.length].id);
  },

  updateInv() {
    const JD = Phaser.Input.Keyboard.JustDown, k = this.keys, n = TOOLS.length;
    if (JD(k.left) || JD(k.a)) { this.invSel = (this.invSel + n - 1) % n; Sfx.play('ui_mover'); this.refreshInv(); }
    if (JD(k.right) || JD(k.d)) { this.invSel = (this.invSel + 1) % n; Sfx.play('ui_mover'); this.refreshInv(); }
    if (JD(k.enter)) this.equip(TOOLS[this.invSel].id);
    if (JD(k.i) || JD(k.esc)) this.toggleInv(false);
  },
});
