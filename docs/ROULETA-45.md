# Roleta 45° — especificação funcional

> **Regra atual:** três setores de 120° (A, B e C), com uma janela de 45° em cada setor, centralizada no meio do setor. A janela corresponde a ±22,5° em torno do centro. A aplicação anterior `y-roulette/` permanece intacta.

## Regras confirmadas

1. Roleta europeia de zero único, números de 0 a 36, na ordem física oficial.
2. Ao tocar no último número, calcular três referências: uma no setor A, uma no B e uma no C.
3. Dividir a circunferência em três setores iguais de 120°: A de 0° a 120°, B de 120° a 240° e C de 240° a 360°.
4. Os centros dos setores são 60°, 180° e 300°.
5. Cada setor tem uma janela de seleção de 45° centrada no seu centro: A entre 37,5° e 82,5°; B entre 157,5° e 202,5°; C entre 277,5° e 322,5°.
6. A posição angular dos números usa a ordem física europeia, com 37 casas e 360/37 ≈ 9,73° por casa.
7. Os resultados continuam sendo calculados pelas dez subtrações permitidas: -10, -20, -18, -15, -3, -9, -6, -12, -5 e -8, com aritmética cíclica módulo 37.
8. Cada resultado usa uma subtração diferente. As operações são embaralhadas e não se repetem até todas as dez serem consumidas.
9. Uma operação que não cair em uma janela válida, ou que cair em um setor já preenchido na jogada, é consumida e descartada.
10. Quando as dez operações terminarem, o próximo toque inicia automaticamente um novo ciclo embaralhado.
11. Se não for possível preencher A, B e C com as operações restantes, o app mostra os setores faltantes. Não repete operações e não aumenta as janelas para forçar três resultados.
12. Histórico, desfazer e persistência local devem continuar funcionando.

## Ordem física da roleta europeia

`0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26`

Não usar a sequência numérica crescente para determinar ângulos.

## Cálculo das subtrações

`resultado = ((n - s) % 37 + 37) % 37`

Exemplo: 5 - 10 = -5; no ciclo de 37 números, o resultado é 32.

## Estrutura

- `roleta-45/web/`: interface e lógica.
- `roleta-45/test/logic.test.js`: testes automatizados.
- `roleta-45/android/`: projeto Android.
- `.github/workflows/build-roleta-45.yml`: testes e geração do APK debug.

## Aviso

O aplicativo organiza cálculos definidos pelo usuário. Não prevê resultados nem altera as probabilidades da roleta.
