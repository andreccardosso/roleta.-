# ROULETA 45

Aplicativo de análise experimental da roleta europeia usando exclusivamente duas tabelas de posições iniciadas no número 20.

## Método único disponível

1. Informe os dois últimos números que saíram (0 a 36).
2. O aplicativo localiza a posição de cada número nas duas tabelas.
3. Calcula a distância entre as posições, módulo 37, no sentido horário e no anti-horário.
4. Aplica separadamente a fórmula `360 ÷ 37 ÷ 1 − 2,7 × distância`.
5. Descarta as casas decimais por truncamento em direção a zero e usa o valor absoluto como quantidade de passos a partir do segundo número, seguindo a direção da tabela.
6. Mostra o centro previsto e seis vizinhos de cada lado (13 números em cada cobertura).
7. Informe o resultado seguinte para conferir automaticamente as duas coberturas.

As duas tabelas contêm os 37 números da roleta europeia, sem repetição, com o número 20 na posição zero. O histórico desta estratégia fica salvo localmente no aparelho.

## Uso e testes

- Abrir no navegador: `web/index.html`
- Testes: `node --test roleta-45/test/logic.test.js`
- APK: GitHub Actions → **Build ROULETA 45 APK** → artefato `roleta-45-debug` (Android 8.0+).

A fórmula anterior, o painel antigo, a Tabela Race, os controles de ajuste e o zero configurável foram retirados desta versão do Roleta 45. O método é experimental e não garante resultados na roleta. A estratégia antiga não faz mais parte desta versão.
