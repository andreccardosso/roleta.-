# ROULETA — ponto inicial e divisão em 120°

## Regra atual
1. Roleta europeia de zero único, números de 0 a 36, na ordem física oficial.
2. O número selecionado pelo usuário é o **Ponto A (0°)** e aparece como primeiro resultado.
3. **Ponto B (120°):** posição mais próxima de 120° seguindo a ordem física da roda.
4. **Ponto C (240°):** posição mais próxima de 240° seguindo a ordem física da roda.
5. Retornar exatamente três números na ordem A, B e C. A é sempre igual ao número selecionado.
6. Não há subtrações, sorteio, aleatoriedade, ciclo de operações nem janela de 45°.
7. Como são 37 casas, cada intervalo mede 360/37 ≈ 9,7297°. O ponto B usa 12 casas (≈116,7568°) e o ponto C usa 25 casas (≈243,2432°).
8. Mostrar o ângulo real representado e a diferença em relação ao ângulo exato desejado. A tem 0° e diferença zero.
9. Manter histórico local e botão desfazer.

## Ordem física europeia
`0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26`

## Aviso
O aplicativo faz uma divisão geométrica da roda. Não prevê resultados nem altera as probabilidades da roleta.
