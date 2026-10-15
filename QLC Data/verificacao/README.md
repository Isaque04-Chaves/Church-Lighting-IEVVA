# Verificações do projeto vigente

Execute a partir da raiz do repositório. Referência: **QLC+ 5.2.2**. Os scripts antigos de migração e os testes em pastas de evidências registram revisões anteriores; não são a bateria vigente.

## Estrutura, perfis e pacote

Requer Python com lxml e Node.js 22 ou superior. Não abre o QLC+ nem emite DMX:

```text
python "QLC Data/verificacao/auditar-projeto.py" --saida /CAMINHO/estrutura.json
```

Para validar também pelo XSD oficial da mesma versão, acrescente `--xsd /CAMINHO/fixture.xsd`. A auditoria verifica IDs/referências, modos, canais, sobreposição, sintaxe dos scripts, perfis adjacentes e integridade/atualidade do pacote. Exige que os ritmos alterem somente CH1 do dimmer e que nenhuma cena escreva nos MOVEs. Validação XML não comprova operação física.

Após alterar o projeto ou perfis:

```text
python "QLC Data/gerar-pacote-operacao.py"
python integracoes/holyrics/preparar-teste.py
```

O primeiro gera o pacote de operação, com sete perfis, valida modos/tamanhos e inclui manifesto SHA-256. Sua geração é reproduzível: sem mudança no conteúdo, o ZIP mantém o mesmo hash. O segundo atualiza a cópia/ZIP do Holyrics sem USB, mantendo o Loopback interno necessário.

## Preparar uma instância de teste

Use um computador/ambiente sem aparelhos conectados. **Não execute os testes no servidor da mesa em operação.** Eles enviam comandos de movimento, efeitos e fumaça à instância indicada. A checagem do arquivo informado não comprova qual arquivo está carregado no servidor: confira o processo e a cópia aberta.

A cópia `integracoes/holyrics/teste-sem-dmx/ievva-teste-sem-dmx.qxw` tem somente Loopback interno no Universo 3. Abra essa cópia no QLC+ com os QXFs adjacentes, habilite o servidor web e confira a porta. Na nuvem, reinicie os processos necessários conforme as instruções do ambiente; um processo não é preservado por salvar os arquivos.

Instale a [apresentação web](../controle-web/README.md) no diretório web do QLC+. Para os testes de navegador, instale também Playwright e Chromium. Os auxiliares Python usam `/usr/bin/chromium`; ajuste esse caminho ao usar outra instalação de testes.

## Motor, MOVEs, fades e integração

Com a cópia sem saída física aberta, por exemplo na porta de teste 18776:

```text
node "QLC Data/verificacao/validar-moves-fades.cjs" integracoes/holyrics/teste-sem-dmx/ievva-teste-sem-dmx.qxw 18776 /CAMINHO/moves-fades.json
node integracoes/holyrics/validar.cjs --workspace integracoes/holyrics/teste-sem-dmx/ievva-teste-sem-dmx.qxw --port 18776 --saida /CAMINHO/holyrics
```

A primeira bateria testa quatro pads/centros, todos os membros dos três sincronismos, limites, CH5–13, ACENDER/APAGAR e quatro medições de fade. A segunda executa o módulo real com adaptação da API `h` e verifica cenários de falha, controle manual/automático, cenas e ensaio. Não é execução no Holyrics Windows.

## Cores e os 28 ritmos por quadros completos

A leitura preGM da API pode observar estados intermediários durante ritmos. Para medir preservação de cor, use ArtNet **exclusivamente em loopback**, com o receptor em `127.0.0.2:6454` e a interface do plugin em `127.0.0.1`:

```text
python "QLC Data/wiki/preparar-teste-loopback.py" --entrada "QLC Data/infraestrutura-iluminacao-igreja-univ1.qxw" --saida /PASTA-DE-TESTE/loopback.qxw
```

Copie os sete QXFs adjacentes para essa pasta. O auxiliar remove as conexões físicas, acrescenta ArtNet restrito a loopback e preserva entrada/saída Loopback do Universo 3. Abra essa cópia numa instância separada. Na porta de exemplo 18775:

```text
node "QLC Data/verificacao/validar-motor.cjs" /PASTA-DE-TESTE/loopback.qxw 18775 /CAMINHO/motor.json
node "QLC Data/verificacao/validar-motor.cjs" /PASTA-DE-TESTE/loopback.qxw 18775 /CAMINHO/niveis.json --niveis
```

A primeira bateria requer uma instância recém-aberta: confere abertura com posição limitada/feixes apagados, cenas, todas as cores, 28 ritmos, bordas e fumaça. A segunda confere níveis individuais/de grupo, GERAL e BLACKOUT. Execute uma bateria por vez em cada instância.

## Navegador

Com a cópia sem saída física e a apresentação instalada:

```text
python "QLC Data/controle-web/validar-controle.py" --workspace integracoes/holyrics/teste-sem-dmx/ievva-teste-sem-dmx.qxw --porta 18776 --saida /CAMINHO/web
python "QLC Data/verificacao/validar-reconexao-web.py" --workspace integracoes/holyrics/teste-sem-dmx/ievva-teste-sem-dmx.qxw --porta 18776 --saida /CAMINHO/reconexao-web.json
```

São 16 layouts, toque/conexão e uma regressão de reconexão com carregamento atrasado, projeto antigo incompatível, campos numéricos e centro do joystick. Rode sequencialmente: a seleção de página é compartilhada com a console do QLC+.

[Resultados da revisão de 15/10/2026](../wiki/evidencias/2026-10-15-revisao-geral/README.md) · [Pendências físicas](../wiki/revisao-comandos.md).

## Percentuais na console nativa

```text
node "QLC Data/verificacao/validar-percentuais-nativos.cjs" integracoes/holyrics/teste-sem-dmx/ievva-teste-sem-dmx.qxw 18776 /CAMINHO/percentuais.json
```

Confere leitura 0/50/100%, os três sincronismos por todos os pads participantes, recuperação e ausência de alterações físicas ao mexer nos indicadores. Usa exclusivamente uma cópia sem saída física.

## Limites compartilhados entre desktop e web

Logo após abrir uma cópia nova sem saída física, antes de outras baterias:

```text
node "QLC Data/verificacao/validar-limites-moves.cjs" integracoes/holyrics/teste-sem-dmx/ievva-teste-sem-dmx.qxw 18776 /CAMINHO/limites-motor.json
python "QLC Data/verificacao/validar-limites-web.py" --workspace integracoes/holyrics/teste-sem-dmx/ievva-teste-sem-dmx.qxw --porta 18776 --saida /CAMINHO/limites-web.json
```

Confere padrões 40–60/20–50, posição inicial dentro da faixa, página nativa LIMITES, extremos por aparelho, pares inválidos, seguidores e sincronização com os campos/alças web. Controles 600–615 agora armazenam porcentagens inteiras 0–100. Os testes de curso completo MOVEs/fades e percentuais abrem explicitamente os limites 0–100 e restauram os padrões ao sair. A regressão de limites requer uma instância recém-aberta; testes não devem concorrer na mesma instância.
