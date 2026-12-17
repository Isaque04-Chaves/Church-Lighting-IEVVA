# Roteador dos MOVEs

A função 643 lê os pedidos de posição, aplica Pan/Tilt dentro dos limites e atualiza o feedback da console. O banco interno 41 conserva os endereços dos pedidos de posição. O banco 42 publica o foco e os estados de cor, óptica e brilho.

Ao editar `roteador.js`, execute `python "QLC Data/marcacao/atualizar-roteador.py"`. Valide o projeto em uma cópia com Loopback e regenere o pacote de operação.
