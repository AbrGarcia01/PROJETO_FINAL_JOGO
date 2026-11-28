// ===== Configurações do jogador (Bloco B) =====
// Guardadas no localStorage; se o navegador bloquear, o jogo segue com os padrões.
const Settings = {
  KEY: 'woodbot.settings.v1',

  // Padrões. "reduzirMovimento" já nasce ligado se o sistema operacional pedir (prefers-reduced-motion).
  defaults() {
    let reduzir = false;
    try { reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* sem suporte */ }
    return {
      musica: 0.5,            // 0 a 1
      efeitos: 0.8,           // 0 a 1
      mudo: false,
      reduzirMovimento: reduzir,   // sem tremor de câmera, sem piscar
      textoGrande: false,          // textos dinâmicos 25% maiores
      motorUmToque: false,         // helicóptero liga sozinho após 1 toque em F (sem segurar)
    };
  },

  data: null,

  load() {
    this.data = this.defaults();
    try {
      const salvo = JSON.parse(localStorage.getItem(this.KEY) || '{}');
      Object.keys(this.data).forEach(k => {
        if (typeof salvo[k] === typeof this.data[k]) this.data[k] = salvo[k];
      });
    } catch (e) { /* storage indisponível ou JSON inválido: mantém padrões */ }
    return this;
  },

  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) { /* ignora */ }
  },

  get(k) { return this.data[k]; },

  set(k, v) {
    this.data[k] = v;
    this.save();
    if (typeof Sfx !== 'undefined') Sfx.applyVolumes();
  },

  reset() {
    this.data = this.defaults();
    this.save();
    if (typeof Sfx !== 'undefined') Sfx.applyVolumes();
  },
};
Settings.load();

// Tamanho de fonte respeitando "texto grande" (use nos textos criados durante o jogo: fontSize: fontPx(16))
const fontPx = px => Math.round(px * (Settings.get('textoGrande') ? 1.25 : 1)) + 'px';

// Anúncios para leitores de tela: o jogo é um <canvas>, então espelhamos as mensagens
// importantes numa região aria-live do HTML (veja #sr-live no index.html).
const Announce = {
  say(msg) {
    const el = document.getElementById('sr-live');
    if (!el || !msg) return;
    el.textContent = '';                       // limpa para repetir a mesma frase quando preciso
    setTimeout(() => { el.textContent = msg; }, 60);
  },
};
