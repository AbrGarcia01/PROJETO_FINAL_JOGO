# Woodbot — Histórico de versões (changelog)

**Versão atual: 0.7.1**: Reiniciar sorteia mapa novo.

Como ler este arquivo:
- Cada versão lista o que foi **adicionado**, **alterado** e **corrigido**, e os arquivos principais envolvidos.
- Stack: HTML5, CSS3, JavaScript e Phaser 3 (local em `public/lib`, com CDN como reserva), executado com Vite (`npm install` e `npm run dev`).
- Estrutura de pastas atual: `public/js/core` (dados, configurações, áudio, interface), `public/js/scenes` (cenas), `public/js/game` (sistemas da cena principal) e `public/assets` (imagens).

---

## 0.7.1: Reiniciar sorteia um mapa novo

### Alterado
- **REINICIAR (pausa) agora sorteia um mapa novo**, com semente nova e conferida. Na 0.7.0 ele repetia o mesmo mapa. JOGAR já sorteava uma semente nova a cada partida; agora todo início e todo reinício de jogo têm mapa diferente. A semente só se repete se o jogo for reiniciado com o mesmo número.
- O número do mapa continua aparecendo na pausa, para identificar um mapa (ex.: ao relatar um problema).
- Versão `0.7.1` no menu e no `package.json`.

---

## 0.7.0: mapa aleatório

### Adicionado
- **Mapa sorteado a cada partida** (`core/mapgen.js`, sem dependência do Phaser). O Woodbot, a bancada e o helicóptero continuam fixos; todo o resto é sorteado dentro destas faixas (valores de hoje + sorteio):

  | Objeto | Antes | Regra | Agora no mapa |
  |---|---|---|---|
  | Árvore (exige machado) | 6 | +1 a +3 | 7 a 9 |
  | Pedra grande (exige picareta) | 2 | +1 a +3 | 3 a 5 |
  | Pinheiro (resina) | 4 | +3 a +5 | 7 a 9 |
  | Mato (`grama`) | 6 | vale 1 (era 2) e +2 a +4 | 8 a 10 |
  | Arbusto | 2 | +1 a +3 | 3 a 5 |

  Galhos (5) e pedras pequenas (7) mantêm a quantidade e só mudam de lugar. As 8 flores também são sorteadas.
- **Regra de quantidade** (ponto 5): o que existe no mapa precisa ser >= o que as receitas pedem + 3 (madeira 15, pedra 12, fibra 15, resina 9). Uma combinação abaixo disso (ex.: 8 matos e 3 arbustos = 14 de fibra) é sorteada de novo. As quantidades são as do mapa, não as coletadas.
- **Sem conflito com os fixos**: nenhum objeto toca o Woodbot, a bancada, o helicóptero, a hélice nem a base dele (zonas medidas pelos sprites reais, com margem).
- **Espaçamento / nada escondido**: folga mínima entre as bases dos objetos e, medindo pelos pixels desenhados (máscaras em `sprites_data.js`), cada objeto grande fica pelo menos 76% visível, cada pequeno pelo menos 94%, e a base/tronco nunca é coberta. Quem tem y maior é desenhado na frente, como no jogo.
- **Área válida**: abaixo do HUD e acima do mato da frente (pé do objeto até y 496).
- **Caminho livre**: o Woodbot (corpo 18x12, 4 direções) precisa conseguir chegar perto de todos os objetos, da bancada e do helicóptero, usando o mesmo alcance de interação do jogo (34 px).
- **Loading só libera depois que o mapa passa na conferência**: a tela sorteia e confere o mapa ("Gerando o mapa...") e só então a barra anda. O jogo usa exatamente o mapa conferido.
- **Semente**: cada mapa tem um número (aparece na pausa: "Fase 1 • mapa 123456"). **JOGAR** sorteia um mapa novo; **REINICIAR** repete o mesmo. A semente também vai servir para os slots de salvamento (0.8.0).
- **Mapa reserva** (`LAYOUT` em `data.js`): um mapa sorteado e conferido, usado só se o sorteio falhar (não aconteceu em nenhum teste).
- Coelho e esquilo também começam em lugares livres.
- **Testes** (`npm run test:map`): confere a tabela de sprites contra as imagens, o mapa reserva, cada regra em cenários controlados e N sementes (quantidades, conferência final, determinismo, tempo).
- `tools/gerar_sprites_data.py`: gera `sprites_data.js` a partir das imagens (só precisa rodar se trocar os sprites).

