# ROULETA 45°

Calculadora de fórmula para a roleta europeia, com painel de 0 a 36 e ajuste configurável.

## Regra atual

Ao tocar em um número N, calcula:

`4,5 ÷ 2 − 15 − N + ajuste`

- Ajuste inicial: **+5**.
- Os botões **+** e **−** alteram o ajuste em uma unidade.
- O ajuste fica salvo no aparelho e é aplicado a todos os números seguintes.
- O aplicativo considera o valor absoluto, descarta as casas decimais e converte o inteiro para a faixa 0–36 por módulo 37.
- Histórico, desfazer e persistência local permanecem disponíveis.

Exemplo: entrada 25 com ajuste +5 → `4,5 ÷ 2 − 15 − 25 + 5 = −32,75` → valor inteiro absoluto 32 → resultado 32.

## Uso e testes

- Abrir no navegador: `web/index.html`
- Testes: `node --test roleta-45/test/logic.test.js`
- APK: Actions → **Build ROULETA 45 APK** → artefato `roleta-45-debug` (Android 8.0+)

A aplicação anterior `y-roulette/` permanece preservada.
