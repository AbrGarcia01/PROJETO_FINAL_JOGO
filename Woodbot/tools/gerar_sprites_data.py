"""Gera public/js/core/sprites_data.js: tamanho, caixa opaca e máscara (células de 4 px) de cada sprite.
O gerador de mapa (core/mapgen.js) usa esses dados para saber o que fica escondido atrás do quê.
Só precisa rodar de novo se trocar as imagens. Requer Python 3 com Pillow e numpy:
    python tools/gerar_sprites_data.py
"""
import pathlib
import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ASSETS = RAIZ / 'public' / 'assets'
SAIDA = RAIZ / 'public' / 'js' / 'core' / 'sprites_data.js'
CELULA = 4
LIMIAR_ALFA = 20          # pixel com alfa acima disso conta como desenhado
MIN_PIXELS_CELULA = 1     # célula com qualquer pixel desenhado é "opaca" (conservador: nunca subestima o que cobre)

COM_MASCARA = ['arvore', 'pinheiro', 'pedra_grande', 'arbusto', 'grama', 'galho', 'pedra_pequena', 'flor', 'coelho', 'esquilo']
SO_CAIXA = ['heli_danif', 'heli_ok', 'rotor_danif', 'rotor_ok', 'base_danif', 'base_ok', 'bancada', 'robo_frente_idle']

def dados(nome, mascara):
    alfa = np.array(Image.open(ASSETS / f'{nome}.png').convert('RGBA'))[:, :, 3] > LIMIAR_ALFA
    h, w = alfa.shape
    ys, xs = np.where(alfa)
    d = {'w': w, 'h': h, 'x0': int(xs.min()), 'y0': int(ys.min()), 'x1': int(xs.max()) + 1, 'y1': int(ys.max()) + 1}
    if mascara:
        linhas = []
        for r in range(-(-h // CELULA)):
            linha = ''
            for c in range(-(-w // CELULA)):
                bloco = alfa[r * CELULA:(r + 1) * CELULA, c * CELULA:(c + 1) * CELULA]
                linha += '1' if bloco.sum() >= MIN_PIXELS_CELULA else '0'
            linhas.append(linha)
        d['cell'] = CELULA
        d['rows'] = linhas
    return d

saida = ['// GERADO por tools/gerar_sprites_data.py. Não edite à mão.',
         '// Para cada sprite: tamanho (w,h), caixa opaca (x0,y0,x1,y1) e máscara em células (rows, 1 = desenhado).',
         'const SPRITES = {']
for nome in COM_MASCARA + SO_CAIXA:
    d = dados(nome, nome in COM_MASCARA)
    campos = f"w: {d['w']}, h: {d['h']}, x0: {d['x0']}, y0: {d['y0']}, x1: {d['x1']}, y1: {d['y1']}"
    if 'rows' in d:
        linhas = ',\n      '.join(f"'{l}'" for l in d['rows'])
        saida.append(f"  {nome}: {{ {campos}, cell: {d['cell']},\n    rows: [\n      {linhas},\n    ] }},")
    else:
        saida.append(f"  {nome}: {{ {campos} }},")
saida.append('};\n')
SAIDA.write_text('\n'.join(saida), encoding='utf-8')
print('gerado:', SAIDA, f'({SAIDA.stat().st_size // 1024} KB)')
