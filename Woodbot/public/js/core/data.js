// ===== Constantes e dados do jogo =====
const VERSION = '0.7.1';   // manter igual ao package.json
const W = 960, H = 540;
const FONT = '"Trebuchet MS", Verdana, sans-serif';

// Woodbot: frames de cada direção (idle, andar, acenar; 'walk_b' = passo espelhado, só frente/costas)
const PLAYER = { w: 46, h: 56 };
const ROBO_DIRS = ['frente', 'direita', 'costas', 'esquerda'];
const ROBO_FRAMES = {};
ROBO_DIRS.forEach(dir => {
  const b = 'robo_' + dir + '_';
  const passoB = (dir === 'frente' || dir === 'costas') ? b + 'walk_b' : b + 'walk';
  ROBO_FRAMES[dir] = [b + 'walk', b + 'idle', passoB, b + 'idle'];
});
const ROBO_ASSETS = [];
ROBO_DIRS.forEach(dir => ['idle', 'walk', 'acenar'].forEach(a => ROBO_ASSETS.push('robo_' + dir + '_' + a)));
ROBO_ASSETS.push('robo_frente_walk_b', 'robo_costas_walk_b');

const ASSETS = [
  ...ROBO_ASSETS, 'helicoptero',
  'heli_danif', 'heli_ok', 'rotor_danif', 'rotor_ok', 'base_danif', 'base_ok',
  'coelho', 'esquilo', 'passaro', 'arvore', 'pinheiro', 'arbusto', 'flor', 'grama', 'galho',
  'pedra_pequena', 'pedra_grande', 'bancada',
  'item_madeira', 'item_pedra', 'item_fibra', 'item_resina', 'item_corda',
  'ferr_machado', 'ferr_picareta',
  'comp_helice', 'comp_suporte', 'comp_adesivo', 'painel_vitoria',
  'toco_arvore', 'pedra_quebrada', 'chao', 'logo', 'moldura',
  'parede_1', 'parede_2', 'parede_3', 'parede_4',
  'mato_1', 'mato_2', 'mato_3', 'mato_4',
  'parede_lat_esq_1', 'parede_lat_esq_2', 'parede_lat_esq_3', 'parede_lat_esq_4',
  'parede_lat_dir_1', 'parede_lat_dir_2', 'parede_lat_dir_3', 'parede_lat_dir_4',
  'icon_config', 'icon_som', 'icon_mudo', 'icon_musica', 'icon_salvar',
  'fase2_moinho', 'fase2_cabana',
];

const RESOURCES = {
  madeira: { nome: 'Madeira', icon: 'item_madeira' },
  pedra:   { nome: 'Pedra',   icon: 'item_pedra' },
  fibra:   { nome: 'Fibra',   icon: 'item_fibra' },
  resina:  { nome: 'Resina',  icon: 'item_resina' },
  corda:   { nome: 'Corda',   icon: 'item_corda' },
};
// Limites da clareira (área jogável) e área onde os animais circulam
const BOUNDS = { x1: 40, x2: 920, y1: 126, y2: 508 };         // y2 508: o mato da frente não cobre mais o Woodbot
const ANIMAL_AREA = { x1: 56, x2: 904, y1: 146, y2: 500 };
// Posição das peças do helicóptero em relação à base do corpo (origem: centro-base)
const HELI = { mountDx: -33, mountDy: -116, anchor: [0.474, 0.671], baseDx: 0, baseDy: -8 };

const BASE_RESOURCES = ['madeira', 'pedra', 'fibra', 'resina']; // exibidos no HUD

const TOOLS = [
  { id: 'maos',     nome: 'Mãos',     icon: null },
  { id: 'machado',  nome: 'Machado',  icon: 'ferr_machado' },
  { id: 'picareta', nome: 'Picareta', icon: 'ferr_picareta' },
];

const CATS = [
  { id: 'todos',      nome: 'Todos' },
  { id: 'utilitario', nome: 'Utilitário' },
  { id: 'reparo',     nome: 'Reparo' },
];

// tipo: 'material' (repetível), 'ferramenta' ou 'componente' (instalado no helicóptero)
const RECIPES = [
  { id: 'corda',    nome: 'Corda',              cat: 'utilitario', tipo: 'material',   recurso: 'corda', icon: 'item_corda',   custo: { fibra: 2, resina: 1 } },
  { id: 'machado',  nome: 'Machado',            cat: 'utilitario', tipo: 'ferramenta', icon: 'ferr_machado',  custo: { madeira: 3, pedra: 3, corda: 2 } },
  { id: 'picareta', nome: 'Picareta',           cat: 'utilitario', tipo: 'ferramenta', icon: 'ferr_picareta', custo: { pedra: 4, madeira: 2, corda: 2 } },
  { id: 'helice',   nome: 'Hélice improvisada', cat: 'reparo',     tipo: 'componente', icon: 'comp_helice',   custo: { madeira: 3, fibra: 2 } },
  { id: 'suporte',  nome: 'Suporte de madeira', cat: 'reparo',     tipo: 'componente', icon: 'comp_suporte',  custo: { madeira: 4, pedra: 2 } },
  { id: 'adesivo',  nome: 'Adesivo natural',    cat: 'reparo',     tipo: 'componente', icon: 'comp_adesivo',  custo: { resina: 2, fibra: 2 } },
];
const COMPONENTES = RECIPES.filter(r => r.tipo === 'componente');