### Alterado
- Mato (`grama`) vale **1** de fibra (era 2).
- `LAYOUT` virou o mapa reserva; as posições fixas ficam em `FIXED` e as regras do sorteio em `MAP_RULES` (`core/data.js`).
- Versão **0.7.0** no menu e no `package.json`.

### Medido (testes)
- 1500 sementes: 0 caíram no mapa reserva, 0 reprovaram na conferência final, ~35 ms por mapa (mediana de 2 tentativas, máximo 13).
- Conferência independente pelos pixels reais dos PNGs em 300 mapas: pior visibilidade 76% (grandes) e 95% (pequenos), faixa da base coberta no máximo 1,2% e zero pixels sobre os objetos fixos.
- A distribuição não é uniforme dentro das faixas: mapas muito cheios são mais difíceis de encaixar sem esconder nada. Ex.: árvores 7: 48%, 8: 32%, 9: 19%; pinheiros 7: 47%, 8: 34%, 9: 19%; pedras grandes 3, 4 e 5 em ~1/3 cada. Todas as quantidades da faixa acontecem.

### Não feito nesta versão
- **Agrupar o estado do jogo** (inventário, fabricados, instalados, ferramenta...) num objeto só: fica para a 0.7.2, por ser uma mudança que passa por todos os sistemas.
- Os resultados acima vêm de testes automáticos e de uma simulação do Phaser; o jogo em si ainda precisa ser testado no navegador.

---

## 0.6.1: correções e ajustes do menu

### Adicionado
- **Phaser local**: `phaser` entrou como dependência no `package.json` e o `scripts/copy-phaser.js` copia o arquivo para `public/lib/phaser.min.js` depois do `npm install`. O jogo abre sem internet. Se o arquivo não existir, o `index.html` tenta o CDN e, se também falhar, mostra uma mensagem na tela.
- **README.md** com como rodar, controles, estrutura de pastas e envio para o GitHub.
- **Versão no menu** (canto superior direito), lida da constante `VERSION` em `core/data.js`.
- **Fase 2 "em desenvolvimento"**: o cartão mostra o moinho e a cabana das referências (`fase2_moinho.png` e `fase2_cabana.png`, recortados sem fundo), esmaecidos, com a faixa "EM DESENVOLVIMENTO". Clicar nele toca o som de erro e o leitor de tela avisa.

### Alterado
- **JOGAR abre a seleção de fase** (Fase 1 e Fase 2). O botão **FASES** saiu do menu principal, que ficou com JOGAR, COMO JOGAR e CONFIGURAÇÕES, reespaçados.
- `package.json`: versão `0.6.1` (estava `1.0.0`).

### Corrigido
- **Mato da frente cobrindo o Woodbot** na borda de baixo: `BOUNDS.y2` 524 → 508, `ANIMAL_AREA.y2` 515 → 500, mato em `H + 30`, e uma grama (170) e uma flor (600) do mapa subiram de y 520 para 496.
- **Botão CONFIGURAÇÕES maior que os demais** no menu e na pausa: ele tinha largura própria (300) e os outros usavam 260. Agora todos usam 300 (padrão do `ButtonList`); só os botões VOLTAR continuam menores (200).
- **Hélice parada na decolagem**: a animação partia da escala atual do rotor (entre 0,25 e 1) até 0,25, e quando já estava perto de 0,25 quase não aparecia movimento. Agora ela começa em 1 e vai a 0,25 (`from`/`to`).

### Observações
- Para ter o Phaser local é preciso rodar `npm install` uma vez com internet. O `package-lock.json` é atualizado por esse comando.

---

## 0.6.0: som, configurações e acessibilidade

