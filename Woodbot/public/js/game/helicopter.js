// Helicóptero: reparo, entrar, motor e decolagem
// (métodos adicionados à GameScene)
Object.assign(GameScene.prototype, {
  createEngineUI() {
    const c = this.add.container(W / 2, H - 100).setDepth(9500).setVisible(false);
    c.add(this.add.rectangle(0, 0, 344, 30, 0x3a2208).setStrokeStyle(3, 0xc98a45));
    this.engineFill = this.add.rectangle(-168, 0, 336, 20, 0xffd35a).setOrigin(0, 0.5).setScale(0.001, 1);
    this.engineLabel = this.text(0, -32, 'Segure [F] para ligar o motor', 20).setOrigin(0.5).setStroke('#3a2208', 5);
    c.add([this.engineFill, this.engineLabel]);
    this.engineUI = c;
  },

  repair() {
    const pend = COMPONENTES.filter(r => this.crafted[r.id] && !this.installed[r.id]);
    if (!pend.length) {
      Sfx.play('erro');
      this.toast('Fabrique os componentes na bancada primeiro');
      return;
    }
    pend.forEach(r => {
      this.installed[r.id] = true;
      const x = this.heli.x - 45 + COMPONENTES.indexOf(r) * 45;
      const icon = this.add.image(x, this.heli.y - this.heli.img.height - 14, r.icon)
        .setDepth(9000).setScale(0);
      this.tweens.add({ targets: icon, scale: 1, duration: 300, ease: 'Back.out' });
      this.compIcons.push(icon);
    });
    this.updateHUD();
    if (Object.keys(this.installed).length === COMPONENTES.length) this.heliRepaired();
    else { Sfx.play('instalar'); this.toast('Instalado: ' + pend.map(r => r.nome).join(', ')); }
  },

  // Todos os componentes instalados: helicóptero novo, falta ligar o motor
  heliRepaired() {
    this.heliState = 'pronto';
    this.heli.label = 'Entrar';
    this.heli.img.setTexture('heli_ok');
    this.rotor.setTexture('rotor_ok');
    this.base.setTexture('base_ok');
    this.compIcons.forEach(ic => this.tweens.add({
      targets: ic, scale: 0, alpha: 0, duration: 300, onComplete: () => ic.destroy(),
    }));
    this.compIcons = [];
    if (!Settings.get('reduzirMovimento')) this.cameras.main.shake(400, 0.003);
    Sfx.play('consertado');
    this.toast('Helicóptero consertado! Aperte E para entrar');
  },

  enterHeli() {
    this.heliState = 'dentro';
    this.charge = 0;
    this.rotPhase = 0;
    this.autoCharge = false;
    Sfx.play('porta');
    Sfx.engineStart();
    this.prompt.setVisible(false);
    this.player.setVelocity(0).setAngle(0);
    this.player.body.enable = false;
    this.tweens.add({ targets: this.player, x: this.heli.x, y: this.heli.y - 10, alpha: 0, duration: 500 });
    const msg = Settings.get('motorUmToque') ? 'Aperte [F] para ligar o motor' : 'Segure [F] para ligar o motor';
    this.engineLabel.setText(msg);
    this.engineUI.setVisible(true);
    this.toast(msg);
  },

  // Segurar F carrega o motor; soltar reduz devagar. Carga cheia: F decola.
  updateEngine(delta) {
    const JD = Phaser.Input.Keyboard.JustDown, f = this.keys.f;
    if (this.heliState === 'dentro') {
      const apertou = JD(f);   // também descarta o "acabou de apertar" para não decolar sem querer
      if (apertou && Settings.get('motorUmToque')) this.autoCharge = true;   // modo 1 toque: não precisa segurar
      const carregando = f.isDown || this.autoCharge;
      this.charge = Phaser.Math.Clamp(this.charge + (carregando ? delta / 2500 : -delta / 7500), 0, 1);
      if (this.charge >= 1) {
        this.heliState = 'ligado';
        this.engineLabel.setText('Aperte [F] para decolar');
        Sfx.play('pronto');
        Announce.say('Motor pronto. Aperte F para decolar.');
        if (!Settings.get('reduzirMovimento')) this.tweens.add({ targets: this.engineLabel, alpha: 0.35, duration: 450, yoyo: true, repeat: -1 });
      }
    } else if (JD(f)) { this.takeoff(); return; }

    Sfx.engineSet(this.charge);
    this.engineFill.setScale(Math.max(this.charge, 0.001), 1);
    this.rotPhase += delta * (0.004 + 0.05 * this.charge);
    this.rotor.setScale(0.25 + 0.75 * Math.abs(Math.cos(this.rotPhase)), 1);
    const j = Settings.get('reduzirMovimento') ? 0 : this.charge * 1.2;   // tremor do helicóptero
    this.heli.img.x = this.heli.x + (Math.random() - 0.5) * 2 * j;
    this.rotor.x = this.heli.x + HELI.mountDx + (Math.random() - 0.5) * 2 * j;
  },

  takeoff() {
    this.heliState = 'decolando';
    this.finished = true;
    this.engineUI.setVisible(false);
    this.toast('Decolando!');
    Sfx.engineTakeoff();
    if (Settings.get('reduzirMovimento')) this.rotor.setScale(0.6, 1);       // rotor parado, sem piscar
    else {
      this.cameras.main.shake(900, 0.004);
      // from/to explícitos: antes a animação partia da escala atual e, se já estivesse perto de 0,25, a hélice parecia parada
      this.rotor.setScale(1, 1);
      this.tweens.add({ targets: this.rotor, scaleX: { from: 1, to: 0.25 }, duration: 60, yoyo: true, repeat: -1 });
    }
    this.tweens.add({ targets: [this.heli.img, this.rotor], y: '-=620', delay: 400, duration: 2200, ease: 'Sine.in' });
    this.time.delayedCall(3400, () => this.scene.start('Win'));
  },
});
