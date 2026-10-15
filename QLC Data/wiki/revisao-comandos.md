> **Revisão posterior:** MOVEs removidos de todas as cenas e ritmos automáticos. Luz, brilho, pads e efeitos manuais juntos em MOVIMENTO. Sincronismos espelham somente Pan; Tilt igual. Âmbar W20, recepção W15 e pregação W6. Evidências: `evidencias/2026-10-14-diagnostico-moves/`. As notas anteriores abaixo são históricas.

# Revisão vigente — mapas oficiais de 14/10/2026

Perfis atualizados para PAR 10CH, estrobos 10CH, BEAMs 14CH e COBs 8CH; endereços físicos preservados. Fumaça conjunta corrigida: CH1 emissão, CH2 ventoinhas. Fade de cores 1,6 s; branco do âmbar reduzido para 53.

MOVEs iniciam em zero, eixos invertidos, centro real do joystick e três sincronismos: 1/4, 2/3, A 1/2 × B 3/4. Pan espelhado entre pares/grupos; Tilt igual. Posição e limites 0–100% no console do navegador. Interface nativa ajustada a 1540 × 850, com trilhos maiores.

**Pendências:** calibrar seis focos; conferir valores individuais de cores/gobos, fumaça e resposta física. CH6 dimmer foi confirmado pelo operador; CH7 foi corrigido pelo operador: 0/251–255 contínua, 1–250 estrobo. Reset CH14 não tem botão.

Resultados atuais em `evidencias/2026-10-14-mapas-oficiais/`. Testes em cópia sem saída física; resultados anteriores abaixo são históricos e não validam os novos mapas.

---

> **Cores/transições:** fade de 2,5 s, âmbar com branco, doze opções na coluna dos estrobos e pulsos contínuos. Novas evidências: `evidencias/2026-10-13-cores-transicoes/`. Ensaios físicos continuam pendentes.

> **MOVEs:** 1/4 e 2/3 agora espelham Pan de 16 bits, mantendo Tilt. Valores iniciais CH1–4: 85/85/230/50 nos quatro aparelhos. Os resultados anteriores de abertura e sincronização direta desses pares são históricos.

> **Revisão de sincronização:** cinco grupos restaurados, qualquer pad comanda os membros e INDEPENDENTES libera. Seis focos continuam pendentes de medição por escolha do operador. Evidências: `evidencias/2026-10-13-sincronizacao-moves/`.

> **Correção de 14/10/2026:** pads dos MOVEs usam perfil mapa16 v2, com identidade própria e QXF ao lado do projeto. Evita reutilização do perfil suspenso. Reproduzido e validado em cópia sem saída física; instalação no Windows ainda precisa ser conferida. Evidências: `evidencias/2026-10-14-pads-moves/`.

> **Estado vigente em 13/10/2026:** MOVEs reativados conforme imagem fornecida pelo operador. Endereços 201/221/241/261 mantidos; dimmer CH6, Pan/Tilt CH1–4 e nove ajustes manuais CH5/7–14. Faixas dos efeitos e abertura do shutter ainda não informadas; macros/reset sem comandos. Novas evidências: `evidencias/2026-10-13-moves-reativados/`.

> **Atualização de 13/10/2026:** o mapa provisório dos MOVEs foi revogado pelo operador. Comandos de intensidade, movimento, centralização e efeitos foram desvinculados; cenas e ritmos não atuam nesses aparelhos. Os resultados abaixo são históricos, anteriores à suspensão. A revisão atual consta em `evidencias/2026-10-13-moves-suspensos/validacao.json`.

# Revisão dos comandos e pendências — 12/10/2026

A console principal foi reorganizada para Full HD, com margens de 24 pixels, colunas alinhadas, cores de identificação e controles gerais nas mesmas posições. O celular permanece complementar; não determina o layout nativo. Os quatro prints e o manual foram atualizados.

## Resultado no software

Não foram encontrados botões com função inexistente, canais fora dos modos configurados ou sobreposição DMX. Os aparelhos, endereços, perfis, USB e vista 2D foram preservados. Os testes usam QLC+ 5.2.2 real em cópias sem saída física; não comprovam resposta dos aparelhos.

