import { interpolate, spring } from "remotion";
import { EASE, EASE_OUT, FPS, SPRING } from "../theme";

/** Rampa 0..1 com easing mecanico. */
export const ramp = (
  frame: number,
  start: number,
  duration: number,
  easing = EASE
) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export const rampOut = (frame: number, start: number, duration: number) =>
  ramp(frame, start, duration, EASE_OUT);

/** Entrada com fade e deslocamento. */
export const enter = (frame: number, start: number, duration = 14) => {
  const p = ramp(frame, start, duration);
  return { opacity: p, transform: `translateY(${(1 - p) * 12}px)` };
};

/** Fade de saida de 8 frames, como manda a linguagem de movimento. */
export const fadeOut = (frame: number, at: number, duration = 8) =>
  interpolate(frame, [at, at + duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Janela: 1 dentro, 0 fora, com fade nas bordas. */
export const window01 = (
  frame: number,
  start: number,
  end: number,
  fadeIn = 10,
  out = 8
) => Math.min(ramp(frame, start, fadeIn), fadeOut(frame, end - out, out));

/** Agulha / ponteiro: spring com pequeno overshoot. */
export const needle = (frame: number, start: number, from: number, to: number) =>
  from +
  (to - from) *
    spring({
      frame: frame - start,
      fps: FPS,
      config: SPRING,
    });

/** Tremor mecanico de impacto. */
export const shake = (frame: number, at: number, amount = 6, duration = 8) => {
  if (frame < at || frame > at + duration) return 0;
  const decay = 1 - (frame - at) / duration;
  return Math.sin((frame - at) * 2.6) * amount * decay;
};

/** PRNG deterministico, para particulas e rabiscos. */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export { SPRING };
