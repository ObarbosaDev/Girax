import React from "react";
import { AbsoluteFill, Composition, Sequence, Series } from "remotion";
import { C, FPS, H, W } from "./theme";
import { Hud } from "./components/Hud";
import { SoundDesign } from "./audio/SoundDesign";
import { Act0ColdOpen, ACT0_FRAMES } from "./acts/Act0ColdOpen";
import { Act1Leak, ACT1_FRAMES } from "./acts/Act1Leak";
import { Act2Layer, ACT2_FRAMES } from "./acts/Act2Layer";
import { Act3CarToCash, ACT3_FRAMES } from "./acts/Act3CarToCash";
import { Act4Passport, ACT4_FRAMES } from "./acts/Act4Passport";
import { Act5Business, ACT5_FRAMES } from "./acts/Act5Business";
import { Act6RiskAndWhy, ACT6_FRAMES } from "./acts/Act6RiskAndWhy";
import { Act7Close, ACT7_FRAMES } from "./acts/Act7Close";

export const ACTS = [
  { id: "Act0-Abertura", component: Act0ColdOpen, frames: ACT0_FRAMES },
  { id: "Act1-DinheiroQueEscapa", component: Act1Leak, frames: ACT1_FRAMES },
  { id: "Act2-CamadaQueFalta", component: Act2Layer, frames: ACT2_FRAMES },
  { id: "Act3-DoCarroAoDinheiro", component: Act3CarToCash, frames: ACT3_FRAMES },
  { id: "Act4-VehiclePassport", component: Act4Passport, frames: ACT4_FRAMES },
  { id: "Act5-ComoViraEmpresa", component: Act5Business, frames: ACT5_FRAMES },
  { id: "Act6-PorQuePodeMorrer", component: Act6RiskAndWhy, frames: ACT6_FRAMES },
  { id: "Act7-Fechamento", component: Act7Close, frames: ACT7_FRAMES },
];

export const ACT_STARTS = ACTS.reduce<number[]>((acc, a, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + ACTS[i - 1].frames);
  return acc;
}, []);

export const TOTAL_FRAMES = ACTS.reduce((s, a) => s + a.frames, 0);


export const GiraxPitch: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Series>
      {ACTS.map((a) => (
        <Series.Sequence key={a.id} durationInFrames={a.frames}>
          <a.component />
        </Series.Sequence>
      ))}
    </Series>
    <Hud />
    <SoundDesign totalFrames={TOTAL_FRAMES} />
  </AbsoluteFill>
);

/** Cada ato renderizavel isoladamente, com o HUD no tempo global correto. */
const ActStandalone: React.FC<{ act: number }> = ({ act }) => {
  const a = ACTS[act];
  const Comp = a.component;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Comp />
      <Sequence from={-ACT_STARTS[act]} durationInFrames={TOTAL_FRAMES} layout="none">
        <Hud />
        <SoundDesign totalFrames={TOTAL_FRAMES} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="GiraxPitch"
      component={GiraxPitch}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />
    {ACTS.map((a, i) => (
      <Composition
        key={a.id}
        id={a.id}
        component={ActStandalone}
        durationInFrames={a.frames}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ act: i }}
      />
    ))}
  </>
);
