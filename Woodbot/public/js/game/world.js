// Cenário: chão, paredes da clareira, objetos do mapa e jogador
// (métodos adicionados à GameScene)
Object.assign(GameScene.prototype, {
  drawGround() {
    this.add.image(W / 2, H / 2, 'chao').setDepth(-2000);   // imagem única 960x540, sem repetição nem emendas
  },

  // Paredões de terra e grama: a clareira é fechada (arte: parede_1..4 e parede_lat_*).
  // Topo = tiles com grama; laterais = faixas de terra escurecidas, sem grama.
  drawWalls() {
    const rnd = new Phaser.Math.RandomDataGenerator(['parede']);
    const { x1, x2, y1, y2 } = BOUNDS;

    // Fundo escuro atrás dos tiles (a faixa do topo fica sob o HUD)
    const fundo = this.add.graphics().setDepth(-1600).fillStyle(0x1c2a1b, 1);
    fundo.fillRect(0, 0, W, y1).fillRect(0, 0, x1, H).fillRect(x2, 0, W - x2, H);

    // Sorteia variações sem repetir a anterior
    let last = 0;
    const variante = () => { let v; do { v = rnd.between(1, 4); } while (v === last); return (last = v); };

    // Laterais (abaixo do topo, para o canto ficar limpo)
    for (const [lado, x, ox] of [['esq', 0, 0], ['dir', W, 1]]) {
      last = 0;
      for (let y = 70; y < H; ) {
        const img = this.add.image(x, y, `parede_lat_${lado}_${variante()}`).setOrigin(ox, 0).setDepth(-1500);
        y += img.height - 14;
      }
    }

    // Topo: tiles com leve sobreposição, base alinhada ao limite superior do chão
    last = 0;
    for (let x = -14; x < W + 20; x += 184) {
      const img = this.add.image(x, y1 - 4, `parede_${variante()}`).setOrigin(0, 1).setDepth(-1490);
      if (rnd.between(0, 1)) img.setFlipX(true);
    }

    // Sombra do paredão sobre o chão
    const sh = this.add.graphics().setDepth(-1480);
    for (let i = 0; i < 4; i++) {
      sh.fillStyle(0x000000, 0.07);
      sh.fillRect(x1 - 4, y1 - 4, x2 - x1 + 8, 6 + i * 5);                 // topo
      sh.fillRect(x1 - 4 - 2, y1 - 4, 6 + i * 5, y2 - y1 + 4);            // esquerda
      sh.fillRect(x2 + 2 - (6 + i * 5), y1 - 4, 6 + i * 5, y2 - y1 + 4);  // direita
    }

    // Mato frontal (faixa de grama dos próprios tiles, mato_1..4): fica na frente do jogador
    last = 0;
    for (let x = -30; x < W + 30; x += 170) {
      const img = this.add.image(x, H + 30, `mato_${variante()}`).setOrigin(0, 1).setDepth(600);
      if (rnd.between(0, 1)) img.setFlipX(true);
    }
  },

  // Cria imagem (origem na base, profundidade = y) e, opcionalmente, colisão
  addObject(key, x, y, solid) {
    const img = this.add.image(x, y, key).setOrigin(0.5, 1).setDepth(y);
    const [w, h] = solid || [20, 10];
    const box = new Phaser.Geom.Rectangle(x - w / 2, y - h, w, h);
    let rect = null;
    if (solid) {
      rect = this.add.rectangle(x, y - h / 2, w, h);
      this.physics.add.existing(rect, true);
      this.solids.push(rect);
    }
    return { img, x, y, box, rect };
  },

  createWorld() {
    this.layout.nodes.forEach(([tipo, x, y]) => {
      const def = NODES[tipo];
      const o = this.addObject(tipo, x, y, def.solido);
      Object.assign(o, {
        type: 'node', recurso: def.recurso, left: def.qtd, done: false,
        ferramenta: def.ferramenta, label: def.label, sfx: def.sfx, esgotado: def.esgotado, livre: def.livre,
      });
      this.interactables.push(o);
    });

    this.layout.decor.forEach(([key, x, y, solid]) => this.addObject(key, x, y, solid));

    const [hx, hy, hs] = this.layout.helicoptero;
    this.base = this.add.image(hx + HELI.baseDx, hy + HELI.baseDy, 'base_danif').setDepth(-1000);
    this.heli = this.addObject('heli_danif', hx, hy, hs);
    this.rotor = this.add.image(hx + HELI.mountDx, hy + HELI.mountDy, 'rotor_danif')
      .setOrigin(HELI.anchor[0], HELI.anchor[1]).setDepth(hy + 1);
    Object.assign(this.heli, { type: 'heli', label: 'Reparar helicóptero' });
    this.interactables.push(this.heli);

    const [bx, by, bs] = this.layout.bancada;
    const bench = this.addObject('bancada', bx, by, bs);
    Object.assign(bench, { type: 'bench', label: 'Usar bancada' });
    this.interactables.push(bench);
  },

  createPlayer() {
    const [x, y] = this.layout.player;
    this.player = this.physics.add.sprite(x, y, 'robo_frente_idle').setOrigin(0.5, 1);
    this.player.body.setSize(18, 12).setOffset((PLAYER.w - 18) / 2, PLAYER.h - 12);
    this.player.setCollideWorldBounds(true);
    this.prompt = this.add.text(0, 0, '', {
      fontFamily: FONT, fontSize: fontPx(15), fontStyle: 'bold', color: '#fff7e0',
      backgroundColor: 'rgba(40,20,5,0.8)', padding: { x: 8, y: 4 },
    }).setOrigin(0.5, 1).setDepth(9000).setVisible(false);
  },
});
