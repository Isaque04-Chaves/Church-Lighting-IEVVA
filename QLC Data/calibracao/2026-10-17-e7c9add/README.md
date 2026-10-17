# Posições confirmadas pelo operador — e7c9add

Fonte: commit `e7c9add`, enviado pelo usuário após mapear fisicamente os focos. O agente leu os valores do QXW e preservou-os; não realizou nova calibração ou ensaio nos aparelhos.

## Recuperação e integridade

- `projeto-e-perfis-original.zip`: QXW original do commit e sete perfis adjacentes, antes das correções de nomes e do novo botão.
- `mapa.json`: 64 coordenadas, identificação dos focos, destinos DMX calculados pelo roteador, snapshots de precisão anteriores incorporados ao script e hashes de fonte/backup/perfis/configuração protegida.
- [tabela.md](tabela.md): leitura dos percentuais de cada MOVE por foco.

O nome lógico Laterais Cruzadas corresponde à antiga opção 5 ALTAR; Frente do Altar corresponde à antiga opção 8 FUNDO. A associação foi confirmada pelo usuário. Os índices 4 e 7 (zero-based), os IDs 800–863 e os vínculos de chamada 900–907 permanecem iguais.

## O que este mapa informa

Os oito destinos registrados são Ministro, Igreja, Músicos, Púlpito, Laterais Cruzadas, Laterais, Teto e Frente do Altar. Os quatro aparelhos usam endereços 201/221/241/261, com os modos/perfis preservados.

Pan e Tilt percentuais são coordenadas do software, não metros nem ângulos de montagem. Pan 50% corresponde a DMX170; Tilt 0/50/100% corresponde a DMX17/72/127. O comando fixo de centralização do avançado usa Pan170/Tilt127, isto é,50%/100% no mapa. A nova cena9 em MOVIMENTOS é editável; ainda aguarda calibração, assim como a cena10 Fundo da Igreja. O roteiro atual preserva alvos de 16 bits específicos dos snapshots quando o percentual gravado coincide com a migração anterior; por isso os snapshots também foram protegidos. O DMX calculado é destino do software, não medição óptica do facho.

No foco Ministro, os Pan dos MOVEs 1/2 são 81/80% e dos 3/4 são 20/14%. No foco Púlpito, 72/70% e 30/25%. Teto tem Tilt 0% em todos; Frente do Altar tem Tilt 7/6/9/10%. Esses padrões distinguem os focos salvos. Eles não bastam para afirmar qual MOVE está à esquerda/direita, distâncias, altura de montagem ou formato físico da igreja. Não inventar essas posições; obter confirmação do operador antes de desenhar uma planta física.

## Guarda obrigatória

```sh
python 'QLC Data/verificacao/verificar-calibracao-moves.py'
```

A auditoria principal executa essa guarda. Ela rejeita divergências nas64 memórias e no comportamento original do roteador643, fixtures físicos, entradas/saídas e perfis físicos. A extensão autorizada para dez cenas está em ../extensao-dez-cenas.json: o verificador reverte apenas seus quatro comandos e o tamanho do controlador interno em memória antes da comparação ao hash original. O perfil interno164 canais tem hash próprio; os demais permanecem exatos. Uma alteração acidental de coordenada foi simulada numa cópia e rejeitada. Restaurar arquivos deve ser decisão consciente do responsável; não extraia o backup por cima de trabalho novo sem comparar as versões.

Não sobrescreva `mapa.json` para fazer o teste passar. Novas posições físicas autorizadas exigem novo checkpoint e atualização explícita da referência do verificador, conservando este registro.
