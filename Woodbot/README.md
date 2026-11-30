# WOODBOT

**Jogo 2D de aventura, exploração e sobrevivência desenvolvido com Phaser 3.**

Woodbot é um jogo desenvolvido em HTML5, CSS3 e JavaScript, utilizando o framework Phaser 3 para a construção da experiência 2D e Vite como servidor de desenvolvimento.

O jogador controla Woodbot, um pequeno robô de madeira e tecnologia que, após sofrer um acidente de helicóptero, fica preso em uma clareira isolada. Para escapar, será necessário explorar o ambiente, coletar recursos, fabricar ferramentas e construir as peças necessárias para reparar o helicóptero.

O mapa é gerado aleatoriamente a cada partida, enquanto os elementos principais — Woodbot, bancada de fabricação e helicóptero — permanecem em posições fixas.

<sub>**Versão atual:** 0.7.1 — Consulte o arquivo `CHANGELOG.md` para acompanhar o histórico de alterações.</sub>

---

## 1. Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| HTML5 | Estrutura principal do jogo |
| CSS3 | Estilização e apresentação |
| JavaScript | Lógica, mecânicas e sistemas |
| Phaser 3 | Framework de desenvolvimento 2D |
| Vite | Servidor de desenvolvimento |
| Python 3 | Geração de dados auxiliares dos sprites |

## 2. Como executar o projeto

### Requisitos

Antes de iniciar, é necessário ter instalado:

