// Testes do gerador de mapa (sem navegador e sem Phaser).
//   npm run test:map            -> 1000 sementes
//   node scripts/test-mapgen.js 5000
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.join(__dirname, '..');
const ler = f => fs.readFileSync(path.join(raiz, 'public', 'js', 'core', f), 'utf8');

// Carrega os mesmos arquivos que o navegador, na mesma ordem
const ctx = { console, Math, JSON, Uint8Array, Int32Array };
vm.createContext(ctx);
vm.runInContext(['data.js', 'sprites_data.js', 'mapgen.js'].map(ler).join('\n') +
  '\n;this.MapGen = MapGen; this.LAYOUT = LAYOUT; this.FIXED = FIXED; this.SPRITES = SPRITES; this.NODES = NODES; this.MAP_RULES = MAP_RULES;', ctx);
const { MapGen, LAYOUT, FIXED, SPRITES, NODES, MAP_RULES } = ctx;
const { cabe, caminhoLivre } = MapGen._interno;

let falhas = 0;
const teste = (nome, ok, detalhe = '') => {
  if (!ok) falhas++;
  console.log(`${ok ? 'OK   ' : 'FALHA'} ${nome}${detalhe ? ' | ' + detalhe : ''}`);
};

// 1) A tabela de sprites bate com as imagens de verdade?
console.log('\n[1] sprites_data.js x imagens');
const divergentes = [];
for (const nome of Object.keys(SPRITES)) {
  const png = fs.readFileSync(path.join(raiz, 'public', 'assets', nome + '.png'));
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  if (w !== SPRITES[nome].w || h !== SPRITES[nome].h) divergentes.push(`${nome}: imagem ${w}x${h}, tabela ${SPRITES[nome].w}x${SPRITES[nome].h}`);
}
teste(`${Object.keys(SPRITES).length} sprites com o tamanho certo`, divergentes.length === 0,
  divergentes.length ? divergentes.join('; ') + ' -> rode: python tools/gerar_sprites_data.py' : '');

// 2) O mapa reserva é válido?
console.log('\n[2] mapa reserva (LAYOUT)');
const vr = MapGen.validar(LAYOUT);
teste('LAYOUT passa em todas as regras', vr.ok, vr.motivo || '');

// 3) Regras isoladas, em cenários controlados
console.log('\n[3] regras isoladas');
const zonas = MapGen.zonasFixas();
const o = (tipo, x, y) => ({ tipo, x, y });
teste('galho atrás de uma árvore não cabe', !cabe(o('galho', 300, 340), [o('arvore', 300, 400)], zonas));
teste('galho à frente da árvore cabe', cabe(o('galho', 300, 440), [o('arvore', 300, 400)], zonas));
teste('árvore nova não pode esconder um galho existente', !cabe(o('arvore', 300, 400), [o('galho', 300, 340)], zonas));
teste('duas árvores coladas não cabem', !cabe(o('arvore', 320, 404), [o('arvore', 300, 400)], zonas));
teste('duas árvores com vão cabem', cabe(o('arvore', 280, 470), [o('arvore', 150, 470)], zonas));
teste('nada na base do helicóptero', !cabe(o('galho', 780, 330), [], zonas));
teste('nada sob a hélice', !cabe(o('arvore', 667, 260), [], zonas));
teste('nada na frente da bancada', !cabe(o('pedra_pequena', 230, 345), [], zonas));
teste('nada em cima do Woodbot', !cabe(o('arvore', 480, 420), [], zonas));
teste('nada abaixo do limite do mato (y 497)', !cabe(o('galho', 150, 497), [], zonas));
teste('nada sob o HUD', !cabe(o('arvore', 300, 150), [], zonas));
const mapa = nodes => ({ player: FIXED.player, helicoptero: FIXED.helicoptero, bancada: FIXED.bancada, nodes, decor: [], animals: [] });
const recinto = [['pedra_grande', 400, 230], ['pedra_grande', 454, 230], ['pedra_grande', 508, 230],
  ['pedra_grande', 400, 330], ['pedra_grande', 454, 330], ['pedra_grande', 508, 330]];
