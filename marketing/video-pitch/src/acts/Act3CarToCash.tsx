import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, SAFE, STROKE, TYPE, W } from "../theme";
import { ramp, rnd, shake } from "../lib/anim";
import { Cut, Scene } from "../components/Scene";
import { ActPlate } from "../components/ActPlate";
import { LineCar, MiniCar } from "../components/LineCar";
import { MonoTag, OdometerNumber, SerifLine, StrikeWord } from "../components/Text";
import { Chip, CornerCard, HonestyPill } from "../components/CornerCard";
import { Stepper } from "../components/ChainTrack";
import { Drain, Tray } from "../components/Particles";
import {
  Bell,
  FunnelBars,
  Gear,
  PhoneFrame,
  TimerRing,
} from "../components/Machines";
import { DrawPath } from "../components/DrawPath";
import { DISPLAY, MONO } from "../fonts";

export const ACT3_FRAMES = 3330;

const STEPS = [
  "VEÍCULO",
  "DIAGNÓSTICO",
  "ORÇAMENTO",
  "APROVAÇÃO",
  "SERVIÇO",
  "PAGAMENTO",
  "PÓS-VENDA",
];

/* ---------------------------------------------------------------- 3.2 */

const CAR_W = 680;
const CAR_LEFT = 960 - 680 / 2;
const CAR_TOP = 196;
const RELEASE = 1060;
const CATCH = 1140;
const QUEUE = 1190;
const TRAY_Y = 876;
const N_P = 14;

const climaxParticle = (i: number, frame: number) => {
  const t0 = RELEASE + i * 5;
  const x0 = 700 + (i / (N_P - 1)) * 500 + (rnd(i * 5.3) - 0.5) * 20;
  const fall = Math.max(0, Math.min(1, (frame - t0) / 52));
  const yFall = 762 + 352 * fall * fall;
  const caught = frame >= CATCH;
  const y = caught ? Math.min(yFall, TRAY_Y - 10) : yFall;
  const slotX = 960 - 390 + (i / (N_P - 1)) * 780;
  const q = ramp(frame, QUEUE, 40);
  const x = x0 + (slotX - x0) * q;
  const visible = frame >= t0;
  const landed = !caught && fall >= 1;
  return { x, y: y + (1 - q) * 0, visible, color: landed ? C.faint : C.accent };
};

/* ---------------------------------------------------------------- 3.4 */

const GEARS = [
  { cx: 610, label: "MOTOR 01", from: 1740 },
  { cx: 960, label: "MOTOR 02", from: 2070 },
  { cx: 1310, label: "MOTOR 03", from: 2400 },
];
const GEAR_Y = 418;
const GEAR_R = 190;

const EXEC_LINES = [
  "PROBLEMA: SERVIÇO X 11,4% ABAIXO DA MARGEM HISTÓRICA",
  "IMPACTO: R$ 6.200 NO MÊS",
  "CAUSA: FORNECEDOR ACIMA DO PREÇO COMPARÁVEL",
  "AÇÃO: TROCAR FORNECEDOR OU REAJUSTAR TABELA",
];

/* ---------------------------------------------------------------- 3.5 */

const FUNNEL = [
  { label: "DETECTADO", value: "R$ 42.800", w: 1 },
  { label: "QUALIFICADO", value: "R$ 29.600", w: 0.69 },
  { label: "TRABALHADO", value: "R$ 18.200", w: 0.43 },
  { label: "APROVADO", value: "R$ 9.400", w: 0.22 },
  { label: "REALIZADO", value: "R$ 8.100", w: 0.19 },
];

