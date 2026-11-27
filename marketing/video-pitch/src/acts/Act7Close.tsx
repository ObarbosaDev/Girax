import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, H, SAFE, TYPE, W } from "../theme";
import { ramp, rnd } from "../lib/anim";
import { Cut, Scene } from "../components/Scene";
import { GiraxDial } from "../components/GiraxDial";
import { LineCar } from "../components/LineCar";
import { MonoTag, SerifLine } from "../components/Text";
import { Drain } from "../components/Particles";
import { Wordmark } from "../components/GiraxDial";

export const ACT7_FRAMES = 600;

const CAR_W = 700;
const CAR_TOP = 430;
const N_QUEUE = 14;
const N_LOST = 9;

const CAR_X = (frame: number) => {
  const enter = ramp(frame, 10, 60);
  const exit = ramp(frame, 250, 90);
  return interpolate(enter, [0, 1], [-900, 0]) + exit * 1900;
};

export const Act7Close: React.FC = () => {
  const frame = useCurrentFrame();
  const carX = CAR_X(frame);
  const carCenter = 960 + carX;

  return (
    <Scene>
      {/* 7.1 · o dinheiro volta para dentro do carro */}
      <Cut from={0} to={360}>
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: 960 - CAR_W / 2,
              top: CAR_TOP,
              transform: `translateX(${carX}px)`,
            }}
          >
            <LineCar width={CAR_W} spin={-(frame * 6)} />
          </div>

          <MonoTag
            text="HISTÓRICO COMPLETO"
            start={84}
            size={TYPE.monoBig}
            color={C.accent}
            style={{
              position: "absolute",
              left: 960 - 200 + carX,
              width: 400,
              top: CAR_TOP - 56,
              textAlign: "center",
            }}
          />

          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <Drain cx={960} cy={960} w={1100} p={1 - ramp(frame, 240, 30)} />

            {/* a fila do ato III flui para dentro do carro */}
            {Array.from({ length: N_QUEUE }, (_, i) => {
              const t0 = 120 + i * 6;
              const t = ramp(frame, t0, 44);
              if (frame < t0) {
                return (
                  <circle
                    key={`q${i}`}
                    cx={570 + (i / (N_QUEUE - 1)) * 780}
                    cy={876}
                    r={6}
                    fill={C.accent}
                  />
                );
              }
              const x0 = 570 + (i / (N_QUEUE - 1)) * 780;
              const x = x0 + (carCenter - x0) * t;
              const y = 876 + (CAR_TOP + 120 - 876) * t;
              return (
                <circle
                  key={`q${i}`}
                  cx={x}
                  cy={y}
                  r={6 * (1 - t * 0.55)}
                  fill={C.accent}
                  opacity={1 - t * 0.2}
                />
              );
            })}

            {/* as particulas perdidas no ato I sobem e voltam a ser dinheiro */}
            {Array.from({ length: N_LOST }, (_, i) => {
              const t0 = 196 + i * 10;
              const t = ramp(frame, t0, 70);
              const x0 = 520 + i * 110 + (rnd(i * 3.1) - 0.5) * 30;
              const y0 = 950;
              const x = x0 + (carCenter + 420 - x0) * t;
              const y = y0 + (CAR_TOP + 150 - y0) * Math.pow(t, 0.7);
              return (
                <circle
                  key={`l${i}`}
                  cx={x}
                  cy={y}
                  r={6}
                  fill={t > 0.12 ? C.accent : C.faint}
                />
              );
            })}
          </svg>

          <div style={{ position: "absolute", left: SAFE, top: 190 }}>
            <SerifLine
              text="Todo carro carrega uma quantia que ainda não foi cobrada."
              start={62}
              outAt={168}
              maxWidth={1560}
            />
          </div>
          <div style={{ position: "absolute", left: SAFE, top: 190 }}>
            <SerifLine
              text="Existimos para que ela nunca mais escape."
              start={182}
              accent="escape."
              maxWidth={1560}
            />
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 7.2 · a leitura se completa */}
      <Cut from={360} to={600}>
        <AbsoluteFill>
          {(() => {
            const grow = ramp(frame, 366, 44);
            const size = interpolate(grow, [0, 1], [56, 260]);
            const left = interpolate(grow, [0, 1], [SAFE, 960 - 130]);
            const top = interpolate(grow, [0, 1], [H - SAFE - 46, 190]);
            const prog = 0.9 + 0.1 * ramp(frame, 412, 36);
            const full = ramp(frame, 440, 24);
            return (
              <div style={{ position: "absolute", left, top }}>
                <GiraxDial
                  size={size}
                  progress={prog}
                  ticks={Array.from({ length: 9 }, (_, i) => ({
                    at: (i + 0.5) / 9,
                    on: full > (i + 1) / 9,
                  }))}
                />
              </div>
            );
          })()}

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 520,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 30,
              opacity: ramp(frame, 452, 18),
            }}
          >
            <Wordmark size={168} />
            <MonoTag
              text="INFRAESTRUTURA DE RECEITA PARA O AFTERMARKET AUTOMOTIVO"
              start={468}
              size={TYPE.monoBig}
              color={C.muted}
              framesPerChar={1.1}
            />
          </div>

          <MonoTag
            text="VALORES MARCADOS COMO HIPÓTESE OU SIMULAÇÃO EXIGEM VALIDAÇÃO EM CAMPO"
            start={500}
            size={TYPE.footer}
            color={C.faint}
            framesPerChar={0.6}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: SAFE,
              textAlign: "center",
            }}
          />
        </AbsoluteFill>
      </Cut>

      {/* corte para o preto */}
      <Cut from={590} to={600}>
        <AbsoluteFill style={{ backgroundColor: C.bg }} />
      </Cut>
    </Scene>
  );
};
