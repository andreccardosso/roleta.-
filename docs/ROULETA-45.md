# Roleta 45° — especificação funcional

> **Regra atual:** calculadora de fórmula configurável. A estratégia anterior de três setores, subtrações aleatórias e janelas angulares foi substituída. A aplicação anterior `y-roulette/` permanece intacta.

## Fórmula

Para cada número selecionado N (0 a 36):

`valor = 4,5 ÷ 2 − 15 − N + ajuste`

- Ajuste inicial: +5.
- Controles + e − alteram o ajuste em uma unidade.
- O ajuste persiste no aparelho e é aplicado a todos os números selecionados até nova alteração.
- O aplicativo calcula o valor absoluto, descarta as casas decimais com truncamento e converte o inteiro para a faixa europeia de 0 a 36 usando módulo 37.
- Exemplo: N=25 e ajuste=+5: `2,25 − 15 − 25 + 5 = −32,75`; valor absoluto truncado = 32; resultado = 32.

## Interface e persistência

- Painel europeu numérico de 0 a 36.
- Exibe a fórmula, ajuste atual e resultado calculado.
- Histórico dos cálculos, desfazer e limpar histórico.
- Ajuste e histórico salvos localmente.
- A chave de armazenamento da nova calculadora é independente da estratégia antiga.

## Estrutura

- `roleta-45/web/`: interface e lógica.
- `roleta-45/test/logic.test.js`: testes automatizados da fórmula.
- `roleta-45/android/`: projeto Android.
- `.github/workflows/build-roleta-45.yml`: testes e geração do APK debug.

## Aviso

O aplicativo organiza cálculos definidos pelo usuário. Não prevê resultados nem altera as probabilidades da roleta.
