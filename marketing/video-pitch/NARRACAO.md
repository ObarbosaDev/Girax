# GIRAX · decupagem da narração

Locução tratada: `public/audio/narration.wav` · 345.2 s · -17,7 LUFS · pico real -1,75 dBTP.

A leitura é contínua e mais curta que o vídeo, então ela foi dividida em blocos,
um por ato. A sobra de tempo foi parada nas respirações que o vídeo já tem:
um quarto antes da voz entrar em cada ato e o resto na pausa antes do GiroWipe.
Todo corte entre blocos cai no meio de uma pausa real da locução.

| bloco | ato | locução | entra no vídeo | sai | duração |
| --- | --- | --- | --- | --- | --- |
| 01 | ATO 0 · abertura | 0:00.0 a 0:16.3 | 0:10 | 0:27 | 16.3 s |
| 02 | ATO I · o dinheiro que escapa | 0:16.3 a 1:13.3 | 0:37 | 1:34 | 57.0 s |
| 03 | ATO II · a camada que falta | 1:13.3 a 1:57.5 | 1:53 | 2:37 | 44.2 s |
| 04 | ATO III · do carro ao dinheiro (1) | 1:57.5 a 2:05.9 | 2:55 | 3:03 | 8.5 s |
| 05 | ATO III · do carro ao dinheiro (2) | 2:05.9 a 3:23.9 | 3:04 | 4:22 | 78.0 s |
| 06 | ATO IV · o veículo ganha identidade | 3:23.9 a 3:58.9 | 4:43 | 5:18 | 35.0 s |
| 07 | ATO V · como isso vira empresa | 3:58.9 a 4:50.6 | 5:31 | 6:23 | 51.7 s |
| 08 | ATO VI · por que pode morrer | 4:50.6 a 5:34.2 | 6:37 | 7:21 | 43.6 s |
| 09 | ATO 7 · fechamento | 5:34.2 a 5:45.2 | 7:30 | 7:41 | 11.0 s |

## Como corrigir o sincronismo

Se um bloco entrar no ato errado, ajuste `WINDOWS` em `scripts/build-narration-cues.mjs`
e rode `npm run cues`. Os cortes continuam caindo em pausa, nunca no meio de uma frase.
