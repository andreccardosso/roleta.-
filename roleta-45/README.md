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

## Nova análise por duas tabelas (início no 20)

A seção **Nova análise — tabelas a partir do 20** recebe dois números e consulta duas sequências de 37 posições:

- Horário: começa em 20 e segue a ordem europeia.
- Anti-horário: começa em 20 e percorre a ordem inversa.
- A distância é calculada entre a posição do primeiro e a do segundo número em cada tabela, módulo 37.
- Para cada direção, aplica: `360 ÷ 37 ÷ 1 − 2,7 × distância`.
- Descarta as casas decimais por truncamento em direção a zero e usa o valor absoluto como quantidade de passos a partir do segundo número, no sentido da tabela.
- O centro previsto é exibido com 6 vizinhos de cada lado (13 números no total).
- O campo **Número que saiu** verifica automaticamente se o resultado está em cada cobertura.
- Tabelas, cálculo, conferência e histórico ficam disponíveis offline no aparelho.

O método é experimental e não garante resultados de roleta.