// Objetos coletáveis. ferramenta: exigida para coletar. solido: caixa de colisão (null = atravessável).
// Ao esgotar: itens sem colisão somem; esgotado = imagem que substitui o objeto; livre = deixa de bloquear.
const NODES = {
  arvore:        { recurso: 'madeira', qtd: 3, solido: [26, 14], ferramenta: 'machado',  label: 'Cortar árvore', sfx: 'cortar', esgotado: 'toco_arvore' },
  pedra_grande:  { recurso: 'pedra',   qtd: 3, solido: [54, 22], ferramenta: 'picareta', label: 'Quebrar pedra', sfx: 'quebrar', esgotado: 'pedra_quebrada', livre: true },
  pinheiro:      { recurso: 'resina',  qtd: 2, solido: [24, 14], label: 'Coletar resina', sfx: 'resina' },
  galho:         { recurso: 'madeira', qtd: 1, solido: null,     label: 'Coletar galho', sfx: 'galho' },
  pedra_pequena: { recurso: 'pedra',   qtd: 1, solido: null,     label: 'Coletar pedra', sfx: 'pedrinha' },
  grama:         { recurso: 'fibra',   qtd: 1, solido: null,     label: 'Coletar fibra', sfx: 'fibra' },   // "mato": vale 1 desde a 0.7.0
  arbusto:       { recurso: 'fibra',   qtd: 2, solido: null,     label: 'Coletar fibra', sfx: 'fibra' },
};

// ----- Mapa aleatório (0.7.0) -----
// Fixos: nunca mudam de lugar. O gerador (core/mapgen.js) nunca coloca nada dentro das zonas deles.
const FIXED = {
  player: [480, 410],
  helicoptero: [700, 340, [150, 40]],   // [x, y, caixa de colisão]
  bancada: [230, 340, [90, 28]],
};

// Regras do sorteio. Quantidades são do MAPA (o que existe), não do que o jogador coleta.
//  aleatorias: quantidade final = base + sorteio entre min e max.
//  fixas: quantidade sempre igual (só mudam de lugar).
//  minimos: o que as receitas pedem no total (madeira 12, pedra 9, fibra 12, resina 6) + 3 de folga.
const MAP_RULES = {
  aleatorias: {
    arvore:       { base: 6, min: 1, max: 3 },   // exige machado
    pedra_grande: { base: 2, min: 1, max: 3 },   // exige picareta
    pinheiro:     { base: 4, min: 3, max: 5 },   // resina
    grama:        { base: 6, min: 2, max: 4 },   // "mato", vale 1 de fibra
    arbusto:      { base: 2, min: 1, max: 3 },   // vale 2 de fibra
  },
  fixas: { galho: 5, pedra_pequena: 7 },
  flores: 8,                                      // enfeites, não contam como recurso
  minimos: { madeira: 15, pedra: 12, fibra: 15, resina: 9 },
};

// Mapa reserva: um mapa sorteado e conferido pelo próprio gerador. Só é usado se o sorteio falhar.
const LAYOUT = {
  player: FIXED.player,
  helicoptero: FIXED.helicoptero,
  bancada: FIXED.bancada,
  // Gerado com MapGen.generate(20261128); conferido por MapGen.validar (scripts/test-mapgen.js testa isso)
  nodes: [
    ['arvore', 481, 329], ['arvore', 298, 227], ['arvore', 124, 230], ['arvore', 182, 206], ['arvore', 354, 359], ['arvore', 507, 191], ['arvore', 896, 402], ['arvore', 107, 468], ['arvore', 844, 187],
    ['pinheiro', 433, 215], ['pinheiro', 362, 488], ['pinheiro', 310, 479], ['pinheiro', 381, 225], ['pinheiro', 84, 348], ['pinheiro', 705, 495], ['pinheiro', 151, 478], ['pinheiro', 896, 270],
    ['pedra_grande', 423, 485], ['pedra_grande', 817, 465], ['pedra_grande', 255, 479],
    ['arbusto', 890, 496], ['arbusto', 240, 403], ['arbusto', 600, 435], ['arbusto', 502, 489], ['arbusto', 639, 482],
    ['pedra_pequena', 63, 235], ['pedra_pequena', 759, 449], ['pedra_pequena', 563, 492], ['pedra_pequena', 552, 426], ['pedra_pequena', 195, 470], ['pedra_pequena', 842, 270], ['pedra_pequena', 140, 306],
    ['galho', 646, 431], ['galho', 545, 172], ['galho', 777, 416], ['galho', 577, 461], ['galho', 415, 330],
    ['grama', 61, 488], ['grama', 337, 211], ['grama', 416, 404], ['grama', 843, 221], ['grama', 554, 273], ['grama', 843, 411], ['grama', 401, 359], ['grama', 206, 436],
  ],
  // Enfeites: [textura, x, y, caixa de colisão ou null]
  decor: [
    ['flor', 765, 480, null], ['flor', 238, 431, null], ['flor', 545, 223, null], ['flor', 271, 385, null], ['flor', 422, 432, null], ['flor', 859, 436, null], ['flor', 147, 350, null], ['flor', 420, 294, null],
  ],
  // Onde o coelho e o esquilo começam
  animals: [[792,193], [125,320]],
};
