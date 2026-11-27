import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SAFE, TYPE, W } from "../theme";
import { ramp, needle, rnd } from "../lib/anim";
import { Cut, Scene } from "../components/Scene";
import { ActPlate } from "../components/ActPlate";
import { GiraxDial } from "../components/GiraxDial";
import { MiniCar } from "../components/LineCar";
import { MonoTag, OdometerNumber, SerifLine } from "../components/Text";
import { CornerCard, HonestyPill } from "../components/CornerCard";
import { Gear } from "../components/Machines";
import { DrawPath } from "../components/DrawPath";
import { MONO } from "../fonts";

export const ACT5_FRAMES = 1980;

/* ------------------------------------------------------------- 5.1 */

const ZONE_W = (W - SAFE * 2 - 24) / 2;
const ZONES = [
  {
    title: "ERP / DMS",
    names: ["LINX DMS"],
    left: SAFE,
    top: 230,
    at: 140,
    empty: false,
    scribble: false,
  },
  {
    title: "SOFTWARE DE OFICINA",
    names: [
      "BRUNING",
      "OFICINA INTELIGENTE",
      "OFICINA INTEGRADA",
      "WORKMOTOR",
      "TEKMETRIC",
      "AUTOLEAP",
      "SHOPMONKEY",
    ],
    left: SAFE + ZONE_W + 24,
    top: 230,
    at: 180,
    empty: false,
    scribble: false,
  },
  {
    title: "WHATSAPP E PLANILHA",
    names: [],
    left: SAFE,
    top: 578,
    at: 220,
    empty: false,
    scribble: true,
  },
  {
    title: "REVENUE & MARGIN INTELLIGENCE",
    names: [],
    left: SAFE + ZONE_W + 24,
    top: 578,
    at: 260,
    empty: true,
    scribble: false,
  },
];

/* ------------------------------------------------------------- 5.2 */

const LADDER = [
  "OFICINA INDEPENDENTE",
  "CENTRO AUTOMOTIVO",
  "CONCESSIONÁRIA INDEPENDENTE",
  "GRUPO DE CONCESSIONÁRIAS",
  "REDES NACIONAIS",
];
const STEP_W = 300;
const TREAD = 280;
const STEP_H = 122;
const STEP_X0 = 190;
const STEP_Y0 = 856;
const stepX = (i: number) => STEP_X0 + i * STEP_W;
const stepY = (i: number) => STEP_Y0 - i * STEP_H;

/* ------------------------------------------------------------- 5.3 */

const TIERS = [
  { value: "R$ 199", at: 1100 },
  { value: "R$ 399", at: 1150 },
  { value: "R$ 799", at: 1200 },
  { value: "R$ 1.500 A 2.500", at: 1250 },
  { value: "R$ 2.500 A 5.000", at: 1300 },
  { value: "R$ 5.000 A 10.000+", at: 1350 },
];

/* ------------------------------------------------------------- 5.4 */

const TRAIN = [
  "FOUNDER-LED SALES",
  "MVP",
  "3 CLIENTES",
  "PROVA DE ROI",
  "1º PAGAMENTO",
  "10 CLIENTES",
  "REFINAR",
  "50 CLIENTES",
  "1ª EQUIPE",
  "100 CLIENTES",
  "EXPANSÃO",
];
const T_R = 68;
const T_GAP = 128;
const T_X0 = 320;
const T_Y = 470;
const ROI = 3;