### Adicionado
- **Áudio por código (`core/audio.js`, objeto `Sfx`)**: nenhum arquivo de som é necessário. Reaproveita o contexto de áudio do Phaser, que libera o som no primeiro clique ou tecla.
  - **23 efeitos sonoros**:
    - Interface: mover, confirmar, voltar, abrir, fechar, pausar, erro, equipar.
    - Mundo: passo e bicho (animal fugindo).
    - Coleta (um por tipo de objeto): cortar, quebrar, galho, pedrinha, fibra, resina, esgotar.
    - Bancada e helicóptero: fabricar, instalar, consertado, porta, pronto, vitória.
  - **Motor do helicóptero**: som contínuo que acompanha a carga (frequência, filtro e batida das pás mudam de 0 a 100%). Ele é silenciado durante a pausa e muda no momento da decolagem.
  - **Música de fundo**: ambiente gerado por código, com notas da escala pentatônica de Dó. Toca no menu e no jogo.
  - Proteções: o mesmo som não dispara duas vezes no mesmo instante, e um erro de som nunca derruba o jogo.
- **Configurações salvas no navegador (`core/settings.js`)**, chave `woodbot.settings.v1` no `localStorage`. Se o navegador bloquear o armazenamento, o jogo segue com os valores padrão.
- **Tela de Configurações (`scenes/SettingsScene.js`)**, aberta pelo Menu e pelo Pause (por cima da cena de origem, que fica pausada). Opções:
  - Música (0 a 100%) e Efeitos sonoros (0 a 100%).
  - Silenciar tudo.
  - Reduzir movimento.
  - Texto grande.
  - Motor com um toque.
  - Funciona por teclado e por mouse.
- **Sons ligados às ações do jogo**:
  - Menus: navegação e confirmação em todos os botões.
  - Bancada e inventário: navegação, abrir e fechar, fabricar, equipar e erros (sem recursos, item já fabricado, ferramenta que ainda não existe).
  - Coleta: cada objeto tem seu som no campo `sfx` de `NODES`. Árvore e pedra grande ainda soltam o som de "esgotar" (cair ou desmoronar) logo depois do corte.
  - Passos a cada 280 ms enquanto anda e som dos animais ao fugir (no máximo a cada 700 ms).
  - Pausa, retorno da pausa, instalar peça, helicóptero consertado, entrar (porta), motor pronto e vitória.
- **Acessibilidade**:
  - **Reduzir movimento**: sem tremor de câmera (reparo e decolagem), sem tremor do helicóptero, rotor parado na decolagem e sem texto piscando (motor e loading). Já nasce ligado se o sistema operacional pedir (`prefers-reduced-motion`).
  - **Texto grande**: textos criados durante o jogo ficam 25% maiores (avisos, dica de interação, aviso de coleta, dica de controles e texto do motor). A função `fontPx()` aplica o tamanho, e `applySettings()` reaplica ao voltar da pausa.
  - **Motor com um toque**: um toque em F inicia a carga automaticamente, sem precisar segurar. Soltar a tecla no modo normal continua reduzindo a barra devagar.
  - **Leitor de tela**: avisos do jogo, coletas ("+1 Madeira, total N"), dica de interação, motor pronto e vitória são repetidos numa região `aria-live` do HTML (`#sr-live`, objeto `Announce`). O `index.html` ganhou texto de apoio com os controles e aviso `noscript`.
  - Toda informação sonora já tem equivalente visual: avisos na tela, "+1 recurso", barra de carga do motor.

### Alterado
- `core/data.js`: cada objeto coletável de `NODES` ganhou o campo `sfx`.
- `core/ui.js`: botões tocam som ao navegar e ao confirmar (método `go`).
- Menu: novo botão **CONFIGURAÇÕES**. Pause: painel maior (380×360) com 4 botões (Continuar, Reiniciar, Configurações, Menu).
- `scenes/` Menu, Pause, Load, Win e Game: sons, música, botão de configurações e verificação de "reduzir movimento".
- `game/` world, hud, animals, interaction, inventory, crafting e helicopter: sons nas ações e textos com `fontPx`.
- `main.js`: registra a `SettingsScene`. `index.html` e `style.css`: scripts novos e classe `.sr-only`.

