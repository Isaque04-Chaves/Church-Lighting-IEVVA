# Salão 3D

Baixe [o simulador completo](salao.html) e abra no navegador. No celular, use **Ressonâncias** para trocar a composição, **Performance** para os acentos, TAP, níveis, paletas e fumaça, e **Câmera** para as vistas, luz geral e reprodução. Deslize dentro da aba para acessar ajustes adicionais. O botão ⛶ amplia o palco e libera os controles de zoom. Toque em ✕ para voltar.

Para gerar novamente, execute `python gerar.py salao.html` a partir desta pasta. A geração usa o HTML Performance local e obtém Three.js 0.160.0 via npm, com verificação do SHA-256. Para gerar offline, passe o pacote original como segundo argumento. Após mudanças no motor, atualize primeiro a prévia com `gerar-simulador.py`.

Abra o HTML baixado em navegador com WebGL 2 e JavaScript. A prévia abre em reprodução, sem rede ou DMX. Arraste para olhar, ajuste o zoom com os botões ou a roda e selecione Maquete para orbitar.

A origem é o centro do piso junto à parede da projeção. Y é a altura e Z cresce em direção ao fundo da plateia. Medidas confirmadas em metros: largura interna 14, profundidade do palco 4 e faixa livre 5. A primeira cadeira começa em Z = 9. A projeção de Frente do Altar usa o Tilt salvo de cada MOVE para centralizar a varredura na faixa livre. O comprimento de 25 m segue o monitor do projeto. O teto, a altura do palco e a projeção seguem estimativas dos vídeos. As fileiras, os instrumentos, as profundidades de montagem e os desenhos dos fachos são ilustrativos. A projeção dos MOVEs assume instalação vertical e não reproduz a fotometria ou o ajuste físico de cada aparelho.