export const Act5Business: React.FC = () => {
  const frame = useCurrentFrame();

  const tier = TIERS.reduce((acc, t, i) => (frame >= t.at ? i : acc), -1);
  const tierProg =
    tier < 0
      ? 0
      : needle(frame, TIERS[tier].at, Math.max(0, tier) / 6, (tier + 1) / 6);

  return (
    <Scene>
      <Cut from={0} to={120}>
        <ActPlate act={5} title="COMO ISSO VIRA EMPRESA" />
      </Cut>

      {/* 5.1 · concorrencia */}
      <Cut from={120} to={720}>
        <AbsoluteFill>
          {ZONES.map((z, zi) => (
            <div key={zi} style={{ position: "absolute", left: z.left, top: z.top }}>
              <CornerCard
                w={ZONE_W}
                h={320}
                start={z.at}
                accent={z.empty}
                fill={z.empty ? C.bg : C.surface}
                style={{ padding: "24px 28px", overflow: "hidden" }}
              >
                <div
                  style={{
                    fontFamily: MONO,
                    fontSize: 20,
                    letterSpacing: "0.12em",
                    color: z.empty ? C.accent : C.muted,
                  }}
                >
                  {z.title}
                </div>

                {z.names.length ? (
                  <div
                    style={{
                      marginTop: 22,
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px 22px",
                    }}
                  >
                    {z.names.map((n, i) => (
                      <span
                        key={n}
                        style={{
                          fontFamily: MONO,
                          fontSize: 15,
                          letterSpacing: "0.12em",
                          textTransform: "none",
                          color: C.faint,
                          opacity: ramp(frame, z.at + 20 + i * 6, 10),
                        }}
                      >
                        {n.toLowerCase()}
                      </span>
                    ))}
                  </div>
                ) : null}

                {!z.empty ? (
                  <svg
                    width={ZONE_W}
                    height={200}
                    style={{ position: "absolute", left: 0, bottom: 0 }}
                  >
                    {z.scribble
                      ? Array.from({ length: 16 }, (_, i) => {
                          const x = 40 + rnd(i * 3.3 + zi) * (ZONE_W - 90);
                          const y = 40 + rnd(i * 7.7 + zi) * 120;
                          const p = ramp(frame, z.at + 14 + i * 4, 8);
                          return (
                            <DrawPath
                              key={i}
                              d={`M ${x} ${y} c 14 -12 26 14 40 2 c 12 -10 20 8 32 0`}
                              p={p}
                              stroke={C.faint}
                              width={2}
                            />
                          );
                        })
                      : Array.from({ length: 26 }, (_, i) => {
                          const x = 30 + rnd(i * 2.1 + zi * 5) * (ZONE_W - 60);
                          const y = 30 + rnd(i * 5.9 + zi * 3) * 150;
                          const p = ramp(frame, z.at + 10 + i * 3, 8);
                          return (
                            <circle
                              key={i}
                              cx={x}
                              cy={y}
                              r={5}
                              fill="none"
                              stroke={C.faint}
                              strokeWidth={2}
                              opacity={p * 0.8}
                            />
                          );
                        })}
                  </svg>
                ) : null}

                {z.empty ? (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: 96,
                      display: "flex",
                      justifyContent: "center",
                      opacity: ramp(frame, 420, 20),
                      transform: `scale(${0.7 + 0.3 * ramp(frame, 420, 20)})`,
                    }}
                  >
                    <GiraxDial size={150} progress={0.5556} />
                  </div>
                ) : null}
              </CornerCard>
            </div>
          ))}

          <div style={{ position: "absolute", left: SAFE, top: 140 }}>
            <SerifLine
              text="Um mercado cheio, numa camada vazia."
              start={520}
              accent="vazia."
              maxWidth={1400}
            />
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 5.2 · ICP */}
      <Cut from={720} to={1080}>
        <AbsoluteFill>
          <svg width={W} height={1080} style={{ position: "absolute", inset: 0 }}>
            {LADDER.map((_, i) => {
              const p = ramp(frame, 732 + i * 14, 16);
              const reached = frame >= 772 + i * 54;
              const col = reached ? C.accent : C.text;
              return (
                <g key={i}>
                  <DrawPath
                    d={`M ${stepX(i)} ${stepY(i)} L ${stepX(i) + TREAD} ${stepY(i)}`}
                    p={p}
                    stroke={col}
                    width={reached ? 4 : 2.5}
                  />
                  <DrawPath
                    d={`M ${stepX(i) + TREAD} ${stepY(i)} L ${stepX(i) + TREAD} ${stepY(i) - STEP_H}`}
                    p={p}
                    stroke={i === LADDER.length - 1 ? C.border : col}
                    width={2.5}
                  />
                </g>
              );
            })}
            {/* o degrau 5 tem um cadeado */}
            <g opacity={ramp(frame, 860, 16)}>
              <rect
                x={stepX(4) + TREAD - 64}
                y={stepY(4) - 42}
                width={46}
                height={38}
                fill="none"
                stroke={C.faint}
                strokeWidth={2.5}
              />
              <path
                d={`M ${stepX(4) + TREAD - 54} ${stepY(4) - 42} a 13 13 0 0 1 26 0`}
                fill="none"
                stroke={C.faint}
                strokeWidth={2.5}
              />
            </g>
          </svg>

          {LADDER.map((l, i) => (
            <div
              key={l}
              style={{
                position: "absolute",
                left: stepX(i) + 8,
                top: stepY(i) + 16,
                fontFamily: MONO,
                fontSize: 17,
                letterSpacing: "0.12em",
                color: frame >= 772 + i * 54 ? C.accent : C.faint,
                opacity: ramp(frame, 740 + i * 14, 12),
                whiteSpace: "nowrap",
              }}
            >
              {`0${i + 1} · ${l}`}
            </div>
          ))}

          {(() => {
            const step = Math.max(
              0,
              Math.min(4, Math.floor((frame - 772) / 54))
            );
            const sub = Math.max(0, Math.min(1, ((frame - 772) % 54) / 30));
            const x = stepX(step) + 26 + sub * 30;
            const y = stepY(step) - 62;
            if (frame < 760) return null;
            return (
              <div style={{ position: "absolute", left: x, top: y }}>
                <MiniCar width={160} spin={-(frame - 760) * 4} />
              </div>
            );
          })()}

          <div style={{ position: "absolute", left: SAFE, top: 150 }}>
            <SerifLine
              text="Uma escada, não uma lista. Cada degrau financia o próximo."
              start={956}
              maxWidth={1500}
            />
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 5.3 · modelo */}
      <Cut from={1080} to={1440}>
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 130, top: 300 }}>
            <GiraxDial
              size={500}
              progress={tierProg}
              ticks={TIERS.map((_, i) => ({
                at: (i + 1) / 6,
                on: i <= tier,
              }))}
              readingAt={(Math.max(0, tier) + 1) / 6}
            />
          </div>

          <div style={{ position: "absolute", left: 740, top: 330 }}>
            {tier >= 0 ? (
              <OdometerNumber
                value={TIERS[tier].value}
                start={TIERS[tier].at}
                dur={26}
                size={TIERS[tier].value.length > 9 ? 88 : 128}
                color={C.accent}
              />
            ) : null}
            <div style={{ marginTop: 28 }}>
              <HonestyPill
                kind="HIPOTESE"
                note="VALIDAR EM CAMPO"
                start={1112}
              />
            </div>
            <div style={{ marginTop: 40 }}>
              {TIERS.map((t, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: MONO,
                    fontSize: 20,
                    letterSpacing: "0.12em",
                    fontVariantNumeric: "tabular-nums",
                    color: i === tier ? C.accent : C.faint,
                    opacity: frame >= t.at ? 1 : 0.25,
                    marginBottom: 12,
                  }}
                >
                  {`FAIXA 0${i + 1} · ${t.value}`}
                </div>
              ))}
            </div>
          </div>

          <div style={{ position: "absolute", left: SAFE, top: 150 }}>
            <SerifLine
              text="Assinatura mensal. Por unidade, não por usuário."
              start={1356}
              accent="unidade,"
              maxWidth={1500}
            />
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 5.4 · zero capital */}
      <Cut from={1440} to={1980}>
        <AbsoluteFill>
          <svg width={W} height={1080} style={{ position: "absolute", inset: 0 }}>
            {TRAIN.map((_, i) => {
              const at = 1472 + i * 30;
              const started = frame >= at;
              const rot = started ? (frame - at) * 2.4 * (i % 2 === 0 ? 1 : -1) : 0;
              const on = i === ROI;
              return (
                <Gear
                  key={i}
                  cx={T_X0 + i * T_GAP}
                  cy={T_Y}
                  r={T_R}
                  teeth={11}
                  rotation={rot}
                  color={on ? C.accent : started ? C.text : C.faint}
                  width={on ? 3.4 : 2.5}
                  draw={ramp(frame, at - 12, 16)}
                />
              );
            })}
          </svg>

          {TRAIN.map((l, i) => (
            <div
              key={l}
              style={{
                position: "absolute",
                left: T_X0 + i * T_GAP - 10,
                top: T_Y + 92,
                height: 220,
                fontFamily: MONO,
                fontSize: 15,
                letterSpacing: "0.12em",
                color: i === ROI ? C.accent : C.faint,
                writingMode: "vertical-rl",
                opacity: ramp(frame, 1472 + i * 30, 12),
              }}
            >
              {l}
            </div>
          ))}

          <div
            style={{
              position: "absolute",
              left: T_X0 + ROI * T_GAP - 200,
              top: 206,
            }}
          >
            <CornerCard
              w={520}
              h={104}
              start={1624}
              accent
              fill={C.surface2}
              style={{ padding: "22px 26px" }}
            >
              <MonoTag
                text="DIAGNÓSTICO GRATUITO DE RECEITA PERDIDA"
                start={1636}
                size={17}
                color={C.accent}
                framesPerChar={0.8}
              />
            </CornerCard>
            <svg
              width={40}
              height={120}
              style={{ position: "absolute", left: 200, top: 104 }}
            >
              <line
                x1={10}
                y1={0}
                x2={10}
                y2={ramp(frame, 1646, 14) * 96}
                stroke={C.accent}
                strokeWidth={2}
              />
            </svg>
          </div>

          <div style={{ position: "absolute", left: SAFE, top: 836 }}>
            <SerifLine
              text="A venda nasce do número, não do discurso."
              start={1880}
              accent="número,"
              maxWidth={1500}
            />
          </div>
        </AbsoluteFill>
      </Cut>
    </Scene>
  );
};
