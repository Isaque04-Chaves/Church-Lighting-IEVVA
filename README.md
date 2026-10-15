# Iluminação — Igreja IEVVA

Repositório oficial do projeto de iluminação da Igreja IEVVA, com operação em QLC+ 5.2.2, controle web mobile e integração com Holyrics. A branch `main` reúne a versão vigente; protótipos e evidências históricas têm identificação própria.

- [Wiki e índice do manual](QLC%20Data/README.md).
- [Guia ilustrado dos operadores — PDF A4](QLC%20Data/wiki/impressao/manual-voluntarios-ievva.pdf).
- [Consulta rápida — PDF A4](QLC%20Data/wiki/impressao/consulta-rapida-ievva.pdf).
- [Projeto de operação](QLC%20Data/infraestrutura-iluminacao-igreja-univ1.qxw).
- [Controle pelo celular](QLC%20Data/controle-web/README.md).
- [Estado e pendências](CONTEXTO.md).
- [Integração com Holyrics — módulo e configuração](integracoes/holyrics/README.md).
- [Ensaio completo sem equipamentos](integracoes/holyrics/ENSAIO.md).

A console vigente tem quatro páginas: CULTO, PAR LED, OUTRAS LUZES e MOVIMENTO. O guia dos operadores mostra as quatro telas reais com instruções curtas. **Ritmos passaram nos testes do motor e aguardam ensaio/liberação nos aparelhos; focos aguardam calibração física.** A referência técnica fica fora do material de operação.

## Continuidade

Antes de alterar o projeto, leia AGENTS.md, CONTEXTO.md e os guias atuais. Registre alterações e novas pendências em CONTEXTO.md. Os guias antigos estão em `QLC Data/wiki/historico/` e não orientam a operação atual.

GitHub armazena os arquivos e seu histórico; os chats locais não fazem parte do repositório. O ambiente cloud permite editar e testar uma cópia no motor QLC+ sem saída física. Para operar aparelhos, use o computador da igreja conectado à interface DMX e realize o ensaio local com o responsável.

## Organização do repositório

| Diretório ou arquivo | Finalidade |
| --- | --- |
| `QLC Data/` | Projeto vigente, perfis adjacentes e pacote para o computador de operação |
| `QLC Data/controle-web/` | Interface web vigente e instalador |
| `QLC Data/verificacao/` | Auditoria e verificações repetíveis da versão atual |
| `QLC Data/wiki/` | Manual, referências técnicas, imagens, evidências e histórico |
| `integracoes/holyrics/` | Módulo Holyrics e ensaio sem equipamentos |
| `Info/` | Manuais e referências recebidas dos equipamentos |
| `prototipos/` | Experimentos históricos; não usar para operação |
| `CONTEXTO.md` | Decisões, estado e pendências |

Os QXFs junto do arquivo de operação são necessários para o QLC+ localizar os perfis. Mantenha-os nesse local. Os scripts e as evidências da wiki preservam caminhos usados por ferramentas existentes.

## Desenvolvimento

Leia [AGENTS.md](AGENTS.md) e [CONTEXTO.md](CONTEXTO.md), crie uma branch a partir da `main` atualizada e siga o [guia de contribuição](CONTRIBUTING.md). As [verificações vigentes](QLC%20Data/verificacao/README.md) distinguem auditoria estática, testes do motor e ensaio físico. Integrar código à `main` não libera recursos pendentes nos aparelhos.
