import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, SAFE, TYPE, W } from "../theme";
import { ramp, rnd } from "../lib/anim";
import { Cut, Scene } from "../components/Scene";
import { ActPlate } from "../components/ActPlate";
import { LineCarFront, MiniCar } from "../components/LineCar";
import { MonoTag, SerifLine, StrikeWord } from "../components/Text";
import { Chip, CornerCard, HonestyPill } from "../components/CornerCard";
import { Shop } from "../components/Machines";
import { DrawPath } from "../components/DrawPath";
import { DISPLAY, MONO } from "../fonts";

export const ACT4_FRAMES = 1440;

const PLATE = { x: 236, y: 500, w: 160, h: 56 };
const PLATE_CX = PLATE.x + PLATE.w / 2;
const PLATE_CY = PLATE.y + PLATE.h / 2;
const QR_N = 9;
const QR_CELL = 15;
const QR_X = PLATE_CX - (QR_N * QR_CELL) / 2;
const QR_Y = PLATE_CY - (QR_N * QR_CELL) / 2;

const TIMELINE = [
  {
    when: "HÁ 14 MESES",
    what: "Vibração dianteira relatada",
    at: 300,
    top: 624,
    accent: false,
  },
  {
    when: "HÁ 13 MESES",
    what: "Amortecedores substituídos · garantia de 12 meses",
    at: 370,
    top: 414,
    accent: false,
  },
  {
    when: "HOJE",
    what: "Sintoma semelhante volta a aparecer",
    at: 440,
    top: 204,
    accent: true,
  },
];

const SEGMENTS = [
  { label: "Orçamentos não aprovados", value: "R$ 380 MIL", w: 0.5205 },
  { label: "Clientes sem retorno", value: "R$ 170 MIL", w: 0.2329 },
  { label: "Serviços adicionais", value: "R$ 95 MIL", w: 0.1301 },
  { label: "Margem abaixo do alvo", value: "R$ 48 MIL", w: 0.0658 },
  { label: "Retrabalho e garantia", value: "R$ 37 MIL", w: 0.0507 },
];

const BAR_W = W - SAFE * 2;
const CHAIN = [
  "DETECTADO",
  "QUALIFICADO",
  "TRABALHADO",
  "APROVADO",
  "REALIZADO",
];

