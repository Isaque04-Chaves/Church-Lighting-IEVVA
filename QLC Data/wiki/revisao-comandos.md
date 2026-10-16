# Revisão vigente — cenas editáveis e ritmos

- **MOVEs:** EFEITOS, POSICOES e CENAS na mesa; oito focos (Ministro, Igreja, Músicos, Púlpito, Centro do altar, Laterais, Teto e Fundo da igreja). Cada foco armazena Pan/Tilt de quatro aparelhos, em 0–100%. Sem limites de percurso. Editar não move; chamar aplica somente posição e libera sincronismos. Ctrl+S grava no QXW. A web permite digitação dos mesmos valores.
- **Referência inicial:** todos os focos em Pan 50%/Tilt 40%, sem apontamento físico presumido; configurar no local. Abertura com feixes apagados, sem chamar foco.
- **Persistência:** testados edição de 64 valores, Ctrl+S, fechamento, reabertura e chamada de foco usando os dados salvos. O controlador interno passa de 47 para 111 canais; apenas o perfil virtual muda. Atualizar pacote completo e quatro arquivos web.
- **Ritmos:** supervisores permanecem ativos até parada do operador e reiniciam sequenciadores interrompidos. Retirada a dependência de verificar o início do chaser após apenas 80 ms. A falha exata relatada na igreja não se reproduziu na nuvem; a correção elimina essa fragilidade de inicialização. Os 28 ritmos foram medidos no motor com recuperação de brilho e cores preservadas.

[Resultados e limites dos testes](evidencias/2026-10-15-cenas-editaveis/README.md).

Pendências físicas: configurar os oito focos no local, conferir percurso sem limites, resposta dos ritmos na mesa Windows/SL1000 e as funções de cor/gobos/fumaça ainda não medidas. Os ensaios na nuvem não comprovam os aparelhos.

---

## Revisão anterior (substituída onde houver conflito)

> **Atualização posterior:** a Virtual Console nativa também exibe PAN ENVIADO / TILT ENVIADO (0–100%) abaixo de cada pad. Leituras dos comandos DMX de 16 bits, arredondadas para porcentagem inteira e sem atuação nos aparelhos. Os campos editáveis permanecem no navegador. [Evidências](evidencias/2026-10-15-percentuais-nativos/README.md). Contagem atual: 855 funções e 233 widgets; a revisão abaixo descreve a varredura anterior.

## Limites no desktop — 15/10/2026

**MOVIMENTO → AJUSTES DOS MOVEs → LIMITES** oferece mínimo/máximo Pan e Tilt por aparelho, de 0 a 100%. Os quatro iniciam com **Pan 40–60%, Tilt 20–50%**. Os valores são compartilhados com a web; os limites valem também para seguidores, preservando espelho somente no Pan. Abertura em Pan 50%/Tilt 40% no pad, feixes apagados. Leituras ENVIADO mostram DMX após inversão. EFEITOS mantém os nove ajustes CH5–13.

[Verificações desta alteração](evidencias/2026-10-15-limites-desktop/README.md). Total atual: 855 funções e 241 widgets. Os resultados históricos abaixo identificam as revisões anteriores.


# Revisão dos comandos e pendências — 15/10/2026

Referência: **QLC+ 5.2.2**, projeto `infraestrutura-iluminacao-igreja-univ1.qxw`, quatro telas e mapas oficiais. Esta página descreve o estado vigente; resultados de revisões anteriores estão nas respectivas pastas de evidências e no histórico Git.

## Correções desta revisão

- **Ritmos dos COBs:** as máscaras ainda escreviam em CH3/CH4 do mapa anterior e mudavam os brancos durante o ritmo. Foram corrigidas 632 atribuições, em 158 cenas de máscara, para controlar somente CH1. O defeito foi reproduzido em quadros DMX completos; a bateria dos 28 ritmos passou após a correção.
- **Reconexão web:** controles permanecem bloqueados até receber e conferir novamente o projeto. Um arquivo antigo com as mesmas quatro abas é rejeitado quando faltam os controles internos atuais. O aviso acompanha carregamento, perda de conexão e recuperação.
- **Instalação/documentação:** guia web agora inclui `posicoes-moves.js`, além dos outros três arquivos. Foram retiradas instruções antigas de PARs individuais, cinco sincronismos e MOVEs sem dimmer. CH6 é dimmer, confirmado pelo operador.
- **Testes/manutenção:** auxiliar ArtNet preserva o Loopback interno dos MOVEs e fades. Validação Holyrics acompanha inversões, fades e isolamento manual atuais, com saída de relatório selecionável. Nova auditoria impede ritmos em canais de cor, referências quebradas e pacote desatualizado.
- **Distribuição:** pacote completo atualizado; geração valida os modos e tamanhos dos perfis. ZIP reproduzível e manifesto SHA-256 evitam diferenças sem mudança real.

