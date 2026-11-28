// Copia o Phaser instalado pelo npm para public/lib, para o jogo abrir sem internet.
// Roda sozinho depois do "npm install" (script postinstall). Se falhar, o jogo usa o CDN como reserva.
const fs = require('fs');
const path = require('path');

const origem = path.join(__dirname, '..', 'node_modules', 'phaser', 'dist', 'phaser.min.js');
const destino = path.join(__dirname, '..', 'public', 'lib', 'phaser.min.js');

try {
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(origem, destino);
  console.log('Phaser copiado para public/lib/phaser.min.js');
} catch (erro) {
  console.warn('Não foi possível copiar o Phaser (o jogo vai usar o CDN, com internet):', erro.message);
}
