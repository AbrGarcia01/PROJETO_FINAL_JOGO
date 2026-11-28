// Cena principal do jogo: ciclo de vida (create/update) e movimento.
// Os demais sistemas ficam em js/game/*.js e são anexados a esta classe.
class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data) {
    this.fase = (data && data.fase) || 1;
    this.seed = data && data.seed;       // semente do mapa (aparece na pausa)
    this.layout = data && data.layout;   // mapa já sorteado e conferido pela tela de loading
  }

  create() {
    if (!this.layout) {                  // início direto, sem passar pelo loading
      const r = MapGen.generate(this.seed != null ? this.seed : MapGen.novaSemente());
      this.seed = r.seed;
      this.layout = r.layout;
    }
    this.inv = { madeira: 0, pedra: 0, fibra: 0, resina: 0, corda: 0 };
    this.crafted = {};     // ferramentas e componentes já fabricados
    this.installed = {};   // componentes instalados no helicóptero
    this.tool = 'maos';    // ferramenta equipada
    this.interactables = [];
    this.solids = [];
    this.compIcons = [];
    this.animals = [];
    this.craftOpen = false;
    this.invOpen = false;
    this.finished = false;
    this.cat = 0;
    this.sel = 0;
    this.invSel = 0;
    this.lastHit = 0;
    this.facing = 'frente';   // direção do Woodbot
    this.walkTime = 0;       // tempo andando (anima os passos)
    this.idleTime = 0;       // tempo parado (acena depois de um tempo)
    this.heliState = 'quebrado';   // quebrado -> pronto -> dentro -> ligado -> decolando
    this.charge = 0;
    this.rotPhase = 0;
    this.stepTimer = 0;      // intervalo entre sons de passos
    this.lastPrompt = '';    // último aviso de interação (para o leitor de tela)
    this.autoCharge = false; // modo "motor com um toque"
    Sfx.init(this.game);
    Sfx.startMusic();

    this.physics.world.setBounds(BOUNDS.x1, BOUNDS.y1, BOUNDS.x2 - BOUNDS.x1, BOUNDS.y2 - BOUNDS.y1);
    this.drawGround();
    this.drawWalls();
    this.createWorld();
    this.createPlayer();
    this.createAnimals();
    this.createHUD();
    this.createCraftPanel();
    this.createInvPanel();
    this.createEngineUI();
    this.updateHUD();
    this.applySettings();

    this.physics.add.collider(this.player, this.solids);
    this.events.on('resume', this.onResume, this);
    this.events.once('shutdown', () => { this.events.off('resume', this.onResume, this); Sfx.engineStop(); });
    this.keys = this.input.keyboard.addKeys({
      up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT',
      w: 'W', a: 'A', s: 'S', d: 'D', e: 'E', f: 'F', i: 'I', q: 'Q',
      esc: 'ESC', enter: 'ENTER', p: 'P',
    });
  }

  move(delta) {
    const k = this.keys;
    const L = k.left.isDown || k.a.isDown, R = k.right.isDown || k.d.isDown;
    const U = k.up.isDown || k.w.isDown, D = k.down.isDown || k.s.isDown;
    let vx = 0, vy = 0;
    // Quatro direções: eixo horizontal tem prioridade, sem diagonais
    if (L !== R) { vx = L ? -1 : 1; this.facing = L ? 'esquerda' : 'direita'; }
    else if (U !== D) { vy = U ? -1 : 1; this.facing = U ? 'costas' : 'frente'; }
    this.player.setVelocity(vx * 150, vy * 150);

    if (vx || vy) {                       // andando: alterna passo e pose parada
      this.walkTime += delta;
      this.idleTime = 0;
      this.player.setTexture(ROBO_FRAMES[this.facing][Math.floor(this.walkTime / 140) % 4]);
      this.stepTimer -= delta;
      if (this.stepTimer <= 0) { Sfx.play('passo'); this.stepTimer = 280; }
    } else {                              // parado: depois de 6 s acena por 1 s
      this.walkTime = 0;
      this.stepTimer = 0;
      this.idleTime += delta;
      const acena = this.idleTime > 6000 && this.idleTime < 7000;
      if (this.idleTime >= 7000) this.idleTime = 0;
      this.player.setTexture('robo_' + this.facing + (acena ? '_acenar' : '_idle'));
    }
  }

  pause() {
    if (this.finished) return;
    Sfx.play('pausar');
    Sfx.engineHold(true);
    this.scene.launch('Pause', { fase: this.fase, seed: this.seed, layout: this.layout });
    this.scene.pause();
  }

  onResume() {
    this.input.keyboard.resetKeys();
    Sfx.engineHold(false);
    this.applySettings();    // o jogador pode ter mudado as configurações na pausa
  }

  // Reaplica as configurações que afetam objetos já criados
  applySettings() {
    this.prompt.setFontSize(fontPx(15));
    this.engineLabel.setFontSize(fontPx(20));
    if (this.dica && this.dica.active) this.dica.setFontSize(fontPx(15));
  }

  update(time, delta) {
    if (this.finished) return;
    const JD = Phaser.Input.Keyboard.JustDown, k = this.keys;
    const overlay = this.craftOpen || this.invOpen;

    if (JD(k.p) || (!overlay && JD(k.esc))) { this.pause(); return; }
    if (this.heliState === 'dentro' || this.heliState === 'ligado') { this.updateEngine(delta); return; }
    if (this.craftOpen) { this.updateCraft(); return; }
    if (this.invOpen) { this.updateInv(); return; }

    if (JD(k.i)) { this.toggleInv(true); return; }
    if (JD(k.q)) this.cycleTool();

    this.move(delta);
    this.player.setDepth(this.player.y);
    this.animals.forEach(a => a.setDepth(a.y));
    this.fleeCheck();

    const near = this.nearest();
    if (near) {
      let msg = `[E] ${near.label}`;
      if (near.ferramenta && this.tool !== near.ferramenta) {
        msg = 'Requer ' + TOOLS.find(t => t.id === near.ferramenta).nome.toLowerCase();
      }
      this.prompt.setText(msg).setPosition(this.player.x, this.player.y - 66).setVisible(true);
      if (msg !== this.lastPrompt) { this.lastPrompt = msg; Announce.say(msg); }
    } else { this.prompt.setVisible(false); this.lastPrompt = ''; }

    if (near && JD(k.e)) {
      if (near.type === 'node') this.collect(near);
      else if (near.type === 'bench') this.toggleCraft(true);
      else if (this.heliState === 'pronto') this.enterHeli();
      else this.repair();
    }
  }
}
