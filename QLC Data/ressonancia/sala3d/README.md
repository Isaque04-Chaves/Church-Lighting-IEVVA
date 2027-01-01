# Salão 3D

Baixe [o simulador completo](salao.html) e abra no navegador. No celular, use **Ressonâncias** para trocar a composição, **Performance** para os acentos, TAP, níveis, paletas e fumaça, e **Câmera** para as vistas, luz geral e reprodução. Deslize dentro da aba para acessar ajustes adicionais. O botão ⛶ amplia o palco e libera os controles de zoom. Toque em ✕ para voltar.

Para gerar novamente, execute `python gerar.py salao.html` a partir desta pasta. A geração usa o HTML Performance local e obtém Three.js 0.160.0 via npm, com verificação do SHA-256. Para gerar offline, passe o pacote original como segundo argumento. Após mudanças no motor, atualize primeiro a prévia com `gerar-simulador.py`.

Abra o HTML baixado em navegador com WebGL 2 e JavaScript. A prévia abre em reprodução, sem rede ou DMX. Arraste para olhar, ajuste o zoom com os botões ou a roda e selecione Maquete para orbitar.

A origem é o centro do piso junto à parede da projeção. Y é a altura e Z cresce em direção ao fundo da plateia. Medidas confirmadas em metros: largura interna 14, profundidade do palco 4 e faixa livre 5. A primeira cadeira começa em Z = 9. A projeção de Frente do Altar usa o Tilt salvo de cada MOVE para centralizar a varredura na faixa livre. O comprimento de 25 m segue o monitor do projeto. O teto, a altura do palco e a projeção seguem estimativas dos vídeos. As fileiras, os instrumentos, as profundidades de montagem e os desenhos dos fachos são ilustrativos. A projeção dos MOVEs assume instalação vertical e não reproduz a fotometria ou o ajuste físico de cada aparelho.

## MOVEs

Em Câmera no celular, ou abaixo da imagem no computador, abra **MOVEs · Pan e Tilt**. Com o teste desligado, o painel mostra os canais do quadro simulado. Ative o teste para comparar as duas memórias com feixes brancos. Desative ou feche para retomar a composição em curso. A barra interpola os pares de canais, sem enviar comandos à mesa.

Cada eixo usa 256 × canal grosso + canal fino. Pan usa zero em 170/0 e a escala visual de 360° do monitor QLC+. O perfil local não declara o curso mecânico. Tilt usa uma curva cúbica monotônica por aparelho. Os pontos de referência são Teto (altura 4,59 m), Igreja (piso a 14 m), Frente do Altar (piso a 6,5 m) e vertical para baixo em 127/0. As distâncias de Teto e Igreja são hipóteses. A faixa de ±10 pontos percentuais de Tilt ao redor de Frente do Altar é ajustada a ±1,32 m de profundidade para manter margem para prisma e abertura. O simulador calcula o ângulo de elevação pela diferença de altura e distância horizontal e intercepta o raio com teto, paredes, palco ou piso. Não há leitura ao vivo nem modelo de inércia do motor.

Nas cenas de Culto, os quatro MOVEs convergem no eixo central do palco. Os alvos estimados ficam a 48 cm da borda frontal para Ministro e a 1,35 m para Púlpito. A correção local usa os pares Pan/Tilt da memória correspondente e também se aplica ao par central durante **Proteger ministração**, disponível em Performance. A proteção mantém os quatro COBs estáveis e posiciona os MOVEs 2 e 3 em Ministro. Os MOVEs laterais continuam na coreografia. Para visualizar os feixes, ajuste a ejeção de fumaça.

## Abertura e fumaça

Sem prisma, a semiabertura estimada é atan(0,085), cerca de 4,86°. No foco Teto, a inclinação do eixo soma ao ângulo até a junção entre teto e parede uma correção de atan(0,58513742 × 0,085). A parte do disco óptico abaixo desse corte corresponde a cerca de 15% da área, antes de considerar a perspectiva, a distribuição de brilho e eventuais obstáculos. Com prisma, cada ponta tem abertura própria.

As duas máquinas ficam no teto, nas extremidades, 1 m depois dos COBs em direção ao fundo. Ejeção representa diretamente a quantidade de fumaça simulada. Ventoinhas alteram o alcance da nuvem e a dispersão. Ao zerar a ejeção, a névoa desaparece imediatamente e a projeção nas superfícies permanece. O simulador não calcula o tempo de dissipação real.
