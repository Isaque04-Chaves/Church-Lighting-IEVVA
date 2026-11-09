# Verificação da marcação A/B — 08/11/2026

QLC+5.2.2 real em Linux, cópia com somente Loopback interno. Nenhuma saída física ou teste nos aparelhos. Valores das capturas são exemplos do ensaio de software.

- `motor.json`: nove verificações da sequência, interrupções e preservação dos demais canais.
- `dez-focos.json`: treze regressões das dez posições do checkpoint e de sua edição/chamada.
- `web.json`: configuração real A/B, tempos, bloqueio e layouts390/844/1680.
- `dez-focos-web.json`: regressão de80 campos e dez botões de cenas existentes.
- `feedback.json`: indicador nativo passou por1,2,3,4,5,6 sem oscilar para a etapa anterior.
- `persistencia.json`:20 campos gravados pelo Ctrl+S nativo,80 memórias anteriores intactas, recuperação ao reabrir e startup apagado mesmo com marcação liberada na cópia.
- `auditoria.json`: auditoria estática/XSD, pacotes e guarda do checkpoint.

[Desktop: posições A](desktop-marcacao-a.png) · [Desktop: tempos e liberação](desktop-marcacao-tempos.png) · [Desktop: comandos em MOVIMENTOS](desktop-movimentos.png)

[Web: celular vertical](web-marcacao-390.png) · [Web: horizontal](web-marcacao-844.png) · [Web: desktop](web-marcacao-1680.png)

A/B e tempos ainda exigem ensaio físico no corredor. O roteiro usa somente dois pontos; curvatura e velocidade no piso precisam ser conferidas no local.
