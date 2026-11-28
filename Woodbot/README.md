# Woodbot

Jogo 2D de aventura feito em **HTML5, CSS3, JavaScript e Phaser 3**, com **Vite** como servidor de desenvolvimento.
Você controla o Woodbot: colete recursos na clareira, fabrique ferramentas e peças na bancada e conserte o helicóptero para escapar. O mapa é sorteado a cada partida (o Woodbot, a bancada e o helicóptero ficam sempre no mesmo lugar).

**Versão atual: 0.7.1** (histórico completo em `CHANGELOG.md`).

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org) 18 ou mais novo.

```bash
npm install     # instala o Vite e o Phaser, e copia o Phaser para public/lib
npm run dev     # abre o jogo em http://localhost:5173
```

- A primeira instalação precisa de internet. Depois dela o jogo roda **sem internet**, porque o Phaser fica em `public/lib/phaser.min.js`.
- Se esse arquivo não existir, o jogo tenta carregar o Phaser pelo CDN (com internet).
- O jogo não abre direto pelo `index.html` (duplo clique): o navegador bloqueia as imagens. Use sempre `npm run dev`.

Versão final para entrega:

```bash
npm run build      # gera a pasta dist/
npm run preview    # testa a versão gerada
```

## Testes

```bash
npm run test:map          # gerador de mapa: 1000 sementes + regras isoladas
node scripts/test-mapgen.js 5000   # mais sementes
```

Não precisam de navegador. Se você trocar alguma imagem de objeto, rode antes `python tools/gerar_sprites_data.py` (Python 3 com Pillow e numpy) para atualizar `public/js/core/sprites_data.js`.

## Controles

| Tecla | Ação |
|---|---|
| Setas ou WASD | Mover |
| E | Interagir (coletar, usar bancada, reparar, entrar no helicóptero) |
| I | Inventário (equipar ferramenta) |
| Q | Trocar de ferramenta |
| Bancada | ← → categoria, ↑ ↓ escolher, Enter fabricar |
| F | Helicóptero consertado: segurar para ligar o motor e apertar para decolar |
| P ou Esc | Pausar |

No menu: ↑ ↓ navegam, Enter confirma e Esc volta. Tudo também funciona com o mouse.

## Configurações e acessibilidade

Menu ou Pausa → **Configurações** (salvas no navegador): música, efeitos sonoros, silenciar tudo, reduzir movimento, texto grande e motor com um toque (sem segurar F).
Os avisos do jogo também são lidos por leitores de tela.

## Estrutura de pastas

```
index.html          página do jogo (carrega os scripts na ordem certa)
public/
  assets/           imagens
  lib/              Phaser (criado pelo npm install)
  js/core/          dados, mapa aleatório (mapgen.js), configurações, áudio e botões
  js/scenes/        cenas: menu, loading, jogo, pausa, configurações e vitória
  js/game/          sistemas da cena principal (mundo, HUD, bancada, helicóptero...)
scripts/            copy-phaser.js (roda depois do npm install) e test-mapgen.js
tools/              gerar_sprites_data.py (máscaras dos sprites para o gerador de mapa)
CHANGELOG.md        histórico de versões
```

## Enviar para o GitHub

O `.gitignore` já ignora `node_modules/` e `dist/`. Vale **enviar também** `public/lib/phaser.min.js`, assim quem baixar o projeto já tem o Phaser local.