| Área | Verificação | Resultado |
| --- | --- | --- |
| Iluminação | 42 verificações, incluindo 35 ritmos, recuperação dos níveis, cenas, apagar e centralização | Passou |
| Fades e bordas | 9 verificações de transições, rampas, bordas e preservação entre cenas | Passou |
| MOVEs | 6 verificações de direção/dimmer e 11 dos nove ajustes manuais | Passou |
| Formatura / luz contínua | 9 verificações de cores RGB, direção preservada, parar ritmo e quatro botões LUZ CONTINUA | Passou |
| Fumaça | 9 verificações de barras conjuntas, zero, parada, retomada, emissão contínua e reconexão | Passou |
| Holyrics | 28 verificações do módulo com adaptação da API `h`, incluindo cenas no motor e ensaio de momentos | Passou; não é novo ensaio no Holyrics Windows |
| Web complementar | 16 layouts e testes de toque/conexão | Relatório na pasta de evidências |

As barras de fumaça controlam ambas as máquinas: zero desliga; 1–100% trabalha nas faixas registradas, ventoinhas 180–255 e emissão 40–100. A saída acompanha a porcentagem arredondada exibida: 0% envia zero. Os controladores aguardam registro do valor ao iniciar, evitando um pico no máximo. PARAR FUMACA e APAGAR LUZES interrompem emissão e devolvem sua barra a zero; ventoinhas são independentes. A emissão continua se o celular desconectar e precisa ser parada pela mesa ou após reconectar.

Também foram corrigidas indicações ambíguas: ACENDER dos MOVEs libera o dimmer, sem prometer cor branca; os COBs da formatura são apoio quente/frio, sem RGB. LUZ CONTINUA é um atalho para parar os ritmos e restaurar os níveis, sem mudar a cena escolhida.

Uma repetição do teste web falhou ao verificar a última mensagem e outra ao exigir novo envio quando o toque repetia o valor já ajustado. O teste agora aguarda botões Toggle livres, identifica a mensagem do widget exato e toca numa posição diferente do valor atual. As verificações de comando foram preservadas; a repetição e o teste das duas barras de fumaça constam no relatório. Isso não demonstrou defeito no motor.

## Pendências nos aparelhos

1. **Mapa dos MOVEs:** o modo atual de 16 canais segue a tabela ilustrativa solicitada, com dimmer no CH6. Antes disso o operador havia informado luz no CH5. Confirmar no aparelho a ordem efetiva e o modo selecionado; em especial, CH5 velocidade / CH6 dimmer / CH7 shutter. Os testes só confirmam os canais que o programa envia.
2. **Shutter, cores e efeitos dos MOVEs:** nove barras manuais funcionam no software, mas faltam as faixas reais e o valor de abertura do shutter. Não há presets nomeados de cores. Macros CH15 e reset CH16 continuam sem acionamento.
3. **ESTROBO 03:** permanece o relato de padrão quadriculado multicolor e ausência de resposta. No projeto ele está em A313, 15 canais, com o mesmo perfil dos outros três. Conferir modo/endereço, comparar resposta e testar cabeamento/posição na linha; não foi declarado corrigido.
4. **Focos e percursos:** os seis destinos CALIBRAR continuam vazios e bloqueados. Calibrar posições, inversões e limites dos MOVEs no local antes de habilitar.
5. **Fumaça:** confirmar aquecimento, resposta dos dois canais e velocidades/volume reais. As faixas vêm da configuração recebida; porcentagem do controle não é volume medido. Confirmar que as duas máquinas usam o mesmo mapa.
6. **PARs e estrobos:** conferir fisicamente cores, cinco funções de borda, sentido da velocidade e todos os ritmos. CAUDA mantém um piso de 20% do brilho ajustado no software; a percepção real depende dos aparelhos.
7. **COBs:** os equipamentos descritos são quente/frio, não RGB. Para azul/vermelho puro nesses pontos seria necessário equipamento compatível; os presets atuais usam os COBs como apoio.
8. **Ensaio no Windows:** instalar projeto, perfil MOV atualizado e operadores.js/css, conferir escala da tela e saída SL1000. Repetir operação e integração no PC da igreja. Telefone físico, Safari e Wi-Fi ficam em segundo plano nesta revisão.

## Arquivos e evidências

[Relatórios e scripts da revisão](evidencias/2026-10-12-console-fumaca-revisao/README.md) · [Operação da fumaça](fumaca.md) · [Guia impresso](impressao/manual-voluntarios-ievva.pdf)

A liberação dos recursos físicos deve ser registrada pelo responsável após o ensaio. Esta revisão não realizou commit nem push.
