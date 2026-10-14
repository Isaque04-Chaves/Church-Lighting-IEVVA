# MOVEs espelhados e valores iniciais

1/4 e 2/3 espelham Pan de 16 bits: CH1/CH2 equivalem a 65535 menos o valor do pad que está comandando; Tilt CH3/4 permanece igual. Os outros três grupos continuam copiando diretamente. Qualquer pad pode comandar o seu grupo.

Abertura: 85/85/230/50 nos CH1–4 de cada MOVE e nos valores iniciais dos pads. Valores fornecidos pelo operador em imagem. Os seis focos continuam pendentes; esta posição não é calibração dos alvos.

Teste em cópia sem saída física, QLC+ 5.2.2, API interna, porta 18769. Inicialmente a bateria antiga falhou porque ainda esperava igualdade na ativação dos pares; foi atualizada para verificar o espelho de ambos os bytes e repetida numa instância nova. Resultados finais em motor.json. Nenhum ensaio físico.