for (let y = 252; y <= 318; y += 22) recinto.push(['pedra_grande', 380, y], ['pedra_grande', 530, y]);
teste('galho dentro de recinto fechado é inalcançável', !caminhoLivre(mapa(recinto.concat([['galho', 455, 270]]))).ok);
teste('galho fora do recinto é alcançável', caminhoLivre(mapa(recinto.concat([['galho', 455, 420]]))).ok);
const parede = [];
for (let x = 70; x <= 910; x += 56) parede.push(['pedra_grande', x, 300]);
teste('parede de lado a lado isola o topo', !caminhoLivre(mapa(parede.concat([['galho', 450, 200]]))).ok);
teste('parede com abertura deixa passar', caminhoLivre(mapa(parede.slice(0, -2).concat([['galho', 450, 200]]))).ok);

// 4) Muitas sementes
const N = parseInt(process.argv[2], 10) || 1000;
console.log(`\n[4] ${N} sementes`);
let reserva = 0, invalidos = 0, foraDaFaixa = 0, fibraMin = Infinity, tempoTotal = 0;
const tentativas = [], dist = {}, vistos = new Set();
let repetiu = 0, naoDeterministico = 0;
for (let i = 1; i <= N; i++) {
  const semente = (i * 2654435761) >>> 0;
  const t0 = Date.now();
  const r = MapGen.generate(semente);
  tempoTotal += Date.now() - t0;
  if (r.fallback) { reserva++; continue; }
  tentativas.push(r.tentativas);
  if (!MapGen.validar(r.layout).ok) invalidos++;
  const c = r.contagem;
  for (const [tipo, faixa] of Object.entries(MAP_RULES.aleatorias)) {
    if (c[tipo] < faixa.base + faixa.min || c[tipo] > faixa.base + faixa.max) foraDaFaixa++;
    (dist[tipo] = dist[tipo] || {})[c[tipo]] = (dist[tipo][c[tipo]] || 0) + 1;
  }
  for (const [tipo, n] of Object.entries(MAP_RULES.fixas)) if (c[tipo] !== n) foraDaFaixa++;
  fibraMin = Math.min(fibraMin, MapGen.totais(c).fibra);
  const chave = JSON.stringify(r.layout.nodes);
  if (vistos.has(chave)) repetiu++; else vistos.add(chave);
  if (i <= 100 && JSON.stringify(MapGen.generate(semente).layout) !== JSON.stringify(r.layout)) naoDeterministico++;
}
tentativas.sort((a, b) => a - b);
teste('nenhum mapa caiu no reserva', reserva === 0, `${reserva} de ${N}`);
teste('todos os mapas passam na conferência final', invalidos === 0, `${invalidos} inválidos`);
teste('quantidades dentro das faixas definidas', foraDaFaixa === 0, `${foraDaFaixa} fora da faixa`);
teste('fibra no mapa sempre >= mínimo', fibraMin >= MAP_RULES.minimos.fibra, `menor total de fibra: ${fibraMin} (mínimo ${MAP_RULES.minimos.fibra})`);
teste('mesma semente gera o mesmo mapa', naoDeterministico === 0, `${naoDeterministico} diferentes em 100`);
teste('sementes diferentes geram mapas diferentes', repetiu === 0, `${repetiu} repetidos`);
const ok = tentativas.length;
console.log(`     tempo médio por mapa: ${(tempoTotal / N).toFixed(1)} ms | tentativas: mediana ${tentativas[ok >> 1]}, p95 ${tentativas[Math.floor(ok * 0.95)]}, máx ${tentativas[ok - 1]}`);
console.log('     distribuição das quantidades sorteadas (quantidade: % dos mapas):');
for (const [tipo, d] of Object.entries(dist)) {
  console.log('       ' + tipo.padEnd(13) + Object.keys(d).sort((a, b) => a - b).map(k => `${k}: ${(100 * d[k] / ok).toFixed(0)}%`).join('  '));
}

console.log(falhas ? `\n${falhas} TESTE(S) FALHARAM` : '\nTodos os testes passaram');
process.exit(falhas ? 1 : 0);
