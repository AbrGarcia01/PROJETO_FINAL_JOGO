// Animais: pulos aleatórios, pássaro e fuga do Woodbot
// (métodos adicionados à GameScene)
Object.assign(GameScene.prototype, {
  createAnimals() {
    const [[cx, cy], [ex, ey]] = this.layout.animals;   // posições iniciais vêm do mapa sorteado
    const coelho = this.add.image(cx, cy, 'coelho').setOrigin(0.5, 1);
    const esquilo = this.add.image(ex, ey, 'esquilo').setOrigin(0.5, 1);
    this.animals.push(coelho, esquilo);
    this.time.addEvent({
      delay: 2400, loop: true,
      callback: () => this.animals.forEach(a => { if (!a.fleeing && Phaser.Math.Between(0, 1)) this.hop(a); }),
    });

    const passaro = this.add.image(-40, 110, 'passaro').setDepth(8000);
    this.tweens.add({ targets: passaro, x: W + 40, duration: 9000, repeat: -1, repeatDelay: 4000 });
    this.tweens.add({ targets: passaro, y: 140, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  },

  hop(a) {
    const nx = Phaser.Math.Clamp(a.x + Phaser.Math.Between(-60, 60), ANIMAL_AREA.x1, ANIMAL_AREA.x2);
    const ny = Phaser.Math.Clamp(a.y + Phaser.Math.Between(-30, 30), ANIMAL_AREA.y1, ANIMAL_AREA.y2);
    a.setFlipX(nx < a.x);
    this.tweens.add({ targets: a, x: nx, y: ny, duration: 450, ease: 'Sine.inOut' });
    this.tweens.add({ targets: a, angle: 6, duration: 110, yoyo: true, repeat: 1 });
  },

  // Animais se afastam do Woodbot quando ele chega perto
  fleeCheck() {
    const px = this.player.x, py = this.player.y;
    this.animals.forEach(a => {
      if (a.fleeing || Phaser.Math.Distance.Between(a.x, a.y, px, py) > 95) return;
      const base = Phaser.Math.Angle.Between(px, py, a.x, a.y);
      let dest = null;
      for (const off of [0, 1.1, -1.1, 2.2]) {     // tenta fugir direto; se encurralado, de lado
        const nx = Phaser.Math.Clamp(a.x + Math.cos(base + off) * 120, ANIMAL_AREA.x1, ANIMAL_AREA.x2);
        const ny = Phaser.Math.Clamp(a.y + Math.sin(base + off) * 90, ANIMAL_AREA.y1, ANIMAL_AREA.y2);
        if (Phaser.Math.Distance.Between(a.x, a.y, nx, ny) > 40) { dest = [nx, ny]; break; }
      }
      if (!dest) return;
      a.fleeing = true;
      if (this.time.now - (this.lastBicho || 0) > 700) { this.lastBicho = this.time.now; Sfx.play('bicho'); }
      a.setFlipX(dest[0] < a.x);
      this.tweens.add({ targets: a, x: dest[0], y: dest[1], duration: 300, ease: 'Quad.out', onComplete: () => { a.fleeing = false; } });
      this.tweens.add({ targets: a, angle: 8, duration: 80, yoyo: true, repeat: 1 });
    });
  },
});
