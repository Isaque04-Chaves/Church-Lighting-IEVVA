# Implementação da marcação A/B

Operação: [guia de marcação](../wiki/marcacao-cena.md).

- Funções888/889 enviam iniciar/parar por comando e serial. A função 389 encerra a marcação pelo roteador.
- A função643 continua sendo o único escritor de Pan/Tilt. A extensão em `roteador.js` é uma máquina de estados sem esperas bloqueantes próprias: chegada suavizada, espera fixa de 1 s, corte único de dimmer, espera após pisca configurável (zero no backup restaurado), interpolação linear de16bits até B e retenção. O ciclo existente continua processando comandos de interrupção e indicadores.
- Bancos40/41 reutilizam o perfil interno de12canais, no universo interno2 (zero-based), endereços 268 e 188. Não usam saída física nem mudam endereços do universo DMX da igreja. Loopback ampliado para 280 canais.
- Índices0–7: A;8–15: B;16: chegada(s);17: percurso(s);18: sinal(décimos);19: espera após pisca(s);20: comando;21: serial;22: etapa;23: diagnóstico de cancelamento. A usa o endereço268. B, tempos, comando e etapa usam o banco do endereço188. Memórias nativas2360–2379 persistem no QXW. Indicador2382 usa somente Input, sem canais de saída.
- Quadro2350, terceira página do quadro500: A/B/tempos. Botões2380/2381 ficam em MOVIMENTOS. Web utiliza os mesmos widgets, sem armazenamento separado no navegador.
- A/B são snapshots na partida: editar durante uma sequência só afeta a próxima partida. Os quatro tempos são capturados na partida; a espera após pisca aceita0–120s e volta com o valor salvo. Não há mais controle de liberação. O percurso deve durar mais que a chegada; valores inválidos bloqueiam a execução.
- Pulso pelo CH6, CH7=0. A marcação assume brilho255, preservando os demais canais ópticos e CH5. No cancelamento por APAGAR durante o sinal, não restaura brilho antes do comando de apagar. Pulsos254/255 da sincronização de barras são reconhecidos como internos, evitando cancelar a marcação por seu próprio ajuste de brilho.
- A guarda vigente reverte somente os comandos explicitados em `../calibracao/extensao-marcacao-ab.json` e os dois novos bancos/tamanho do Loopback, antes de comparar com o checkpoint original. Nenhuma das80 memórias anteriores é normalizada ou sobrescrita.

Ao modificar `roteador.js`, execute `python "QLC Data/marcacao/atualizar-roteador.py"`, as guardas e auditoria, e regenere os pacotes. O utilitário compara o texto completo decodificado da extensão, aceitando sua divisão em vários Command pelo QLC+, e aborta se houver divergência. Não use geradores históricos da console.

Testes: `verificacao/validar-marcacao.cjs` (motor real em cópia Loopback) e `verificacao/validar-marcacao-web.py` (Chromium). Executar sequencialmente, pois ambos controlam a mesma instância de teste. O primeiro ensaio físico da marcação foi confirmado pelo operador em09/11/2026, referência730cf65; consulte `../calibracao/2026-11-09-marcacao-730cf65/README.md`. Novos ajustes exigem novo ensaio. A guarda e o utilitário aceitam agora a repartição dos Command; a guarda preserva o código completo e cada fixture por ID, sem sobrescrever checkpoints.