Endereços, 34 aparelhos físicos, sete perfis, saída USB, vista 2D, geometrias e calibrações pendentes foram preservados.

## Verificação no software

| Área | Resultado desta revisão |
| --- | --- |
| Estrutura | 847 funções, 221 widgets, 94 scripts com sintaxe válida; sete perfis no XSD oficial; 332 canais físicos sem sobreposição |
| Cenas/cores/ritmos | 70 verificações: abertura, oito cenas de culto, duas formaturas, 24 comandos de cor, 28 ritmos, bordas e fumaça |
| Níveis | Sete verificações: aparelhos/grupos, GERAL, BLACKOUT e recuperação |
| MOVEs/fades | 24 verificações: quatro pads/centros, todos os membros dos três grupos, somente Pan espelhado, limites, nove ajustes CH5–13, ACENDER/APAGAR e fades reais |
| Holyrics | 28 verificações do módulo com adaptação da API `h`, incluindo sete cenas, falhas e ensaio completo; sem novo ensaio no aplicativo Windows |
| Web | 16 layouts e seis verificações de toque/conexão; seis regressões de reconexão, compatibilidade, campos numéricos e centro |
| Pacote | Conteúdo atual, sete perfis e hashes conferidos; duas gerações produziram ZIP idêntico |

Para os ritmos, foram analisados **4.697 quadros ArtDMX completos**, restritos a `127.0.0.1 → 127.0.0.2`. As leituras de posição/ajustes usam a API interna em cópia sem saída física. Fades medidos até azul atingir DMX 250: aproximadamente 0,83 s / 1,61 s / 3,19 s, com retorno ao padrão em 1,62 s.

[Relatórios e origem dos testes](evidencias/2026-10-15-revisao-geral/README.md) · [Repetir a verificação](../verificacao/README.md).

## Operação vigente

MOVEs são manuais na aba MOVIMENTO. Cenas e ritmos não escrevem em nenhum dos seus 14 canais. GERAL e BLACKOUT continuam globais. APAGAR CULTO apaga PARs/COBs/estrobos e interrompe a emissão de fumaça; APAGAR MOVES apaga somente os quatro BEAMs. Ventoinhas têm controle independente.

Sincronismos: 1/4, 2/3 ou A=[1,2] × B=[3,4]. Centralizam antes; qualquer pad participante comanda. Somente Pan é espelhado, Tilt igual. Os eixos manuais estão invertidos; os pads iniciam em Pan 50%/Tilt 40%, com feixes apagados. Limites nativos em AJUSTES DOS MOVEs → LIMITES: Pan 40–60%, Tilt 20–50%, por aparelho; a web compartilha os mesmos valores e permite digitação. Seguidores não reposicionam visualmente seu ponto durante o movimento sincronizado.

Âmbar RGBW 150/65/8/20; recepção W15 e pregação W6. Fade padrão 1,6 s, com opções 0,8 s e 3,2 s. CAUDA preserva piso de 20% do nível ajustado. PARs têm cinco funções de borda; estrobos têm onze cores e APAGAR.

## Confirmação do operador

**ESTROBO 03 corrigido**, conforme confirmação do operador após esta revisão. Pendência encerrada; causa e procedimento não foram informados. Projeto mantido em A313, 10CH. Esta confirmação não substitui os demais ensaios pendentes.

## Pendências nos aparelhos

1. **MOVEs:** conferir modo **14CH** e endereços A201/A221/A241/A261, percursos, inversões e limites reais. CH6 dimmer e CH7 foram corrigidos pelo operador; falta ensaio de todas as funções. Reset CH14 permanece sem botão.
2. **Focos:** os seis focos continuam vazios e desabilitados até medir posições no local. A foto da igreja não permite calibrar ângulos.
3. **Roda de cores/gobos:** faltam valores para nomear posições individuais de CH8/CH9. Não foram inventados presets de cores.
4. **Fumaça:** CH1 emissão, CH2 ventoinhas. Confirmar as faixas herdadas, emissão 40–100 e ventilação 180–255, aquecimento e resposta das duas máquinas. Percentual é ajuste do software, não volume medido. A desconexão do navegador não cancela a emissão contínua; BLACKOUT não a interrompe.
5. **Cores e ritmos:** conferir no local o âmbar, temperatura dos COBs, bordas dos PARs, efeitos dos estrobos e suavidade das transições. Os testes de DMX não comprovam a aparência da luz. Ritmos aguardam liberação do responsável.
6. **Computador da igreja:** atualizar QXW e sete QXFs juntos, reinstalar os quatro arquivos web e ensaiar SL1000/Windows, escala da tela, Holyrics, Wi-Fi e celular físico. Safari/iPhone não foi testado.

Nenhum aparelho físico, fumaça real ou reset foi acionado nesta revisão.
