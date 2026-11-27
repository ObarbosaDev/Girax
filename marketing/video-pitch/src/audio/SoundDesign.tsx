import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { FPS } from "../theme";
import {
  NARRATION_CUES,
  NARRATION_FILE,
  type NarrationCue,
} from "./narrationCues";

/** Quanto a trilha abaixa enquanto a voz fala. */
const DUCK = 0.26;
/** Rampa do ducking, em frames. */
const DUCK_RAMP = 12;
/** Fade nas pontas de cada bloco de locução. */
const EDGE = 6;
/**
 * Ajuste fino da voz no programa. Medido no master: sem ele o programa
 * fecha em -17,7 LUFS com pico real em -4,8 dBTP, ou seja, sobra headroom.
 * Com +1,7 dB o programa fica em torno de -16 LUFS, que é o alvo de entrega.
 */
const VO_GAIN = 1.22;

const trimOf = (cue: NarrationCue) => {
  const trimBefore = Math.round(cue.voFrom * FPS);
  const trimAfter = Math.round(cue.voTo * FPS);
  return { trimBefore, trimAfter, duration: trimAfter - trimBefore };
};

/** Janelas em que a voz está no ar, em frames globais. */
const SPEAKING = NARRATION_CUES.map((cue) => {
  const { duration } = trimOf(cue);
  return { from: cue.from, to: cue.from + duration };
});

/**
 * A narração, em blocos. Cada bloco é um trecho contínuo da leitura,
 * cortado sempre no meio de uma pausa, posicionado dentro do seu ato.
 */
export const NarrationTrack: React.FC = () => (
  <>
    {NARRATION_CUES.map((cue, i) => {
      const { trimBefore, trimAfter, duration } = trimOf(cue);
      return (
        <Sequence
          key={i}
          from={cue.from}
          durationInFrames={duration}
          layout="none"
          name={`VO ${String(i + 1).padStart(2, "0")} · ${cue.act}`}
        >
          <Audio
            src={staticFile(NARRATION_FILE)}
            trimBefore={trimBefore}
            trimAfter={trimAfter}
            volume={(f) =>
              VO_GAIN *
              Math.max(0, Math.min(1, f / EDGE, (duration - f) / EDGE))
            }
          />
        </Sequence>
      );
    })}
  </>
);

/**
 * A trilha. Entra baixa, abaixa mais quando a voz fala e volta nas
 * respirações entre os atos. O arquivo que acompanha o projeto é um
 * placeholder silencioso: troque mantendo o nome.
 */
export const MusicBed: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const duck = (frame: number) => {
    let g = 1;
    for (const s of SPEAKING) {
      const inRamp = interpolate(
        frame,
        [s.from - DUCK_RAMP, s.from],
        [1, DUCK],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      const outRamp = interpolate(
        frame,
        [s.to, s.to + DUCK_RAMP],
        [DUCK, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      g = Math.min(g, Math.max(DUCK, Math.min(inRamp, outRamp)));
    }
    return g;
  };

  return (
    <Audio
      src={staticFile("audio/track.wav")}
      volume={(f) =>
        0.5 *
        duck(f) *
        Math.max(
          0,
          Math.min(1, f / 24, (totalFrames - f) / 36)
        )
      }
    />
  );
};

export const SoundDesign: React.FC<{ totalFrames: number }> = ({
  totalFrames,
}) => (
  <>
    <MusicBed totalFrames={totalFrames} />
    <NarrationTrack />
  </>
);
