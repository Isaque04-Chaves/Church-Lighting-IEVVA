# Orientação visual dos MOVEs —17/11/2026

Base76f0e72 recebida do operador por fast-forward. Diferença do QXW restrita a12 atributos: XRot/YRot/ZRot dos quatro FxItem10/11/22/23. Engine fora do Monitor, console,88 valores de posições,20 campos A/B, perfis, patch/USB e coordenadas de todos os equipamentos idênticos à base. Pacote regenerado e manifesto conferido. Oito perfis validados pelo XSD oficial.

`validar-orientacao-3d.cpp` utiliza QMatrix4x4 e Qt3DCore::QTransform::fromAxesAndAngles, as mesmas rotinas do renderizador5.2.2. Confere direção(0,-1,0) em DMX170/127 e simetria horizontal entre Pan210/130, preservando Tilt. A primeira decomposição de rotações foi corrigida após a verificação na ordem real de composição do Qt; somente a versão aprovada permanece no projeto.

Qt6.8.2/QLC+5.2.2/Linux, OpenGL por Mesa/software e Xvfb: vista3D abriu, carregou os quatro modelos, aplicou as rotações e mostrou quatro feixes para baixo na referência. Teste em cópia somente Loopback, sem USB ou qualquer saída física. Fumaça, reset e automático/som não acionados. O teste gráfico exigiu plugins de importação Assimp/geometry, instalados apenas no sysroot do ambiente de teste.

A guarda antiga e a auditoria completa falham na referência recebida, antes da edição: `Metadados da chamada divergem`, após salvamento pelo QLC+. A falha é idêntica depois do ajuste. O novo push também alterou quatro memórias Tilt de Ministro e oito valores de Corredor Central, preservados nesta tarefa. Referências antigas não foram substituídas para aprovar testes. A verificação desta entrega compara integralmente o XML com76f0e72, autorizando somente os12 atributos visuais.

Sem medidas do espaço, instalação ou amplitudes totais confirmadas: o teste comprova orientação de referência e preservação dos comandos, não coincidência física de todos os focos. A imagem mostra um ensaio com brilho ligado; não representa o estado de abertura.

![Quatro feixes para baixo no QLC+](referencia-feixes-para-baixo.png)
