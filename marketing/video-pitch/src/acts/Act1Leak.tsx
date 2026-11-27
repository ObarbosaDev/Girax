import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, SAFE, TYPE, W } from "../theme";
import { ramp } from "../lib/anim";
import { Cut, Scene } from "../components/Scene";
import { ActPlate } from "../components/ActPlate";
import { ChainTrack, nodeCenter, trackWidth } from "../components/ChainTrack";
import { MiniCar } from "../components/LineCar";
import { MonoTag, OdometerNumber, SerifLine } from "../components/Text";
import { SerifNote } from "../components/Machines";
import {
  Drain,
  MoneyParticles,
  Particle,
  makeLeak,
} from "../components/Particles";

export const ACT1_FRAMES = 2280;

const NODES = [
  "CLIENTE",
  "DIAGNÓSTICO",
  "ORÇAMENTO",
  "APROVAÇÃO",
  "PEÇAS",
  "FORNECEDOR",
  "MECÂNICO",
  "SERVIÇO",
  "GARANTIA",
  "PAGAMENTO",
  "RETORNO",
  "???",
];

const MEDIUMS = ["WHATSAPP", "PAPEL", "LIGAÇÃO", "MEMÓRIA"];

const TOTAL = trackWidth(NODES.length);
const TRACK_Y = 60;

/** 1.1 · pan da esquerda para a direita, acompanhando o carro. */
const PAN_FROM = SAFE;
const PAN_TO = SAFE - (TOTAL - (W - SAFE * 2));

/** 1.2 · o trilho volta inteiro para a tela. */
const SCALE = (W - SAFE * 2) / TOTAL;
const SCALED_TOP = 280;
const crackX = (i: number) => SAFE + SCALE * nodeCenter(i);
const CRACK_Y = SCALED_TOP + SCALE * (TRACK_Y + 104) + 4;

const LEAKS: {
  node: number;
  at: number;
  label: string;
}[] = [
  { node: 2, at: 790, label: "Orçamento nunca aprovado" },
  { node: 7, at: 920, label: "Serviço identificado e não oferecido" },
  { node: 10, at: 1050, label: "Cliente que some" },
  { node: 4, at: 1180, label: "Peça comprada mais cara" },
  { node: 6, at: 1310, label: "Retrabalho sem medição" },
  { node: 9, at: 1440, label: "Desconto caso a caso" },
];

const DRAIN_Y = 880;

const PARTICLES: Particle[] = LEAKS.flatMap((l, i) =>
  makeLeak(
    crackX(l.node),
    CRACK_Y,
    960,
    DRAIN_Y - 6,
    22,
    l.at + 26,
    6,
    56,
    i + 2
  )
);

const NUMBERS = [
  {
    value: "76.429",
    label: "oficinas de reparação mecânica",
    source: "FONTE: SINDIREPA / CINAU",
    at: 1630,
  },
  {
    value: "R$ 46,6 BI",
    label: "de faturamento anual",
    source: "FONTE: SINDIREPA / CINAU",
    at: 1735,
  },
  {
    value: "8.010",
    label: "concessionárias",
    source: "FONTE: FENABRAVE",
    at: 1840,
  },
  {
    value: "2X",
    label: "de crescimento da reposição até 2040",
    source: "FONTE: MCKINSEY",
    at: 1945,
  },
];

const ALIGN_AT = 2050;

