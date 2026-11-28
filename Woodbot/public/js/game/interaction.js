// Interação: coleta de recursos e objeto mais próximo
// (métodos adicionados à GameScene)
Object.assign(GameScene.prototype, {
  collect(o) {
    if (this.time.now - this.lastHit < 220) return;
    this.lastHit = this.time.now;
    if (o.ferramenta && this.tool !== o.ferramenta) {
      Sfx.play('erro');
      const nome = TOOLS.find(t => t.id === o.ferramenta).nome.toLowerCase();
      this.toast(this.crafted[o.ferramenta] ? `Equipe o ${nome} (tecla Q ou I)` : `Requer ${nome}: fabrique na bancada`);
      return;
    }
    this.inv[o.recurso]++;
    o.left--;
    Sfx.play(o.sfx || 'galho');
    Announce.say(`+1 ${RESOURCES[o.recurso].nome}, total ${this.inv[o.recurso]}`);
    this.updateHUD();
    this.floatText(o.x, o.y - o.img.height, '+1 ' + RESOURCES[o.recurso].nome);
    this.tweens.add({ targets: o.img, angle: o.left % 2 ? 5 : -5, duration: 70, yoyo: true });
    if (o.left <= 0) {
      o.done = true;
      if (o.ferramenta) this.time.delayedCall(120, () => Sfx.play('esgotar'));   // árvore cai / pedra desmorona
      if (o.esgotado) o.img.setTexture(o.esgotado);              // árvore/pedra grande: versão esgotada
      else if (o.rect) o.img.setTint(0x999999);                  // pinheiro: fica inativo
      else this.time.delayedCall(160, () => o.img.destroy());    // itens pequenos: somem
      if (o.livre && o.rect) o.rect.body.enable = false;         // restos de pedra podem ser atravessados
    }
  },

  distTo(o) {
    const px = this.player.x, py = this.player.y - 6;
    const cx = Phaser.Math.Clamp(px, o.box.left, o.box.right);
    const cy = Phaser.Math.Clamp(py, o.box.top, o.box.bottom);
    return Phaser.Math.Distance.Between(px, py, cx, cy);
  },

  nearest() {
    let best = null, bd = 34;
    this.interactables.forEach(o => {
      if (o.done) return;
      const d = this.distTo(o);
      if (d < bd) { bd = d; best = o; }
    });
    return best;
  },
});
