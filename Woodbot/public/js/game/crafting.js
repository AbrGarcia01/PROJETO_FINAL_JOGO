// Bancada de fabricação: abas, receitas e fabricação
// (métodos adicionados à GameScene)
Object.assign(GameScene.prototype, {
  createCraftPanel() {
    const c = this.add.container(W / 2, H / 2).setDepth(20000).setVisible(false);
    c.add(this.add.rectangle(0, 0, 580, 450, 0x5a3416).setStrokeStyle(4, 0xc98a45));
    c.add(this.text(0, -200, 'Bancada de fabricação', 26, '#ffe3a3').setOrigin(0.5));

    this.tabs = CATS.map((cat, i) => {
      const x = -170 + i * 170;
      const rect = this.add.rectangle(x, -160, 150, 34, 0x3a2208).setStrokeStyle(2, 0x8a5a2b)
        .setInteractive({ useHandCursor: true });
      rect.on('pointerdown', () => this.setCat(i));
      c.add([rect, this.text(x, -160, cat.nome, 17).setOrigin(0.5)]);
      return { rect };
    });

    this.rows = RECIPES.map(r => {
      const rc = this.add.container(0, 0);
      const row = this.add.rectangle(0, 0, 540, 50, 0x3a2208).setStrokeStyle(2, 0x8a5a2b)
        .setInteractive({ useHandCursor: true });
      row.on('pointerdown', () => { this.sel = this.visibleRecipes().indexOf(r); this.craft(r); });
      const icon = this.add.image(-250, 0, r.icon);
      const nome = this.text(-222, -18, r.nome, 17);
      const custo = this.text(-222, 2, Object.entries(r.custo)
        .map(([k, n]) => `${n} ${k === 'corda' && n > 1 ? 'Cordas' : RESOURCES[k].nome}`).join('  +  '),
        14, '#e8d5b0', false);
      const estado = this.text(262, 0, '', 16).setOrigin(1, 0.5);
      rc.add([row, icon, nome, custo, estado]);
      c.add(rc);
      return { r, rc, row, nome, estado };
    });

    c.add(this.text(0, 207, '← → categoria   •   ↑ ↓ escolher   •   Enter fabricar   •   E / Esc fechar', 14, '#e8d5b0', false).setOrigin(0.5));
    this.craftPanel = c;
  },

  visibleRecipes() {
    const cat = CATS[this.cat].id;
    return RECIPES.filter(r => cat === 'todos' || r.cat === cat);
  },

  setCat(i) {
    this.cat = (i + CATS.length) % CATS.length;
    Sfx.play('ui_mover');
    this.sel = 0;
    this.refreshCraft();
  },

  canAfford(r) {
    return Object.entries(r.custo).every(([k, n]) => this.inv[k] >= n);
  },

  refreshCraft() {
    const list = this.visibleRecipes();
    if (this.sel >= list.length) this.sel = 0;
    this.tabs.forEach((t, i) => {
      const on = i === this.cat;
      t.rect.setFillStyle(on ? 0x6b4220 : 0x3a2208).setStrokeStyle(on ? 3 : 2, on ? 0xffd35a : 0x8a5a2b);
    });
    this.rows.forEach(({ r, rc, row, nome, estado }) => {
      const idx = list.indexOf(r);
      rc.setVisible(idx >= 0);
      if (idx < 0) return;
      rc.setY(-108 + idx * 56);
      const on = idx === this.sel;
      row.setFillStyle(on ? 0x6b4220 : 0x3a2208).setStrokeStyle(on ? 3 : 2, on ? 0xffd35a : 0x8a5a2b);
      nome.setText(r.tipo === 'material' ? `${r.nome}  (você tem ${this.inv[r.recurso]})` : r.nome);
      if (r.tipo !== 'material' && this.crafted[r.id]) estado.setText('Fabricado').setColor('#9be37a');
      else if (this.canAfford(r)) estado.setText('Fabricar').setColor('#ffd35a');
      else estado.setText('Faltam recursos').setColor('#ff8a7a');
    });
  },

  toggleCraft(open) {
    this.craftOpen = open;
    Sfx.play(open ? 'abrir' : 'fechar');
    this.craftPanel.setVisible(open);
    if (open) { this.sel = 0; this.player.setVelocity(0); this.prompt.setVisible(false); this.refreshCraft(); }
  },

  craft(r) {
    if (!this.craftOpen) return;
    if (r.tipo !== 'material' && this.crafted[r.id]) { Sfx.play('erro'); return; }
    if (!this.canAfford(r)) { Sfx.play('erro'); this.toast('Recursos insuficientes'); return; }
    Object.entries(r.custo).forEach(([k, n]) => { this.inv[k] -= n; });
    if (r.tipo === 'material') this.inv[r.recurso]++;
    else this.crafted[r.id] = true;
    if (r.tipo === 'ferramenta') this.tool = r.id;
    Sfx.play('fabricar');
    this.updateHUD();
    this.refreshCraft();
    this.toast(r.tipo === 'ferramenta' ? `Fabricado e equipado: ${r.nome}` : 'Fabricado: ' + r.nome);
  },

  updateCraft() {
    const JD = Phaser.Input.Keyboard.JustDown, k = this.keys;
    const list = this.visibleRecipes(), n = list.length;
    if (JD(k.left) || JD(k.a)) this.setCat(this.cat - 1);
    if (JD(k.right) || JD(k.d)) this.setCat(this.cat + 1);
    if (JD(k.up) || JD(k.w)) { this.sel = (this.sel + n - 1) % n; Sfx.play('ui_mover'); this.refreshCraft(); }
    if (JD(k.down) || JD(k.s)) { this.sel = (this.sel + 1) % n; Sfx.play('ui_mover'); this.refreshCraft(); }
    if (JD(k.enter)) this.craft(list[this.sel]);
    if (JD(k.e) || JD(k.esc)) this.toggleCraft(false);
  },
});