export const Act1Leak: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <Scene>
      <Cut from={0} to={120}>
        <ActPlate act={1} title="O DINHEIRO QUE ESCAPA" />
      </Cut>

      {/* 1.1 · a cadeia real */}
      <Cut from={120} to={780}>
        <AbsoluteFill>
          {(() => {
            const pan = interpolate(
              ramp(frame, 170, 560),
              [0, 1],
              [PAN_FROM, PAN_TO]
            );
            const carT = ramp(frame, 170, 560);
            const carX = carT * (TOTAL - 240);
            return (
              <div
                style={{
                  position: "absolute",
                  left: pan,
                  top: 500,
                  width: TOTAL,
                }}
              >
                <ChainTrack
                  nodes={NODES}
                  frame={frame}
                  revealFrom={130}
                  everyFrames={14}
                  mediums={MEDIUMS}
                  mediumFrom={160}
                  y={TRACK_Y}
                />
                <div
                  style={{
                    position: "absolute",
                    left: carX,
                    top: -70,
                  }}
                >
                  <MiniCar width={200} spin={-carT * 2400} />
                </div>
              </div>
            );
          })()}

          <div style={{ position: "absolute", left: SAFE, top: 220 }}>
            <SerifLine
              text="Uma operação caótica por padrão."
              start={150}
              outAt={398}
              maxWidth={1300}
            />
          </div>
          <div style={{ position: "absolute", left: SAFE, top: 220 }}>
            <SerifLine
              text="Cada passagem depende de WhatsApp, papel ou memória."
              start={412}
              outAt={762}
              maxWidth={1300}
            />
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 1.2 · os vazamentos */}
      <Cut from={780} to={1620}>
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: SAFE,
              top: SCALED_TOP,
              transform: `scale(${SCALE})`,
              transformOrigin: "left top",
            }}
          >
            <ChainTrack
              nodes={NODES}
              frame={frame}
              revealFrom={0}
              everyFrames={0}
              mediums={[]}
              y={TRACK_Y}
              cracks={LEAKS.map((l) => ({ index: l.node, at: l.at }))}
            />
          </div>

          {LEAKS.map((l, i) => {
            const vis =
              Math.min(
                ramp(frame, l.at + 6, 14),
                1 - ramp(frame, l.at + 96, 14)
              ) || 0;
            if (vis <= 0.01) return null;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: crackX(l.node),
                  top: 456,
                  width: 420,
                  marginLeft: -210,
                  textAlign: "center",
                  opacity: vis,
                }}
              >
                <SerifNote text={l.label} size={32} color={C.text} />
              </div>
            );
          })}

          <svg width={W} height={1080} style={{ position: "absolute", inset: 0 }}>
            <Drain cx={960} cy={DRAIN_Y} w={1180} label="NÃO MEDIDO" />
            <MoneyParticles items={PARTICLES} frame={frame} radius={5} />
          </svg>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 148,
              textAlign: "center",
            }}
          >
            <SerifLine
              text="O dinheiro existe. Ninguém mede."
              start={1472}
              align="center"
              size={TYPE.narratorBig}
              accent="dinheiro"
            />
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 1.3 · o tamanho */}
      <Cut from={1620} to={2280}>
        <AbsoluteFill>
          {NUMBERS.map((n, i) => {
            const vis =
              frame >= n.at &&
              frame < (i === NUMBERS.length - 1 ? ALIGN_AT : NUMBERS[i + 1].at);
            if (!vis) return null;
            return (
              <AbsoluteFill
                key={i}
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  gap: 26,
                }}
              >
                <OdometerNumber
                  value={n.value}
                  start={n.at}
                  dur={34}
                  size={TYPE.heroSmall}
                />
                <SerifLine
                  text={n.label}
                  start={n.at + 22}
                  size={42}
                  align="center"
                  color={C.muted}
                />
                <MonoTag
                  text={n.source}
                  start={n.at + 40}
                  size={TYPE.monoSmall}
                  color={C.faint}
                />
              </AbsoluteFill>
            );
          })}

          <Cut from={ALIGN_AT} to={2280}>
            <AbsoluteFill>
              <div
                style={{
                  position: "absolute",
                  left: SAFE,
                  right: SAFE,
                  top: 200,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                {NUMBERS.map((n, i) => {
                  const dim = ramp(frame, ALIGN_AT + 16 + i * 4, 18);
                  return (
                    <div
                      key={i}
                      style={{
                        opacity: interpolate(dim, [0, 1], [1, 0.55]),
                        color: dim > 0.5 ? C.faint : C.text,
                      }}
                    >
                      <OdometerNumber
                        value={n.value}
                        start={ALIGN_AT - 20}
                        dur={1}
                        size={56}
                        color={dim > 0.5 ? C.faint : C.text}
                      />
                      <div
                        style={{
                          marginTop: 10,
                          width: 340,
                          color: C.faint,
                        }}
                      >
                        <SerifNote text={n.label} size={22} color={C.faint} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ position: "absolute", left: SAFE, top: 540 }}>
                <SerifLine
                  text="Nenhuma fonte responde quanto disso foi conquistado e não convertido."
                  start={2062}
                  outAt={2172}
                  maxWidth={1420}
                />
              </div>
              <div style={{ position: "absolute", left: SAFE, top: 540 }}>
                <SerifLine
                  text="Essa ausência é a oportunidade."
                  start={2182}
                  accent="oportunidade."
                  maxWidth={1420}
                />
              </div>
            </AbsoluteFill>
          </Cut>
        </AbsoluteFill>
      </Cut>
    </Scene>
  );
};
