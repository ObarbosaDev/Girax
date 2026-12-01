# GIRAX · vídeo-pitch

Vídeo-pitch horizontal da GIRAX em Remotion (React + TypeScript + SVG), com
7 min 49 s e narração. Nenhuma imagem externa: tudo é SVG ou DOM desenhado em código.

Composição `GiraxPitch`: 1920x1080, 30 fps, 14070 frames.

## Como rodar

```bash
npm install
npm run dev          # abre o Remotion Studio
npm run storyboard   # um frame estático por cena + STORYBOARD.md
npm run narration -- <audio>   # trata a locução e gera public/audio/narration.wav
npm run cues         # remonta a decupagem da narração + NARRACAO.md
npm run render:audio # só o stem de áudio, para conferir mixagem
npm run render       # out/GiraxPitch.mp4, H.264, 1920x1080, 30 fps
npm run render:acts  # out/acts/Act0..Act7.mp4, um arquivo por ato
npm run typecheck
```

`npm run render:acts Act3` renderiza só o ato que casar com o filtro.
`npm run storyboard -- 03-2` gera só os stills que casarem.

## Estrutura

```
src/
  theme.ts                 tokens: cor, tipografia, grid, easing, molas
  fonts.ts                 Big Shoulders, Source Serif 4, IBM Plex Mono
  Root.tsx                 Series dos 8 atos + uma composição por ato
  lib/anim.ts              rampas, molas de agulha, tremor, PRNG
  lib/geom.ts              arcos, setores, engrenagem paramétrica
  components/
    GiraxDial.tsx          o logo: mostrador de 270 graus + wordmark
    LineCar.tsx            o sedã, de perfil, de frente e miniatura
    ChainTrack.tsx         o trilho da cadeia e o stepper
    Particles.tsx          partículas de dinheiro, ralo e bandeja
    Text.tsx               SerifLine, MonoTag, OdometerNumber, StrikeWord
    CornerCard.tsx         cartão com marcas em L, HonestyPill, Chip
    Machines.tsx           Gear, PhoneFrame, FunnelBars, TimerRing, Shop, Bell
    DrumText.tsx           display construído letra por letra
    GiroWipe.tsx           a transição radial de 18 frames
    ActPlate.tsx           a placa de abertura de ato
    Hud.tsx                HUD persistente de 0:30 a 7:29
    DrawPath.tsx           line art que se constrói por strokeDashoffset
    Scene.tsx              fundo, grade técnica e o corte seco (Cut)
  acts/Act0ColdOpen.tsx … Act7Close.tsx
  audio/
    SoundDesign.tsx        narração em blocos, trilha e ducking
    narrationCues.ts       decupagem gerada (não edite à mão sem necessidade)
scripts/
  scenes.mjs               mapa de cenas (id, ato, título, frame global)
  storyboard.mjs           gera os stills e escreve o STORYBOARD.md
  render-acts.mjs          renderiza cada ato isoladamente
  treat-narration.mjs      cadeia de tratamento da locução
  build-narration-cues.mjs decupagem da locução contra a imagem
public/audio/track.wav     trilha placeholder silenciosa de 469 s
public/audio/narration.wav locução tratada
```

## Linha do tempo

| ato | frames | tempo |
| --- | --- | --- |
| 0 · abertura | 0 a 900 | 0:00 a 0:30 |
| I · o dinheiro que escapa | 900 a 3180 | 0:30 a 1:46 |
| II · a camada que falta | 3180 a 4980 | 1:46 a 2:46 |
| III · do carro ao dinheiro | 4980 a 8310 | 2:46 a 4:37 |
| IV · o veículo ganha identidade | 8310 a 9750 | 4:37 a 5:25 |
| V · como isso vira empresa | 9750 a 11730 | 5:25 a 6:31 |
| VI · por que pode morrer | 11730 a 13470 | 6:31 a 7:29 |
| 7 · fechamento | 13470 a 14070 | 7:29 a 7:49 |

Cada ato usa frames locais e vira uma composição própria. Nas composições de ato,
o HUD é deslocado por uma `Sequence` de `from` negativo, para que a agulha e o
capítulo apareçam na posição global correta.

## Regras que o código respeita

1. Nenhum valor ilustrativo aparece sem a pílula `SIMULAÇÃO` ou `HIPÓTESE`.
2. Nenhum travessão em texto de tela. Só ponto, vírgula ou ponto médio.
3. No máximo 14 palavras por tela de narrador, com 0,35 s por palavra e nunca
   menos de 2,2 s por frase (`readFrames` em `theme.ts`).
4. O âmbar só aparece onde existe dinheiro ou valor. O vermelho aparece uma única
   vez, na cena 6.1.
5. Nenhuma marca de terceiros desenhada como logo. Concorrentes só em mono pequena.
6. Nenhum gradiente, glow, sombra suave, canto arredondado grande ou ícone genérico.
7. Toda cena tem algo em movimento contínuo.

## Áudio

**Narração.** `public/audio/narration.wav` é a locução já tratada. A cadeia está em
`scripts/treat-narration.mjs` e foi desenhada em cima da medição do material bruto:
corte em 100 Hz, limpeza de 240 e 460 Hz, presença em 3,1 kHz, um pouco de ar em
6,8 kHz, de-esser, expansor leve, compressão em dois estágios e limitação.
Fecha em -17,7 LUFS com pico real em -1,75 dBTP.

Para trocar a locução: `npm run narration -- caminho/do/audio` e depois `npm run cues`.

**Decupagem.** A leitura é contínua e mais curta que o vídeo, então ela entra em
blocos, um por ato, com os cortes sempre no meio de uma pausa real. A sobra de
tempo fica nas respirações do vídeo: a entrada de cada ato e a pausa antes do
GiroWipe. A tabela com os tempos está em `NARRACAO.md`.

**Trilha.** `public/audio/track.wav` é um placeholder silencioso. Substitua o arquivo
mantendo o nome. O ducking já está montado: a trilha abaixa 11,7 dB enquanto a voz
fala e volta entre os atos. A direção de som está no `STORYBOARD.md`.

**Entrega.** O programa fecha em -16,0 LUFS com pico real em -3,1 dBTP.
