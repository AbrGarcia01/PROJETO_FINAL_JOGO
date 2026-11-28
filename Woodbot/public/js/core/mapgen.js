// ===== Gerador do mapa aleatório (0.7.0) =====
// Não depende do Phaser: usa só os dados de data.js e sprites_data.js.
// Por isso o scripts/test-mapgen.js consegue testá-lo no Node com milhares de sementes.
//
// Uso:  const r = MapGen.generate(semente);   // r.layout é o mapa; r.fallback = true se usou o mapa reserva
//
// O que cada mapa garante (veja validar()):
//   1. Quantidade de cada recurso no mapa >= mínimo das receitas + 3 (MAP_RULES.minimos).
//   2. Nada dentro das zonas do Woodbot, da bancada e do helicóptero (hélice e base incluídas).
//   3. Nenhum objeto escondido atrás de outro (medido pelos pixels desenhados, não pelo retângulo da imagem).
//   4. Folga entre as bases dos objetos, e todos dentro da área da clareira (abaixo do HUD e acima do mato da frente).
//   5. O Woodbot consegue chegar perto de todos os objetos, da bancada e do helicóptero.
const MapGen = (() => {
  // ---------- ajustes ----------
  const GAP = 12;                          // folga mínima (px) entre as bases de dois objetos
  const FAIXA_BASE = 24;                   // faixa de baixo do sprite (tronco/base) que nunca pode ficar coberta
  // As máscaras (células de 4 px, conservadoras) têm margem de segurança. Conferido pelos pixels reais dos PNGs em 300 mapas:
  // grandes >= 76% visíveis, pequenos >= 95%, base coberta <= 1,2%.
  const VISIVEL_MIN = { grande: 0.76, pequeno: 0.94 };   // fração do objeto que precisa continuar visível
  const BASE_COBERTA_MAX = 0;              // fração da faixa da base (tronco/pé) que pode ficar coberta
  const REGIAO = { x0: 60, x1: 900, yMax: 496, topoMin: 70, peMin: 150 };  // yMax: abaixo disso o mato da frente cobre
  const MARGEM_FIXA = 14, MARGEM_JOGADOR = 26;
  const ALCANCE = 34;                      // mesmo alcance de interação do jogo (nearest())
  const PASSO = 3;                         // resolução da checagem de caminho (px)
  const TENTATIVAS_POSICAO = 100;          // sorteios de posição por objeto
  const TENTATIVAS_MAPA = 400;             // mapas completos antes de usar o reserva
  const GRANDES = ['arvore', 'pinheiro', 'pedra_grande'];
  const ORDEM = ['arvore', 'pinheiro', 'pedra_grande', 'arbusto', 'pedra_pequena', 'galho', 'grama'];

  // ---------- números aleatórios com semente (mulberry32) ----------
  function criarRng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return { next, int: (min, max) => min + Math.floor(next() * (max - min + 1)) };
  }

  const novaSemente = () => (Math.random() * 4294967296) >>> 0;

  // ---------- geometria ----------
  const categoria = tipo => (GRANDES.includes(tipo) ? 'grande' : 'pequeno');
  const esquerda = (tipo, x) => Math.round(x - SPRITES[tipo].w / 2);

  // Retângulo desenhado (opaco) do sprite no mundo; a origem do sprite é embaixo, no centro
  function caixa(tipo, x, y) {
    const s = SPRITES[tipo], esq = esquerda(tipo, x), topo = y - s.h;
    return { x0: esq + s.x0, y0: topo + s.y0, x1: esq + s.x1, y1: topo + s.y1 };
  }

  const cruza = (a, b, folga = 0) =>
    a.x0 < b.x1 + folga && a.x1 > b.x0 - folga && a.y0 < b.y1 + folga && a.y1 > b.y0 - folga;

  const uniao = (a, b) => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });

  // Base (caixa de colisão/interação) do objeto: a mesma que o jogo usa em addObject()
  function base(tipo, x, y) {
    const [w, h] = (NODES[tipo] && NODES[tipo].solido) || [20, 10];
    return { x0: x - w / 2, y0: y - h, x1: x + w / 2, y1: y };
  }

  // Zonas que nenhum objeto sorteado pode tocar: Woodbot, bancada e helicóptero (corpo, hélice e base)
  function zonasFixas() {
    const [px, py] = FIXED.player, [hx, hy] = FIXED.helicoptero, [bx, by] = FIXED.bancada;
    const infla = (r, m) => ({ x0: r.x0 - m, y0: r.y0 - m, x1: r.x1 + m, y1: r.y1 + m });
    const corpo = uniao(caixa('heli_danif', hx, hy), caixa('heli_ok', hx, hy));
    const peca = nome => {   // hélice: imagem inteira (ela gira e treme), com a âncora do jogo
      const s = SPRITES[nome], x = hx + HELI.mountDx, y = hy + HELI.mountDy;
      const e = x - HELI.anchor[0] * s.w, t = y - HELI.anchor[1] * s.h;
      return { x0: e, y0: t, x1: e + s.w, y1: t + s.h };
    };
    const rotor = uniao(peca('rotor_danif'), peca('rotor_ok'));
    const chao = nome => {   // base do helicóptero: imagem centralizada
      const s = SPRITES[nome], cx = hx + HELI.baseDx, cy = hy + HELI.baseDy;
      return { x0: cx - s.w / 2, y0: cy - s.h / 2, x1: cx + s.w / 2, y1: cy + s.h / 2 };
    };
    const pad = uniao(chao('base_danif'), chao('base_ok'));
    return [
      infla(corpo, MARGEM_FIXA), infla(rotor, MARGEM_FIXA + 2), infla(pad, MARGEM_FIXA),
      infla(caixa('bancada', bx, by), MARGEM_FIXA),
      infla(caixa('robo_frente_idle', px, py), MARGEM_JOGADOR),
    ];
  }

  // ---------- o que fica escondido ----------
  // Fração dos pixels de `b` (e da faixa da base dele) cobertos por qualquer objeto de `frentes`.
  // Quem tem y maior é desenhado na frente (profundidade = y no jogo).
  function cobertura(b, frentes) {
    const sb = SPRITES[b.tipo], C = sb.cell, bl = esquerda(b.tipo, b.x), bt = b.y - sb.h;
    const cb = caixa(b.tipo, b.x, b.y);
    const fs = [];
    for (const f of frentes) {
      if (f === b || !cruza(cb, caixa(f.tipo, f.x, f.y))) continue;
      const sf = SPRITES[f.tipo];
      fs.push({ sf, l: esquerda(f.tipo, f.x), t: f.y - sf.h });
    }
    if (!fs.length) return { visivel: 1, base: 0 };
    let total = 0, ocultas = 0, totalBase = 0, ocultasBase = 0;
    for (let r = 0; r < sb.rows.length; r++) {
      for (let c = 0; c < sb.rows[r].length; c++) {
        if (sb.rows[r][c] !== '1') continue;
        const naBase = (r + 1) * C > sb.h - FAIXA_BASE;
        total++;
        if (naBase) totalBase++;
        const wx = bl + c * C + C / 2, wy = bt + r * C + C / 2;
        for (const { sf, l, t } of fs) {
          const fc = Math.floor((wx - l) / sf.cell), fr = Math.floor((wy - t) / sf.cell);
          if (fr >= 0 && fr < sf.rows.length && fc >= 0 && fc < sf.rows[fr].length && sf.rows[fr][fc] === '1') {
            ocultas++;
            if (naBase) ocultasBase++;
            break;
          }
        }
      }
    }
    return { visivel: 1 - ocultas / total, base: totalBase ? ocultasBase / totalBase : 0 };
  }

  const visivelOk = (b, todos) => {
    const c = cobertura(b, todos.filter(o => o.y >= b.y));
    return c.visivel >= VISIVEL_MIN[categoria(b.tipo)] && c.base <= BASE_COBERTA_MAX;
  };

  // `o` pode entrar entre os `existentes`? (região, zonas fixas, folga, ninguém escondido)
  function cabe(o, existentes, zonas, { folga = true } = {}) {
    const cx = caixa(o.tipo, o.x, o.y);
    if (o.x < REGIAO.x0 || o.x > REGIAO.x1 || o.y > REGIAO.yMax || cx.y0 < REGIAO.topoMin) return false;
    for (const z of zonas) if (cruza(cx, z)) return false;
    const bo = base(o.tipo, o.x, o.y);
    for (const e of existentes) {
      if (folga && !e.decor && cruza(bo, base(e.tipo, e.x, e.y), GAP)) return false;
    }
    const todos = existentes.concat(o);
    if (!visivelOk(o, todos)) return false;
    for (const e of existentes) {   // o novo objeto não pode esconder quem já estava lá
      if (e.y <= o.y && cruza(caixa(e.tipo, e.x, e.y), cx) && !visivelOk(e, todos)) return false;
    }
    return true;
  }

  // ---------- quantidades ----------
  function totais(contagem) {   // quanto de cada recurso existe no mapa (não o que o jogador coletou)
    const t = { madeira: 0, pedra: 0, fibra: 0, resina: 0 };
    for (const tipo of Object.keys(contagem)) {
      const n = NODES[tipo];
      if (n && t[n.recurso] !== undefined) t[n.recurso] += n.qtd * contagem[tipo];
    }
    return t;
  }

  const totaisOk = contagem => {
    const t = totais(contagem);
    return Object.keys(MAP_RULES.minimos).every(k => t[k] >= MAP_RULES.minimos[k]);
  };

  function sortearContagens(rng) {
    for (let i = 0; i < 100; i++) {
      const c = Object.assign({}, MAP_RULES.fixas);
      for (const tipo of Object.keys(MAP_RULES.aleatorias)) {
        const r = MAP_RULES.aleatorias[tipo];
        c[tipo] = r.base + rng.int(r.min, r.max);
      }
      if (totaisOk(c)) return c;   // combinação abaixo do mínimo (ex.: pouca fibra) é sorteada de novo
    }
    return null;
  }

  // ---------- sorteio das posições ----------
  function posicionar(contagem, rng, zonas) {
    const objs = [];
    const sortearXY = tipo => {
      const s = SPRITES[tipo], yMin = Math.max(REGIAO.peMin, REGIAO.topoMin + s.h - s.y0);
      return [rng.int(REGIAO.x0, REGIAO.x1), rng.int(yMin, REGIAO.yMax)];
    };
    for (const tipo of ORDEM) {
      for (let i = 0; i < (contagem[tipo] || 0); i++) {
        let ok = false;
        for (let t = 0; t < TENTATIVAS_POSICAO && !ok; t++) {
          const [x, y] = sortearXY(tipo), o = { tipo, x, y };
          if (cabe(o, objs, zonas)) { objs.push(o); ok = true; }
        }
        if (!ok) return null;
      }
    }
    const decor = [];
    for (let i = 0; i < MAP_RULES.flores; i++) {   // enfeites: sem folga de base, mas também não escondem nem são escondidos
      let ok = false;
      for (let t = 0; t < TENTATIVAS_POSICAO && !ok; t++) {
        const [x, y] = sortearXY('flor'), o = { tipo: 'flor', x, y, decor: true };
        if (cabe(o, objs.concat(decor), zonas, { folga: false })) { decor.push(o); ok = true; }
      }
      if (!ok) return null;
    }
    const bichos = [];   // onde o coelho e o esquilo começam (sem ficar atrás de nada)
    for (const [tipo, padrao] of [['coelho', [520, 300]], ['esquilo', [125, 320]]]) {
      let pos = padrao;
      for (let t = 0; t < 60; t++) {
        const x = rng.int(ANIMAL_AREA.x1 + 20, ANIMAL_AREA.x2 - 20), y = rng.int(ANIMAL_AREA.y1 + 40, 480);
        if (cabe({ tipo, x, y, decor: true }, objs.concat(decor, bichos), zonas, { folga: false })) { pos = [x, y]; break; }
      }
      bichos.push({ tipo, x: pos[0], y: pos[1], decor: true });
    }
    return {
      player: FIXED.player.slice(), helicoptero: FIXED.helicoptero.slice(), bancada: FIXED.bancada.slice(),
      nodes: objs.map(o => [o.tipo, o.x, o.y]),
      decor: decor.map(o => [o.tipo, o.x, o.y, null]),
      animals: bichos.map(b => [b.x, b.y]),
    };
  }

  // ---------- caminho livre ----------
  // O Woodbot (corpo 18x12, só anda nos 4 sentidos) consegue chegar perto de tudo?
  function caminhoLivre(lay) {
    const solidos = [];
    lay.nodes.forEach(([t, x, y]) => { if (NODES[t].solido) solidos.push(base(t, x, y)); });
    const [hx, hy, hs] = lay.helicoptero, [bx, by, bs] = lay.bancada;
    const fixa = (x, y, [w, h]) => ({ x0: x - w / 2, y0: y - h, x1: x + w / 2, y1: y });
    solidos.push(fixa(hx, hy, hs), fixa(bx, by, bs));

    const [sx, sy] = lay.player;
    const k0 = Math.ceil((BOUNDS.x1 + 9 - sx) / PASSO), k1 = Math.floor((BOUNDS.x2 - 9 - sx) / PASSO);
    const m0 = Math.ceil((BOUNDS.y1 + 12 - sy) / PASSO), m1 = Math.floor((BOUNDS.y2 - sy) / PASSO);
    const nx = k1 - k0 + 1, ny = m1 - m0 + 1, idx = (k, m) => (m - m0) * nx + (k - k0);
    const bloq = new Uint8Array(nx * ny);
    for (const r of solidos) {   // corpo do Woodbot: [px-9, px+9) x [py-12, py)
      const ka = Math.floor((r.x0 - 9 - sx) / PASSO), kb = Math.ceil((r.x1 + 9 - sx) / PASSO);
      const ma = Math.floor((r.y0 - sy) / PASSO), mb = Math.ceil((r.y1 + 12 - sy) / PASSO);
      for (let m = Math.max(ma, m0); m <= Math.min(mb, m1); m++) {
        for (let k = Math.max(ka, k0); k <= Math.min(kb, k1); k++) {
          const px = sx + k * PASSO, py = sy + m * PASSO;
          if (px > r.x0 - 9 && px < r.x1 + 9 && py > r.y0 && py < r.y1 + 12) bloq[idx(k, m)] = 1;
        }
      }
    }
    if (bloq[idx(0, 0)]) return { ok: false, motivo: 'o Woodbot nasce preso' };
    const alcancado = new Uint8Array(nx * ny), fila = new Int32Array(nx * ny);
    let ini = 0, fim = 0;
    alcancado[idx(0, 0)] = 1;
    fila[fim++] = idx(0, 0);
    while (ini < fim) {
      const i = fila[ini++], k = (i % nx) + k0, m = Math.floor(i / nx) + m0;
      for (const [dk, dm] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const kk = k + dk, mm = m + dm;
        if (kk < k0 || kk > k1 || mm < m0 || mm > m1) continue;
        const j = idx(kk, mm);
        if (!bloq[j] && !alcancado[j]) { alcancado[j] = 1; fila[fim++] = j; }
      }
    }
    const alvos = lay.nodes.map(([t, x, y]) => ({ nome: t, r: base(t, x, y) }));
    alvos.push({ nome: 'helicoptero', r: fixa(hx, hy, hs) }, { nome: 'bancada', r: fixa(bx, by, bs) });
    for (const a of alvos) {
      let chega = false;
      const ka = Math.floor((a.r.x0 - ALCANCE - sx) / PASSO), kb = Math.ceil((a.r.x1 + ALCANCE - sx) / PASSO);
      const ma = Math.floor((a.r.y0 - ALCANCE - sy) / PASSO), mb = Math.ceil((a.r.y1 + ALCANCE + 6 - sy) / PASSO);
      for (let m = Math.max(ma, m0); m <= Math.min(mb, m1) && !chega; m++) {
        for (let k = Math.max(ka, k0); k <= Math.min(kb, k1) && !chega; k++) {
          if (!alcancado[idx(k, m)]) continue;
          const px = sx + k * PASSO, py = sy + m * PASSO - 6;   // o jogo mede a distância a partir de (x, y - 6)
          const dx = Math.max(a.r.x0 - px, 0, px - a.r.x1), dy = Math.max(a.r.y0 - py, 0, py - a.r.y1);
          if (Math.hypot(dx, dy) < ALCANCE) chega = true;
        }
      }
      if (!chega) return { ok: false, motivo: `o Woodbot não alcança: ${a.nome}` };
    }
    return { ok: true };
  }

  // ---------- conferência final (refaz todas as regras sobre o mapa pronto) ----------
  function validar(lay) {
    const contagem = {};
    lay.nodes.forEach(([t]) => { contagem[t] = (contagem[t] || 0) + 1; });
    const t = totais(contagem);
    for (const k of Object.keys(MAP_RULES.minimos)) {
      if (t[k] < MAP_RULES.minimos[k]) return { ok: false, motivo: `pouco ${k} no mapa: ${t[k]} (mínimo ${MAP_RULES.minimos[k]})` };
    }
    const zonas = zonasFixas();
    const objs = lay.nodes.map(([tipo, x, y]) => ({ tipo, x, y }))
      .concat(lay.decor.map(([tipo, x, y]) => ({ tipo, x, y, decor: true })));
    for (const o of objs) {
      const cx = caixa(o.tipo, o.x, o.y);
      if (o.x < REGIAO.x0 || o.x > REGIAO.x1 || o.y > REGIAO.yMax || cx.y0 < REGIAO.topoMin) return { ok: false, motivo: `${o.tipo} fora da área (${o.x}, ${o.y})` };
      if (zonas.some(z => cruza(cx, z))) return { ok: false, motivo: `${o.tipo} em zona fixa (${o.x}, ${o.y})` };
      if (!visivelOk(o, objs)) return { ok: false, motivo: `${o.tipo} escondido (${o.x}, ${o.y})` };
    }
    for (let i = 0; i < objs.length; i++) {
      for (let j = i + 1; j < objs.length; j++) {
        const a = objs[i], b = objs[j];
        if (!a.decor && !b.decor && cruza(base(a.tipo, a.x, a.y), base(b.tipo, b.x, b.y), GAP)) return { ok: false, motivo: `bases coladas: ${a.tipo} e ${b.tipo}` };
      }
    }
    return caminhoLivre(lay);
  }

  // ---------- gerar ----------
  function generate(seed, opcoes = {}) {
    const rng = criarRng(seed), zonas = zonasFixas(), max = opcoes.tentativas || TENTATIVAS_MAPA;
    for (let n = 1; n <= max; n++) {
      const contagem = sortearContagens(rng);
      if (!contagem) continue;
      const layout = posicionar(contagem, rng, zonas);
      if (layout && validar(layout).ok) return { ok: true, fallback: false, seed, tentativas: n, contagem, layout };
    }
    return { ok: false, fallback: true, seed, tentativas: max, contagem: null, layout: LAYOUT };   // mapa reserva (já conferido)
  }

  // _interno: só para os testes (scripts/test-mapgen.js)
  return { generate, validar, novaSemente, zonasFixas, totais, criarRng, _interno: { cabe, cobertura, caminhoLivre, caixa, base } };
})();

if (typeof module !== 'undefined') module.exports = MapGen;   // permite testar no Node
