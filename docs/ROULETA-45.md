# Roleta 45° — especificação funcional

> **Status:** implementação em `roleta-45/` (interface web + casca Android). Lógica testada em Node; APK gerado pelo workflow `Build ROULETA 45 APK`. A aplicação anterior `y-roulette/` permanece intacta.

## Implementação

- `roleta-45/web/` — interface (`index.html`, `style.css`, `app.js`) e lógica pura (`logic.js`).
- `roleta-45/test/logic.test.js` — testes (`node --test roleta-45/test/logic.test.js`).
- `roleta-45/android/` — projeto Android (WebView, ícone próprio, `resizeableActivity` para tela dividida); usa `roleta-45/web/` como assets.
- `.github/workflows/build-roleta-45.yml` — roda os testes e gera o APK debug (artefato `roleta-45-debug`).

## Comportamento quando faltam referências válidas

Com ±45° e a roda física, o arco cobre no máximo 4 posições para cada lado (4 × 9,73° = 38,9°; 5 posições = 48,6° ficam fora). Por isso muitos números têm menos de três operações válidas entre as dez; nesses casos o app informa que não foi possível encontrar três referências, mostra as válidas encontradas, não repete operações e não amplia o ângulo. A jogada consome as operações restantes e o toque seguinte abre um novo ciclo automaticamente.

## Objetivo

Criar um painel compacto para celular, utilizável em tela dividida, no qual a pessoa toca no último número que saiu na roleta europeia (0 a 36). O sistema calcula três sugestões independentes, cada uma originada por uma subtração diferente.

O aplicativo é uma ferramenta de organização de palpites. Ele **não prevê** resultados e não altera as probabilidades matemáticas de uma roleta.

## Regras confirmadas

1. Exibir um painel tocável com todos os números de 0 a 36.
2. Usar a ordem física da roleta europeia de zero único.
3. Ao tocar em um número, iniciar o cálculo automaticamente, sem botão “Gerar”.
4. As subtrações disponíveis são: **-10, -20, -18, -15, -3, -9, -6, -12, -5 e -8**.
5. Cada um dos três resultados deve usar uma subtração própria. Não repetir a mesma operação dentro do conjunto de três resultados.
6. A ordem das operações deve ser aleatória, sem sequência fixa.
7. Uma operação que gere resultado fora do arco permitido é descartada e não pode ser reutilizada até todas as dez operações terem sido consumidas.
8. Continuar sorteando operações ainda não usadas até encontrar três resultados válidos, respeitando a regra de ciclo.
9. Exibir os três resultados, a subtração que originou cada um e o histórico recente.
10. Manter a interface compacta e responsiva para uso em tela dividida no Android.

## Ordem da roda europeia

A ordem física usada nos cálculos é:

`0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26`

Não usar a sequência numérica crescente para calcular ângulos.

## Cálculo de cada referência

Para o número selecionado (n) e uma subtração (s), calcular o resultado cíclico:

`resultado = ((n - s) % 37 + 37) % 37`

Assim, resultados negativos voltam ao intervalo de 0 a 36. Exemplo: `5 - 10 = -5`; no ciclo de 37 números, o resultado é `32`.

## Regra do ângulo de 45° na roda completa de 360°

O limite é de **45 graus de distância angular** entre o número tocado e cada resultado, medido sobre a circunferência completa de 360° da roleta. Não há divisão em três setores de 120°. A distância é calculada nos dois sentidos e sempre se escolhe o menor arco; portanto, um resultado a até 45° do número de entrada é aceito.

1. Encontrar a posição do número tocado na ordem física da roda.
2. Encontrar a posição do resultado da subtração na mesma ordem.
3. Calcular a menor distância circular em casas entre as posições:
   `passos = min((posResultado - posEntrada) mod 37, (posEntrada - posResultado) mod 37)`
4. Converter para graus:
   `ângulo = passos × 360 / 37`
5. Aceitar o resultado somente se `ângulo <= 45°`.

Cada uma das três sugestões deve passar por essa validação individualmente.

## Controle das dez operações

- Manter uma lista das operações ainda não usadas no ciclo atual.
- Embaralhar a lista no início de cada ciclo.
- Retirar uma operação por tentativa; não devolver ao conjunto quando o resultado for rejeitado pelo filtro angular.
- Não repetir operações até consumir todas as dez.
- Após consumir as dez, iniciar um novo ciclo embaralhado.
- Salvar o estado do ciclo para que fechar e reabrir o app não reinicie indevidamente a sequência.

### Limite matemático importante

Pode acontecer de, para determinado número de entrada, menos de três das dez subtrações produzirem resultados dentro de ±45°. Se isso ocorrer, não é matematicamente possível entregar três resultados distintos que respeitem simultaneamente todas as regras usando somente as dez operações.

Nessa situação, o aplicativo deve **informar que não encontrou três referências válidas para aquela entrada** e pedir que a pessoa selecione o próximo número. Não deve ampliar o ângulo, repetir operação antes da hora ou exibir sugestão fora da faixa silenciosamente.

## Interface e experiência

- Prioridade para telas pequenas e modo de tela dividida.
- Botões numéricos grandes, com contraste adequado.
- Zero em verde; números vermelhos e pretos conforme a roleta europeia.
- Resultado em três cartões, cada um mostrando número, subtração usada e distância angular.
- Contador do ciclo (operações usadas de 10).
- Histórico recente com entrada, operações e resultados.
- Ação para desfazer a última seleção e ação para iniciar um novo ciclo.
- Persistência local do histórico e do estado das operações.

## Estrutura planejada no repositório

A nova versão deverá ficar isolada em uma pasta própria, por exemplo:

```text
roleta.-/
├── README.md
├── docs/
│   └── ROULETA-45.md
├── y-roulette/       # aplicação anterior; preservar
└── roleta-45/        # nova aplicação; integrar após validação
```

Não substituir nem remover arquivos de `y-roulette/` durante a implementação da Roleta 45°.

## Critérios de aceite

- [ ] Todos os números de 0 a 36 aparecem e respondem ao toque.
- [ ] A ordem europeia está correta e inclui um único zero.
- [ ] Cada jogada usa três subtrações distintas.
- [ ] Nenhuma subtração é repetida antes de consumir as dez do ciclo.
- [ ] Cada resultado é calculado em módulo 37.
- [ ] Cada resultado mostrado está a no máximo 45° do número selecionado na roda física.
- [ ] Se não houver três resultados válidos, o app informa claramente e não inventa resultados.
- [ ] Histórico e estado do ciclo persistem após reabrir.
- [ ] Layout funciona em tela dividida e em telas estreitas.
- [ ] A aplicação anterior `y-roulette/` permanece intacta.

## Aviso de uso responsável

Roleta é um jogo de azar. Resultados anteriores não permitem prever o próximo resultado. As sugestões deste aplicativo são apenas cálculos de posição e regras definidas pelo usuário, sem garantia de acerto.