export const Act3CarToCash: React.FC = () => {
  const frame = useCurrentFrame();
  const quake = shake(frame, CATCH, 6, 8);

  const focus = GEARS.reduce(
    (acc, g, i) => (frame >= g.from ? i : acc),
    0
  );
  const spin = (frame - 1740) * 0.45;

  return (
    <Scene>
      <Cut from={0} to={120}>
        <ActPlate act={3} title="DO CARRO AO DINHEIRO" />
      </Cut>

      {/* 3.1 · as duas perguntas */}
      <Cut from={120} to={480}>
        <AbsoluteFill>
          <svg width={W} height={1080} style={{ position: "absolute", inset: 0 }}>
            <line
              x1={960}
              y1={190}
              x2={960}
              y2={190 + ramp(frame, 130, 18) * 430}
              stroke={C.borderStrong}
              strokeWidth={2}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              left: SAFE,
              top: 300,
              width: 760,
            }}
          >
            <StrikeWord
              text="Qual é a ordem de serviço?"
              start={210}
              size={46}
              font="serif"
              color={C.faint}
            />
          </div>
          <div style={{ position: "absolute", left: 1010, top: 288, width: 814 }}>
            <SerifLine
              text="Quanto dinheiro existe nesse carro?"
              start={250}
              size={52}
              accent="dinheiro"
              maxWidth={814}
            />
          </div>
          <div style={{ position: "absolute", left: SAFE, top: 742 }}>
            <Stepper
              steps={STEPS}
              frame={frame}
              start={300}
              every={20}
              width={W - SAFE * 2}
            />
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 3.2 · o exemplo, o climax */}
      <Cut from={480} to={1380}>
        <AbsoluteFill style={{ transform: `translateX(${quake}px)` }}>
          <Cut from={480} to={1195}>
            <AbsoluteFill style={{ opacity: 1 - ramp(frame, 1180, 14) }}>
              <MonoTag
                text="TROCA DE ÓLEO · R$ 350"
                start={496}
                size={TYPE.monoBig}
                color={C.muted}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 138,
                  textAlign: "center",
                }}
              />
              <div
                style={{ position: "absolute", left: CAR_LEFT, top: CAR_TOP }}
              >
                <LineCar
                  width={CAR_W}
                  draw={ramp(frame, 490, 26)}
                  active={[
                    ...(frame >= 680 ? (["freio"] as const) : []),
                    ...(frame >= 722 ? (["pneus"] as const) : []),
                    ...(frame >= 764 ? (["suspensao"] as const) : []),
                  ]}
                  pointLabels
                  scan={
                    frame >= 580 && frame < 664
                      ? ramp(frame, 580, 80)
                      : null
                  }
                />
              </div>

              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 540,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                }}
              >
                <OdometerNumber
                  value="+ R$ 2.780"
                  start={820}
                  dur={40}
                  size={150}
                  color={C.accent}
                />
                <HonestyPill kind="SIMULACAO" start={866} />
              </div>

              <div style={{ position: "absolute", left: 1476, top: 196 }}>
                <div
                  style={{
                    opacity: ramp(frame, 930, 16),
                    transform: `translateX(${(1 - ramp(frame, 930, 16)) * 60}px)`,
                  }}
                >
                  <PhoneFrame w={300} h={520} draw={ramp(frame, 934, 22)}>
                    <MonoTag
                      text="APROVAR?"
                      start={962}
                      size={20}
                      color={C.text}
                    />
                    <div style={{ marginTop: 22 }}>
                      {[
                        { l: "ÓLEO", ok: true },
                        { l: "PASTILHAS", ok: false },
                        { l: "ALINHAMENTO", ok: false },
                        { l: "AMORTECEDORES", ok: false },
                      ].map((r, i) => (
                        <div
                          key={r.l}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            marginBottom: 16,
                            opacity: ramp(frame, 978 + i * 8, 10),
                          }}
                        >
                          <div
                            style={{
                              width: 18,
                              height: 18,
                              border: `2px solid ${
                                r.ok && frame >= 1026 ? C.accent : C.borderStrong
                              }`,
                              backgroundColor:
                                r.ok && frame >= 1026 ? C.accent : "transparent",
                            }}
                          />
                          <span
                            style={{
                              fontFamily: MONO,
                              fontSize: 16,
                              letterSpacing: "0.12em",
                              color:
                                r.ok && frame >= 1026 ? C.text : C.faint,
                            }}
                          >
                            {r.l}
                          </span>
                        </div>
                      ))}
                    </div>
                  </PhoneFrame>
                </div>
              </div>
            </AbsoluteFill>
          </Cut>

          <svg width={W} height={1080} style={{ position: "absolute", inset: 0 }}>
            <Tray
              cx={960}
              cy={TRAY_Y}
              w={880}
              slide={ramp(frame, CATCH - 16, 22)}
              label="FILA DE RECUPERAÇÃO"
            />
            {Array.from({ length: N_P }, (_, i) => {
              const p = climaxParticle(i, frame);
              if (!p.visible) return null;
              return <circle key={i} cx={p.x} cy={p.y} r={6} fill={p.color} />;
            })}
          </svg>

          <Cut from={1188} to={1380}>
            <div style={{ position: "absolute", left: SAFE, top: 380 }}>
              <SerifLine
                text="O cliente aprovou só o óleo."
                start={1192}
                outAt={1266}
                maxWidth={1400}
              />
            </div>
            <div style={{ position: "absolute", left: SAFE, top: 380 }}>
              <SerifLine
                text="Os R$ 2.780 não desaparecem. Entram na fila."
                start={1278}
                accent="fila."
                maxWidth={1400}
              />
            </div>
          </Cut>
        </AbsoluteFill>
      </Cut>

      {/* 3.3 · como o mecanico usa */}
      <Cut from={1380} to={1740}>
        <AbsoluteFill>
          <svg width={W} height={1080} style={{ position: "absolute", inset: 0 }}>
            <DrawPath
              d="M 714 114 L 1206 114 L 1206 986 L 714 986 L 714 114"
              p={ramp(frame, 1420, 230) * 0.82}
              stroke={C.accent}
              width={4}
            />
          </svg>

          <div style={{ position: "absolute", left: 750, top: 150 }}>
            <PhoneFrame w={420} h={800} draw={ramp(frame, 1388, 24)}>
              <div
                style={{
                  border: `1px solid ${C.border}`,
                  padding: "14px 16px",
                  marginBottom: 24,
                }}
              >
                <MonoTag
                  text="PLACA"
                  start={1408}
                  size={14}
                  color={C.faint}
                />
                <MonoTag
                  text="RTX4F21"
                  start={1418}
                  size={28}
                  color={C.text}
                  cursor
                  framesPerChar={4}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 10,
                  marginBottom: 26,
                }}
              >
                {["FREIO", "SUSPENSÃO", "ÓLEO", "PNEUS", "ELÉTRICA"].map(
                  (c, i) => (
                    <Chip
                      key={c}
                      label={c}
                      start={1470 + i * 16}
                      on={frame >= 1470 + i * 16 + 8}
                      size={14}
                    />
                  )
                )}
              </div>
              <svg width={120} height={64} style={{ marginBottom: 14 }}>
                <DrawPath
                  d="M 10 54 L 10 20 L 36 20 L 44 8 L 76 8 L 84 20 L 110 20 L 110 54 Z"
                  p={ramp(frame, 1560, 14)}
                  width={2.5}
                />
                <circle
                  cx={60}
                  cy={36}
                  r={13}
                  fill="none"
                  stroke={C.text}
                  strokeWidth={2.5}
                  opacity={ramp(frame, 1570, 10)}
                />
              </svg>
              <div>
                {[
                  "ORÇAMENTO 0412",
                  "ÓLEO 5W30 ........ R$ 350",
                  "PASTILHAS ........ R$ 980",
                  "ALINHAMENTO ...... R$ 420",
                  "AMORTECEDORES .. R$ 1.380",
                ].map((l, i) => (
                  <MonoTag
                    key={l}
                    text={l}
                    start={1604 + i * 16}
                    size={15}
                    color={i === 0 ? C.muted : C.text}
                    framesPerChar={0.8}
                    style={{ marginBottom: 10 }}
                  />
                ))}
              </div>
            </PhoneFrame>
          </div>

          {frame === 1588 ? (
            <AbsoluteFill style={{ backgroundColor: C.text }} />
          ) : null}

          <div style={{ position: "absolute", left: SAFE, top: 420 }}>
            <MonoTag
              text="MENOS DE 1 MINUTO"
              start={1690}
              size={TYPE.monoBig}
              color={C.accent}
              cursor
            />
          </div>

          <div style={{ position: "absolute", left: 1270, top: 440, width: 554 }}>
            <SerifLine
              text="No celular. Em menos de um minuto."
              start={1644}
              size={48}
              maxWidth={554}
            />
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 3.4 · os tres motores */}
      <Cut from={1740} to={2730}>
        <AbsoluteFill>
          <MonoTag
            text={GEARS[focus].label}
            start={GEARS[focus].from}
            size={TYPE.monoBig}
            color={C.accent}
            cursor
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 168,
              textAlign: "center",
            }}
          />

          <svg width={W} height={1080} style={{ position: "absolute", inset: 0 }}>
            {GEARS.map((g, i) => (
              <g key={i} opacity={focus === i ? 1 : 0.42}>
                <Gear
                  cx={g.cx}
                  cy={GEAR_Y}
                  r={GEAR_R}
                  teeth={16}
                  rotation={i % 2 === 0 ? spin : -spin}
                  color={focus === i ? C.text : C.faint}
                  draw={ramp(frame, 1748 + i * 12, 26)}
                />
              </g>
            ))}

            {/* motor 01 · a seta circular que devolve a particula */}
            {focus === 0 ? (
              <g>
                <DrawPath
                  d="M 610 328 A 90 90 0 1 1 536 462"
                  p={ramp(frame, 1800, 20)}
                  stroke={C.accent}
                  width={3}
                />
                <path
                  d="M 536 462 l 16 -6 l -2 16 Z"
                  fill={C.accent}
                  opacity={ramp(frame, 1818, 8)}
                />
                {(() => {
                  const t = ((frame - 1820) % 90) / 90;
                  if (frame < 1820) return null;
                  const a = -90 + t * 300;
                  const rad = (a * Math.PI) / 180;
                  return (
                    <circle
                      cx={610 + Math.cos(rad) * 90}
                      cy={GEAR_Y + Math.sin(rad) * 90}
                      r={7}
                      fill={C.accentStrong}
                    />
                  );
                })()}
              </g>
            ) : null}

            {/* motor 03 · o anel de calendario */}
            {focus === 2 ? (
              <g>
                <TimerRing
                  cx={1310}
                  cy={GEAR_Y}
                  r={96}
                  p={ramp(frame, 2440, 150)}
                />
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (i / 12) * 360 - 90;
                  const rad = (a * Math.PI) / 180;
                  return (
                    <line
                      key={i}
                      x1={1310 + Math.cos(rad) * 86}
                      y1={GEAR_Y + Math.sin(rad) * 86}
                      x2={1310 + Math.cos(rad) * 96}
                      y2={GEAR_Y + Math.sin(rad) * 96}
                      stroke={C.border}
                      strokeWidth={2}
                    />
                  );
                })}
              </g>
            ) : null}
          </svg>

          {/* faixa de detalhe */}
          <Cut from={1740} to={2070}>
            <AbsoluteFill>
              <svg
                width={W}
                height={1080}
                style={{ position: "absolute", inset: 0 }}
              >
                <Drain cx={520} cy={760} w={300} p={ramp(frame, 1830, 14)} />
                <DrawPath
                  d="M 520 742 C 620 640 1200 640 1300 742"
                  p={ramp(frame, 1856, 24)}
                  stroke={C.accent}
                  width={3}
                />
                <path
                  d="M 1300 742 l -14 -10 l -2 18 Z"
                  fill={C.accent}
                  opacity={ramp(frame, 1878, 8)}
                />
                {(() => {
                  if (frame < 1890) return null;
                  const t = ((frame - 1890) % 80) / 80;
                  const x = 520 + (1300 - 520) * t;
                  const y = 742 - Math.sin(t * Math.PI) * 100;
                  return <circle cx={x} cy={y} r={8} fill={C.accent} />;
                })()}
              </svg>
              <div style={{ position: "absolute", left: 1270, top: 690 }}>
                <MiniCar width={180} spin={-(frame - 1890) * 3} />
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 902,
                  textAlign: "center",
                }}
              >
                <SerifLine
                  text="Recupera o que foi conquistado e não convertido."
                  start={1790}
                  align="center"
                  size={46}
                />
              </div>
            </AbsoluteFill>
          </Cut>

          <Cut from={2070} to={2400}>
            <AbsoluteFill>
              <div style={{ position: "absolute", left: 360, top: 648 }}>
                <CornerCard
                  w={1200}
                  h={228}
                  start={2086}
                  accent
                  fill={C.surface}
                  style={{ padding: "22px 30px" }}
                >
                  {EXEC_LINES.map((l, i) => (
                    <MonoTag
                      key={i}
                      text={l}
                      start={2100 + i * 28}
                      size={19}
                      color={i === 3 ? C.accent : C.text}
                      framesPerChar={0.5}
                      style={{ marginBottom: 14 }}
                    />
                  ))}
                  <HonestyPill
                    kind="HIPOTESE"
                    start={2224}
                    size={14}
                    style={{ position: "absolute", right: 24, bottom: 16 }}
                  />
                </CornerCard>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 902,
                  textAlign: "center",
                }}
              >
                <SerifLine
                  text="Nunca só um gráfico. Problema, impacto, causa e ação."
                  start={2250}
                  align="center"
                  size={46}
                />
              </div>
            </AbsoluteFill>
          </Cut>

          <Cut from={2400} to={2730}>
            <AbsoluteFill>
              <div
                style={{
                  position: "absolute",
                  left: 260,
                  top: 672,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <MonoTag
                  text="ODÔMETRO"
                  start={2420}
                  size={16}
                  color={C.faint}
                />
                <OdometerNumber
                  value="140.000"
                  start={2430}
                  dur={120}
                  size={104}
                  color={C.accent}
                />
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 1180,
                  top: 676,
                }}
              >
                <MonoTag
                  text="CICLO DE 12 MESES"
                  start={2440}
                  size={16}
                  color={C.faint}
                />
                <svg width={200} height={160} style={{ marginTop: 8 }}>
                  <TimerRing cx={100} cy={76} r={62} p={ramp(frame, 2440, 150)} />
                </svg>
              </div>
              <svg
                width={W}
                height={1080}
                style={{ position: "absolute", inset: 0 }}
              >
                <Bell cx={960} cy={760} s={44} ring={ramp(frame, 2600, 26)} />
              </svg>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 902,
                  textAlign: "center",
                }}
              >
                <SerifLine
                  text="Avisa quando a próxima manutenção chegou."
                  start={2620}
                  align="center"
                  size={46}
                />
              </div>
            </AbsoluteFill>
          </Cut>
        </AbsoluteFill>
      </Cut>

      {/* 3.5 · a cadeia da honestidade */}
      <Cut from={2730} to={3330}>
        <AbsoluteFill>
          <HonestyPill
            kind="SIMULACAO"
            note="UM MÊS · OFICINA MÉDIA"
            start={2744}
            style={{ position: "absolute", left: SAFE, top: 146 }}
          />
          <div style={{ position: "absolute", left: SAFE, top: 224 }}>
            <FunnelBars
              items={FUNNEL}
              start={2756}
              every={24}
              width={1120}
              barH={58}
              gap={24}
              dimAt={2976}
              keepIndex={4}
            />
          </div>
          <div style={{ position: "absolute", left: SAFE, top: 812 }}>
            <SerifLine
              text="Detectado não é receita."
              start={3086}
              outAt={3168}
              size={TYPE.narratorBig}
            />
          </div>
          <div style={{ position: "absolute", left: SAFE, top: 812 }}>
            <SerifLine
              text="Só o realizado é."
              start={3180}
              accent="realizado"
              size={TYPE.narratorBig}
            />
          </div>
          <div
            style={{
              position: "absolute",
              right: SAFE,
              top: 320,
              fontFamily: DISPLAY,
              fontWeight: 900,
              fontSize: 34,
              letterSpacing: "0.04em",
              color: C.border,
              writingMode: "vertical-rl",
              opacity: ramp(frame, 2900, 20),
            }}
          >
            CADEIA DA HONESTIDADE
          </div>
        </AbsoluteFill>
      </Cut>
    </Scene>
  );
};