### Observações e pendências conhecidas
- **Só há uma música** (a ambiente). A meta de ao menos 2 músicas continua aberta.
- Itens do Bloco B ainda não feitos: alto contraste, legendas de sons, dicas de objetivo, tela cheia e remapeamento de teclas.
- "Texto grande" afeta apenas os textos dinâmicos do jogo, não os menus e painéis.
- O leitor de tela foi incluído, embora tenha sido excluído do pedido original de acessibilidade. Não atrapalha o jogo.
- O defeito do mato frontal que cobre o Woodbot na borda de baixo (ver 0.5.6) **continua presente**.

---

## 0.5.6 — Parede da clareira por imagens

### Adicionado
- Parede feita com tiles de imagem: topo (`parede_1` a `parede_4`), laterais esquerda e direita (`parede_lat_esq_*`, `parede_lat_dir_*`) e mato frontal (`mato_1` a `mato_4`). Os tiles são montados em sequência, com variação sorteada e espelhamento, e com sombra do paredão sobre o chão.
- Novos limites da área jogável (`BOUNDS`: x de 40 a 920, topo em 126) e da área dos animais (`ANIMAL_AREA`).
- Imagens de referência da fase 2 organizadas no projeto (pasta `fase2/referencias`) e referências da fase 1.

### Alterado
- A parede desenhada por código, da 0.5.0, foi substituída pela parede de imagens.

### Problema conhecido (aberto)
- Com o limite de baixo em `y2: 524` e o mato frontal posicionado em `H + 14`, o mato (que fica na frente do jogador) **cobre o Woodbot quando ele encosta na borda inferior**: só a cabeça aparece.
- Correção já preparada (arquivo de correção da parede): `y2` para 508, `ANIMAL_AREA.y2` para 500, mato em `H + 30` e duas posições do mapa (uma grama e uma flor) movidas para cima.

---

## 0.5.5 — Woodbot animado

### Adicionado
- Frames do Woodbot nas 4 direções (frente, direita, costas, esquerda): **parado, andando e acenando**. Em frente e costas, a pose de andar também é espelhada para alternar os passos.
- Animação de andar: alterna pose de passo e pose parada a cada 140 ms (`ROBO_FRAMES`).
- Depois de 6 s parado, o Woodbot **acena por 1 s** e repete.
- Todos os frames têm o mesmo tamanho de célula (46×56) e estão alinhados pelo centro da cabeça e pelos pés, para o robô não "pular" de lado ao trocar de quadro.

### Alterado
- O balanço do sprite foi removido, e a área de colisão foi recalculada para o novo tamanho.
- O menu passou a usar o novo Woodbot.
- A linha "Run" da folha de sprites não foi usada (o jogo não tem corrida).

---

## 0.5.4 — Chão sem emendas

### Corrigido
- O chão repetido (tile) mostrava **linhas separando os blocos**, porque a imagem original era mais escura nas bordas.

### Alterado
- O chão agora é **uma imagem única de 960×540** (`chao.png`), montada com recortes aleatórios e espelhados da grama original, com as bordas misturadas e a cor uniformizada. Não há mais repetição nem emendas.

---

## 0.5.3 — Primeira parte da integração das novas imagens

### Adicionado
- **Árvore cortada (toco)**: quando uma árvore esgota, troca pela imagem do toco.
- **Pedra grande quebrada**: troca pela imagem dos pedaços, e o jogador passa a poder atravessá-la (a colisão é desligada).
- **Logo** do jogo no menu, no lugar do título em texto (botões e a tela "Como jogar" reposicionados).
- Ícones de engrenagem, som, mudo, música e salvar, e a moldura de painel, carregados para uso futuro.
- `NODES` ganhou os campos `esgotado` (imagem do objeto esgotado) e `livre` (deixa de bloquear).

### Observações
- O pinheiro continua apenas escurecido ao esgotar (não há imagem própria).