- [Node.js](https://nodejs.org/) versão 18 ou superior.
- NPM, incluído na instalação do Node.js.

### Instalação

Abra o terminal na pasta principal do projeto e execute:

```bash
npm install
```

Esse comando instala as dependências necessárias, incluindo Phaser e Vite, além de executar o processo de cópia do Phaser para a pasta `public/lib/`.

### Inicialização

Após concluir a instalação, execute:

```bash
npm run dev
```

O Vite iniciará o servidor de desenvolvimento. Acesse o endereço abaixo pelo navegador:

```text
http://localhost:5173
```

### Observações importantes

- A primeira instalação requer conexão com a internet para baixar as dependências.
- Após a instalação, o jogo pode funcionar sem internet, pois o Phaser fica disponível localmente em `public/lib/phaser.min.js`.
- Caso o arquivo local do Phaser não exista, o projeto tenta carregá-lo por CDN, sendo necessária conexão com a internet.
- Não execute o jogo diretamente pelo arquivo `index.html` (duplo clique), pois o navegador pode bloquear o carregamento de imagens e outros recursos. Utilize sempre `npm run dev`.

---

## 3. Jogabilidade e objetivo

O objetivo da primeira fase é reparar o helicóptero danificado e escapar da clareira.

Para isso, o jogador deverá:

1. Explorar o ambiente e localizar recursos.
2. Coletar materiais disponíveis no mapa.
3. Fabricar ferramentas e componentes utilizando a bancada.
4. Utilizar as ferramentas adequadas para obter determinados recursos.
5. Fabricar as peças necessárias para o helicóptero.
6. Instalar os componentes e preparar o veículo.
7. Ligar o motor e realizar a decolagem.

O progresso depende da exploração, do gerenciamento dos recursos e da fabricação dos componentes necessários.

## 4. Controles

### Movimentação e interação

| Tecla | Função |
|---|---|
| Setas ou WASD | Movimentar Woodbot |
| E | Interagir com objetos, coletar recursos, utilizar a bancada e reparar o helicóptero |
| I | Abrir o inventário e equipar ferramentas |
| Q | Alternar a ferramenta equipada |
| P ou Esc | Pausar o jogo |

### Bancada de fabricação

| Tecla | Função |
|---|---|
| ← / → | Alternar categorias |
| ↑ / ↓ | Selecionar itens |
| Enter | Fabricar o item selecionado |

### Helicóptero

Após concluir os reparos:

| Tecla | Função |
|---|---|
| F | Segurar para ligar o motor e pressionar para iniciar a decolagem |

O jogo também oferece suporte à navegação por mouse. Os menus permitem navegação pelas setas, confirmação com Enter e retorno com Esc.

---

## 5. Configurações e acessibilidade

O jogo possui um menu de configurações acessível pelo menu principal ou pela tela de pausa.

As opções disponíveis incluem:

- **Música:** controle da música de fundo.
- **Efeitos sonoros:** controle dos sons das ações e interações.
- **Silenciar tudo:** desativação geral do áudio.
- **Reduzir movimento:** opção para diminuir efeitos de movimentação.
- **Texto grande:** ampliação dos textos apresentados na interface.
- **Motor com um toque:** permite ligar o motor do helicóptero sem precisar manter a tecla F pressionada.

As configurações são salvas localmente no navegador.

Além disso, os avisos e informações apresentados durante o jogo possuem suporte à leitura por leitores de tela, contribuindo para a acessibilidade da experiência.

---

## 6. Estrutura de diretórios

O projeto está organizado em diretórios que separam os recursos visuais, sistemas principais, cenas e ferramentas auxiliares.

```text
WOODBOT/
│
├── index.html
│
├── public/
│   ├── assets/
│   │   └── Imagens e recursos visuais do jogo
│   │
│   ├── lib/
│   │   └── phaser.min.js
│   │
│   └── js/
│       ├── core/
│       │   ├── Dados e configurações
│       │   ├── mapgen.js
│       │   ├── Áudio
│       │   └── Botões e controles
│       │
│       ├── scenes/
│       │   ├── Menu
│       │   ├── Loading
│       │   ├── Jogo
│       │   ├── Pausa
│       │   ├── Configurações
│       │   └── Vitória
│       │
│       └── game/
│           └── Sistemas da cena principal
│               ├── Mundo
│               ├── HUD
│               ├── Bancada
│               └── Helicóptero
│
├── scripts/
│   ├── copy-phaser.js
│   └── test-mapgen.js
│
├── tools/
│   └── gerar_sprites_data.py
│
├── CHANGELOG.md
├── package.json
└── package-lock.json
```

### Descrição dos diretórios

- **public/assets:** armazena as imagens e os recursos visuais utilizados pelo jogo.
- **public/lib:** contém a biblioteca Phaser utilizada localmente.
- **public/js/core:** reúne os dados, configurações, geração de mapas, áudio e controles.
- **public/js/scenes:** contém as diferentes cenas e telas do jogo.
- **public/js/game:** concentra os sistemas responsáveis pelas mecânicas da partida.
- **scripts:** reúne scripts auxiliares de instalação e testes.
- **tools:** contém ferramentas utilizadas durante o desenvolvimento e processamento dos sprites.

---

## 7. Geração e atualização de sprites

O projeto utiliza um script em Python para gerar os dados auxiliares dos sprites, utilizados pelo sistema de geração do mapa.

Caso alguma imagem de objeto seja substituída ou modificada, será necessário atualizar esses dados antes de executar o jogo.

Execute:

```bash
python tools/gerar_sprites_data.py
```

### Dependências do script

- Python 3
- Pillow
- NumPy

O procedimento atualiza o arquivo:

```text
public/js/core/sprites_data.js
```

---

## 8. Versionamento e histórico

O projeto utiliza controle de versões para acompanhar as alterações realizadas durante o desenvolvimento.

A versão atual é a **0.7.1**.

O arquivo `CHANGELOG.md` contém o histórico completo das versões, incluindo correções, melhorias, alterações nas mecânicas e implementação de funcionalidades.

---

## 9. Publicação no GitHub

Para disponibilizar o projeto no GitHub, recomenda-se incluir os arquivos necessários para instalação e execução.

O arquivo `.gitignore` já está configurado para ignorar diretórios e arquivos gerados durante o desenvolvimento, como:

- `node_modules/`
- `dist/`

**Importante:** também deve ser enviado o arquivo:

```text
public/lib/phaser.min.js
```

Assim, quem baixar o repositório terá acesso à biblioteca Phaser localmente, sem depender do carregamento por CDN após a instalação.

### Envio do projeto

Caso o repositório já esteja configurado, os comandos básicos são:

```bash
git add .
git commit -m "Documentação e atualização do projeto Woodbot"
git push
```

---

## 10. Desenvolvimento futuro

A versão atual concentra-se na primeira fase de Woodbot, estabelecendo as mecânicas fundamentais de exploração, coleta de recursos, fabricação e reparo do helicóptero.

As próximas etapas poderão ampliar o universo do jogo por meio da criação de novas fases, expansão da história, novos ambientes e implementação de mecânicas adicionais.

Entre as possibilidades planejadas estão:

- Novas regiões e ambientes exploráveis.
- Expansão da narrativa e dos acontecimentos envolvendo Woodbot.
- Novas ferramentas, tecnologias e construções.
- Implementação de combate e inimigos.
- Sistema de defesa de estruturas inspirado em Tower Defense.
- Sequências de exploração e combate utilizando veículos.

Essas funcionalidades representam propostas de evolução do projeto e não fazem parte necessariamente da versão atual.

---

**Woodbot — Madeira e tecnologia em uma aventura de sobrevivência.**