export const Act4Passport: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <Scene>
      <Cut from={0} to={120}>
        <ActPlate act={4} title="O VEÍCULO GANHA IDENTIDADE" />
      </Cut>

      {/* 4.1 · vehicle passport */}
      <Cut from={120} to={840}>
        <AbsoluteFill>
          <Cut from={120} to={624}>
            <AbsoluteFill>
              <div style={{ position: "absolute", left: 160, top: 250 }}>
                <LineCarFront width={300} draw={ramp(frame, 132, 24)} />
              </div>

              <svg
                width={W}
                height={1080}
                style={{ position: "absolute", inset: 0 }}
              >
                <g opacity={1 - ramp(frame, 218, 14)}>
                  <DrawPath
                    d={`M ${PLATE.x} ${PLATE.y} L ${PLATE.x + PLATE.w} ${PLATE.y} L ${PLATE.x + PLATE.w} ${PLATE.y + PLATE.h} L ${PLATE.x} ${PLATE.y + PLATE.h} Z`}
                    p={ramp(frame, 176, 16)}
                    width={2.5}
                  />
                  <text
                    x={PLATE_CX}
                    y={PLATE_CY + 9}
                    fill={C.text}
                    textAnchor="middle"
                    opacity={ramp(frame, 196, 10)}
                    style={{
                      fontFamily: MONO,
                      fontSize: 26,
                      letterSpacing: "0.12em",
                    }}
                  >
                    RTX4F21
                  </text>
                </g>
                {Array.from({ length: QR_N * QR_N }, (_, k) => {
                  const r = Math.floor(k / QR_N);
                  const c = k % QR_N;
                  const finder =
                    (r < 3 && c < 3) ||
                    (r < 3 && c >= QR_N - 3) ||
                    (r >= QR_N - 3 && c < 3);
                  const on = finder || rnd(k * 2.7) > 0.5;
                  if (!on) return null;
                  const p = ramp(frame, 222 + k * 1.4, 6);
                  if (p <= 0) return null;
                  return (
                    <rect
                      key={k}
                      x={QR_X + c * QR_CELL}
                      y={QR_Y + r * QR_CELL}
                      width={QR_CELL - 3}
                      height={QR_CELL - 3}
                      fill={C.accent}
                      opacity={p}
                    />
                  );
                })}
                <DrawPath
                  d={`M ${QR_X + QR_N * QR_CELL + 16} ${PLATE_CY} L 700 ${PLATE_CY}`}
                  p={ramp(frame, 272, 20)}
                  stroke={C.accent}
                  width={2}
                />
                <line
                  x1={700}
                  y1={760}
                  x2={700}
                  y2={760 - ramp(frame, 290, 40) * 540}
                  stroke={C.borderStrong}
                  strokeWidth={2}
                />
              </svg>

              <MonoTag
                text="RTX4F21 · VEHICLE PASSPORT"
                start={204}
                size={TYPE.monoSmall}
                color={C.faint}
                style={{ position: "absolute", left: 160, top: 648 }}
              />

              {TIMELINE.map((t, i) => (
                <div
                  key={i}
                  style={{ position: "absolute", left: 756, top: t.top }}
                >
                  <CornerCard
                    w={1040}
                    h={152}
                    start={t.at}
                    accent={t.accent}
                    fill={C.surface}
                    style={{ padding: "22px 28px" }}
                  >
                    <div
                      style={{
                        fontFamily: MONO,
                        fontSize: 19,
                        letterSpacing: "0.12em",
                        color: t.accent ? C.accent : C.muted,
                      }}
                    >
                      {t.when}
                    </div>
                    <div
                      style={{
                        marginTop: 14,
                        fontFamily: "inherit",
                        fontSize: 36,
                        color: C.text,
                      }}
                    >
                      <SerifLine
                        text={t.what}
                        start={t.at + 10}
                        size={36}
                        maxWidth={980}
                      />
                    </div>
                  </CornerCard>
                  <svg
                    width={60}
                    height={20}
                    style={{ position: "absolute", left: -58, top: 70 }}
                  >
                    <line
                      x1={0}
                      y1={10}
                      x2={56}
                      y2={10}
                      stroke={t.accent ? C.accent : C.borderStrong}
                      strokeWidth={2}
                      opacity={ramp(frame, t.at, 10)}
                    />
                  </svg>
                </div>
              ))}
            </AbsoluteFill>
          </Cut>

          {/* o carro troca de oficina e o historico vai junto */}
          <Cut from={624} to={840}>
            <AbsoluteFill>
              <svg
                width={W}
                height={1080}
                style={{ position: "absolute", inset: 0 }}
              >
                <Shop
                  x={200}
                  y={540}
                  w={300}
                  h={240}
                  label="OFICINA A"
                  draw={ramp(frame, 630, 20)}
                />
                <Shop
                  x={1420}
                  y={540}
                  w={300}
                  h={240}
                  label="OFICINA B"
                  draw={ramp(frame, 650, 20)}
                  accent
                />
                <line
                  x1={120}
                  y1={790}
                  x2={1800}
                  y2={790}
                  stroke={C.border}
                  strokeWidth={1}
                />
              </svg>

              {(() => {
                const t = ramp(frame, 690, 110);
                const x = interpolate(t, [0, 1], [430, 1400]);
                return (
                  <div style={{ position: "absolute", left: x, top: 676 }}>
                    <div
                      style={{
                        position: "absolute",
                        left: 10,
                        top: -118,
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                      }}
                    >
                      {TIMELINE.map((tl, i) => (
                        <div
                          key={i}
                          style={{
                            width: 200,
                            height: 26,
                            border: `1px solid ${
                              tl.accent ? C.accent : C.border
                            }`,
                            backgroundColor: C.surface,
                            fontFamily: MONO,
                            fontSize: 12,
                            letterSpacing: "0.12em",
                            color: tl.accent ? C.accent : C.faint,
                            padding: "5px 8px",
                            boxSizing: "border-box",
                          }}
                        >
                          {tl.when}
                        </div>
                      ))}
                    </div>
                    <MiniCar width={220} spin={-t * 1600} />
                  </div>
                );
              })()}
            </AbsoluteFill>
          </Cut>

          <Cut from={636} to={840}>
            <div style={{ position: "absolute", left: SAFE, top: 180 }}>
              <SerifLine
                text="O histórico acompanha o carro."
                start={648}
                outAt={722}
                maxWidth={1400}
              />
            </div>
            <div style={{ position: "absolute", left: SAFE, top: 180 }}>
              <SerifLine
                text="Mesmo quando ele muda de oficina."
                start={734}
                maxWidth={1400}
              />
            </div>
          </Cut>
        </AbsoluteFill>
      </Cut>

      {/* 4.2 · concessionaria */}
      <Cut from={840} to={1440}>
        <AbsoluteFill>
          <div style={{ position: "absolute", left: SAFE, top: 168 }}>
            <CornerCard
              w={BAR_W}
              h={100}
              start={852}
              fill={C.surface}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 34px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  fontFamily: DISPLAY,
                  fontWeight: 900,
                  fontSize: 54,
                  letterSpacing: "0.04em",
                  color: C.muted,
                }}
              >
                DMS
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                {["ROS", "PEÇAS", "MÃO DE OBRA", "CLIENTES"].map((c, i) => (
                  <Chip key={c} label={c} start={874 + i * 8} size={16} />
                ))}
              </div>
              {frame >= 884 && frame < 952 ? (
                <div
                  style={{
                    position: "absolute",
                    left: ramp(frame, 884, 64) * BAR_W,
                    top: 0,
                    bottom: 0,
                    width: 3,
                    backgroundColor: C.accent,
                  }}
                />
              ) : null}
            </CornerCard>
          </div>

          <Cut from={840} to={1300}>
            <AbsoluteFill style={{ opacity: 1 - ramp(frame, 1288, 12) }}>
              <div
                style={{
                  position: "absolute",
                  left: SAFE,
                  top: 322,
                  display: "flex",
                  height: 86,
                }}
              >
                {SEGMENTS.map((s, i) => {
                  const p = ramp(frame, 966 + i * 34, 18);
                  return (
                    <div
                      key={i}
                      style={{
                        width: BAR_W * s.w * p,
                        height: "100%",
                        marginRight: 3,
                        backgroundColor: C.accent,
                        opacity: 1 - i * 0.14,
                        boxSizing: "border-box",
                      }}
                    />
                  );
                })}
              </div>

              <div
                style={{
                  position: "absolute",
                  left: SAFE,
                  top: 452,
                }}
              >
                {SEGMENTS.map((s, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 18,
                      marginBottom: 14,
                      opacity: ramp(frame, 972 + i * 34, 14),
                    }}
                  >
                    <span
                      style={{
                        fontFamily: MONO,
                        fontSize: 16,
                        letterSpacing: "0.12em",
                        color: C.faint,
                        width: 34,
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      style={{
                        fontFamily: MONO,
                        fontSize: 22,
                        letterSpacing: "0.12em",
                        color: C.accent,
                        width: 200,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {s.value}
                    </span>
                    <SerifLine
                      text={s.label}
                      start={974 + i * 34}
                      size={30}
                      color={C.muted}
                    />
                  </div>
                ))}
              </div>
            </AbsoluteFill>
          </Cut>

          <div
            style={{
              position: "absolute",
              left: SAFE,
              top: 730,
              display: "flex",
              alignItems: "center",
              gap: 28,
              opacity: ramp(frame, 1152, 16),
            }}
          >
            <div
              style={{
                fontFamily: DISPLAY,
                fontWeight: 900,
                fontSize: 86,
                letterSpacing: "0.04em",
                color: C.accent,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              R$ 730 MIL
            </div>
            <StrikeWord text="DETECTADOS" start={1304} size={86} />
            <HonestyPill
              kind="SIMULACAO"
              note="1.200 ROS/MÊS"
              start={1172}
            />
          </div>

          <Cut from={1326} to={1440}>
            <div
              style={{
                position: "absolute",
                left: SAFE,
                top: 352,
                display: "flex",
                alignItems: "center",
                gap: 18,
              }}
            >
              {CHAIN.map((c, i) => (
                <React.Fragment key={c}>
                  {i > 0 ? (
                    <span
                      style={{
                        fontFamily: MONO,
                        fontSize: 26,
                        color: C.borderStrong,
                        opacity: ramp(frame, 1332 + i * 12, 10),
                      }}
                    >
                      {"→"}
                    </span>
                  ) : null}
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 26,
                      letterSpacing: "0.12em",
                      color: i === CHAIN.length - 1 ? C.accent : C.muted,
                      opacity: ramp(frame, 1330 + i * 12, 10),
                    }}
                  >
                    {c}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </Cut>

          <div style={{ position: "absolute", left: SAFE, top: 874 }}>
            <SerifLine
              text="Não substituímos o DMS. Lemos o que ele deixa escapar."
              start={1190}
              size={44}
              maxWidth={1500}
            />
          </div>
        </AbsoluteFill>
      </Cut>
    </Scene>
  );
};