---

## 0.5.2 — Reorganização do código

### Alterado
- O `GameScene.js`, com 625 linhas e 44 métodos, foi dividido **sem mudar o comportamento**: o núcleo (`scenes/GameScene.js`, 105 linhas, ciclo de vida e movimento) e sete módulos em `game/`, anexados à classe:
  - `world.js`: chão, parede, objetos e jogador.
  - `animals.js`: animais.
  - `hud.js`: interface fixa e mensagens.
  - `inventory.js`: inventário.
  - `crafting.js`: bancada.
  - `interaction.js`: coleta e objeto mais próximo.
  - `helicopter.js`: reparo, motor e decolagem.
- Pastas reorganizadas em `core/`, `scenes/` e `game/`. A ordem dos scripts no `index.html` passou a importar: os módulos de `game/` vêm depois de `scenes/GameScene.js`.
- Conferência feita por script: os 44 métodos continuam presentes e idênticos.

---

## 0.5.1 — Correções do helicóptero

### Corrigido
- **Fragmento laranja ao lado da cauda**: um pedaço do rotor entrava no recorte do corpo. Cada peça passou a ser isolada separadamente.
- **Montagem desalinhada**: o ponto do mastro do rotor e o topo da cabine foram medidos e o encaixe refeito, nos dois estados (danificado e consertado).
- **Helicóptero fora do centro da grama**: a base de grama estava deslocada para a direita, e foi centralizada.
- **Pedra escondida atrás do helicóptero**: uma pedra solta ficava atrás do corpo, e foi reposicionada.

---

## 0.5.0: motor, loading, animais e parede

### Adicionado
- **Mecânica do motor**:
  - Com os 3 componentes instalados, o helicóptero troca para a versão consertada e aparece "Entrar" (tecla E).
  - Dentro dele, **segurar F** carrega uma barra (cerca de 2,5 s); soltar reduz devagar. As hélices giram mais rápido conforme a carga sobe, com leve tremor.
  - Com a barra cheia aparece "Aperte [F] para decolar", e F inicia a decolagem até a tela de vitória.
- **Tela de loading**: ilustração da história com barra de carregamento (cerca de 1,8 s) e confirmação por Enter, clique ou espaço.
- **Animais se afastam** do Woodbot quando ele chega perto, e escapam de lado se estiverem encurralados.
- **Parede da clareira** desenhada por código (paredão de pedra no topo e laterais, vegetação), com limites para o jogador e os animais.
- **Helicóptero em partes**: corpo (danificado e consertado), rotor e base de grama. O giro do rotor é simulado achatando e esticando o sprite.
- Ícones novos de machado, picareta, corda e hélice.

### Alterado
- A decolagem automática da versão anterior foi substituída pela sequência de motor.

---

## 0.4.0 — Ferramentas, inventário e nova coleta

### Adicionado
- **Ferramentas**: machado (árvores) e picareta (pedra grande), além das mãos.
- **Receitas novas**:
  - Corda: 2 fibra + 1 resina (pode ser fabricada várias vezes).
  - Machado: 3 madeira + 3 pedra + 2 cordas.
  - Picareta: 4 pedra + 2 madeira + 2 cordas.
- **Bancada com categorias** Todos, Utilitário e Reparo: ←/→ trocam de aba, ↑/↓ escolhem e Enter fabrica.
- **Inventário interativo** (tecla I): ferramentas e materiais (inclui a corda). Equipa-se com ←/→ + Enter ou por clique. A tecla Q alterna ferramentas, e a ferramenta equipada aparece no HUD.
- **Galho**: coletável, vale 1 madeira.
- Prompts "Requer machado" e "Requer picareta" (ou "equipe o ...") quando falta a ferramenta.

### Alterado
- **Regras de coleta**: pedras soltas, galho, fibra e arbusto dão 1 ou 2 unidades e **somem**; árvores e pedra grande dão 3 e **ficam inativas** (escurecidas). O pinheiro (resina) não exige ferramenta.
- **Mapa**: os recursos pequenos somam o mínimo para 1 machado e 1 picareta (5 galhos, 7 pedras soltas, fibra e resina de sobra). Árvores e pedras grandes cobrem o resto.
- HUD com espaço para a ferramenta equipada; botão de pausa reposicionado.

