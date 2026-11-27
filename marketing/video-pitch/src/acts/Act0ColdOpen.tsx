import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, GRID_OPACITY, H, SAFE, TYPE, W } from "../theme";
import { ramp, needle } from "../lib/anim";
import { Cut, TechGrid } from "../components/Scene";
import { GiraxDial, READING } from "../components/GiraxDial";
import { LineCar } from "../components/LineCar";
import { MonoTag, SerifLine } from "../components/Text";
import { DrumText } from "../components/DrumText";
import { GiroWipe } from "../components/GiroWipe";
import { MoneyParticles, Particle } from "../components/Particles";

export const ACT0_FRAMES = 900;

const CAR_W = 760;
const CAR_H = (CAR_W * 150) / 420;
const CAR_LEFT = W / 2 - CAR_W / 2;
const CAR_TOP = 470;
const CAR_BASE = CAR_TOP + (112 / 150) * CAR_H;

const TRICKLE: Particle[] = [0, 1, 2].map((i) => ({
  x0: CAR_LEFT + CAR_W * (0.34 + i * 0.16),
  y0: CAR_BASE + 6,
  x1: CAR_LEFT + CAR_W * (0.34 + i * 0.16) + (i - 1) * 24,
  y1: H + 40,
  birth: 520 + i * 42,
  dur: 150,
}));

/** O mostrador que nasce no centro e vai virar o HUD. */
const DialLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const build = ramp(frame, 40, 120);
  const prog = frame < 150 ? 0 : needle(frame, 150, 0, READING);

  const shrink = ramp(frame, 360, 50);
  const size = interpolate(shrink, [0, 1], [480, 56]);
  const left = interpolate(shrink, [0, 1], [W / 2 - 240, SAFE]);
  const top = interpolate(shrink, [0, 1], [H / 2 - 240, H - SAFE - 46]);

  return (
    <div style={{ position: "absolute", left, top }}>
      <GiraxDial size={size} progress={prog} build={build} marks={9} />
    </div>
  );
};

export const Act0ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const gridIn = ramp(frame, 6, 40);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <TechGrid opacity={GRID_OPACITY * gridIn} />

      {/* 0.1 · o ponto ambar que se estica no arco do logo */}
      <Cut from={0} to={360}>
        <AbsoluteFill>
          {(() => {
            const f = frame;
            const dot = ramp(f, 18, 14) * (1 - ramp(f, 40, 10));
            if (dot <= 0.01) return null;
            return (
              <div
                style={{
                  position: "absolute",
                  left: W / 2 - 7,
                  top: H / 2 - 7,
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  backgroundColor: C.accent,
                  opacity: dot,
                }}
              />
            );
          })()}
          <MonoTag
            text="DOCUMENTO INTERNO · CONSTRUÇÃO DE TESE"
            start={60}
            size={TYPE.mono}
            color={C.faint}
            cursor
            style={{ position: "absolute", left: SAFE, bottom: SAFE }}
          />
        </AbsoluteFill>
      </Cut>

      <DialLayer />

      {/* 0.2 · o carro entra e o dinheiro comeca a escorrer */}
      <Cut from={360} to={720}>
        <AbsoluteFill>
          {(() => {
            const move = ramp(frame, 395, 78);
            const x = interpolate(move, [0, 1], [-1500, 0]);
            const spin = -(1 - Math.pow(1 - move, 2)) * 620;
            return (
              <div
                style={{
                  position: "absolute",
                  left: CAR_LEFT,
                  top: CAR_TOP,
                  transform: `translateX(${x}px)`,
                }}
              >
                <LineCar width={CAR_W} draw={1} spin={spin} />
              </div>
            );
          })()}

          <MonoTag
            text="SEDÃ 2021 · 132.420 KM"
            start={482}
            size={TYPE.monoBig}
            color={C.muted}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: CAR_TOP - 72,
              textAlign: "center",
            }}
          />

          <svg
            width={W}
            height={H}
            style={{ position: "absolute", inset: 0 }}
          >
            <MoneyParticles items={TRICKLE} frame={frame} radius={5} />
          </svg>

          <div style={{ position: "absolute", left: SAFE, top: 236 }}>
            <SerifLine
              text="Cada carro que entra numa operação automotiva"
              start={430}
              size={TYPE.narrator}
              maxWidth={1240}
              outAt={566}
            />
          </div>
          <div style={{ position: "absolute", left: SAFE, top: 236 }}>
            <SerifLine
              text="carrega dinheiro que ainda não foi cobrado."
              start={584}
              size={TYPE.narrator}
              accent="dinheiro"
              maxWidth={1240}
              outAt={706}
            />
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 0.3 · o wordmark trava com um clique */}
      <Cut from={720} to={900}>
        <AbsoluteFill
          style={{
            backgroundColor: C.bg,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 40,
          }}
        >
          <DrumText text="GIRAX" start={732} size={260} every={4} dur={18} />
          <MonoTag
            text="INFRAESTRUTURA DE RECEITA PARA O AFTERMARKET AUTOMOTIVO"
            start={800}
            size={TYPE.monoBig}
            color={C.muted}
          />
        </AbsoluteFill>
      </Cut>

      <GiroWipe start={ACT0_FRAMES - 18} mode="out" />
    </AbsoluteFill>
  );
};