### Observações
- Como o mínimo é exato, gastar madeira ou pedra nas peças de reparo antes das ferramentas pode impedir de fabricá-las. O Reiniciar do menu de pausa resolve.
- Machado, picareta, corda e galho começaram com imagens provisórias.

---

## 0.3.0 — Menu completo e pausa

### Adicionado
- **Menu inicial** com Jogar, Fases (cartão da Fase 1 e uma Fase 2 bloqueada, "Em breve") e Como jogar. Navegação por teclado (↑/↓ e Enter) e mouse, com Esc para voltar.
- **Pausa** por P, Esc ou botão no HUD. O jogo congela por completo, com o menu Continuar, Reiniciar e Menu. P ou Esc também continuam o jogo.
- Componente de botões reutilizável (`core/ui.js`, `ButtonList`).
- A cena do jogo passou a receber o número da fase.

### Corrigido
- Ao voltar da pausa, as teclas são reiniciadas, para o robô não continuar andando sozinho.

---

## 0.2.0 — Vite e ajustes da bancada e das árvores

### Adicionado
- Projeto com **Vite**: `package.json`, `npm install` e `npm run dev`. Os scripts e imagens foram para `public/`, para o `npm run build` também funcionar.

### Alterado
- **Bancada pelo teclado**: ↑/↓ escolhem a receita (destacada), Enter fabrica e E ou Esc fecham.

### Corrigido
- A dica da bancada ("Clique ou tecle...") **sobrepunha a última receita**. O painel ficou maior e a dica foi reposicionada.
- As árvores e pinheiros do limite do mapa eram só enfeite e **não podiam ser coletados**. Passaram a ser coletáveis.

---

## 0.1.0 — Primeira versão jogável

### Adicionado
- Jogo 2D em Phaser 3, de 960×540, com escala que se ajusta à janela. Cenas de menu, jogo e vitória.
- Imagens recortadas da folha de sprites (24 arquivos individuais), redimensionadas para o jogo.
- **Movimentação** em quatro direções (setas ou WASD), com sprite por direção e ordenação por profundidade (o robô passa na frente ou atrás dos objetos).
- **Colisões** com árvores, pedras, arbustos, bancada e helicóptero.
- **Coleta** com a tecla E: madeira (árvores), pedra, fibra (grama e arbustos) e resina (pinheiros), com quantidade limitada por objeto.
- **HUD**: inventário com os 4 recursos, objetivo "Conserte o helicóptero!" com contador e mensagens na tela.
- **Bancada** com as 3 peças do reparo, escolhidas pelas teclas 1 a 3:
  - Hélice improvisada: 3 madeira + 2 fibra.
  - Suporte de madeira: 4 madeira + 2 pedra.
  - Adesivo natural: 2 resina + 2 fibra.
- **Reparo**: instalar as peças no helicóptero. Com as 3 instaladas, ele decolava direto para a tela de vitória.
- **Animais** decorativos: coelho e esquilo pulando e pássaro cruzando o céu.
- Tela de vitória com o painel "Vitória!" e volta ao menu.

---

## Próximas versões (planejado)

Decisão: **peso do helicóptero** e **slots de salvamento** ficam fora, porque o jogo já roda bem sem eles. Sem salvamento, agrupar o estado do jogo deixa de ser necessário. Fazer só se sobrar tempo.

| Versão | Conteúdo |
|---|---|
| 0.8.0 | Resto do Bloco B: segunda música, alto contraste, legendas de sons, dicas de objetivo e tela cheia (remapear teclas: a confirmar). |
| 1.0.0 | Fechamento: empacotamento, README e changelog finais. |
| Opcional | Estado do jogo agrupado e padronização dos nomes (identificadores em inglês; textos e comentários em português). |

Fase 2 (bateria do helicóptero, posto de controle e monstros): escopo ainda a decidir.
