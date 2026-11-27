import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SAFE, TYPE, W } from "../theme";
import { ramp, rnd, shake } from "../lib/anim";
import { Cut, Scene } from "../components/Scene";
import { ActPlate } from "../components/ActPlate";
import { GiraxDial } from "../components/GiraxDial";
import { MonoTag, SerifLine } from "../components/Text";
import { CornerCard } from "../components/CornerCard";
import { GiroWipe } from "../components/GiroWipe";
import { DISPLAY, MONO } from "../fonts";

export const ACT6_FRAMES = 1740;

const RISKS = [
  "VIRAR MAIS UM ERP",
  "ESCOPO SEM LIMITE",
  "DADO SUJO NA ENTRADA",
  "INTEGRAÇÃO BLOQUEADA",
  "CICLO DE VENDA LONGO",
  "CHURN POR FALTA DE USO",
  "NÚMERO SEM CONFIANÇA",
  "CÓPIA POR INCUMBENTE",
  "PREÇO ABAIXO DO VALOR",
  "DEPENDÊNCIA DE UM CANAL",
  "FUNDADOR COMO GARGALO",
  "CAIXA ANTES DA TRAÇÃO",
];

const DIES = ["INTERFACE", "FUNCIONALIDADE", "REGRA DE DETECÇÃO", "INTEGRAÇÃO PONTUAL"];
const STRATA = [
  { year: "ANO 1", label: "HISTÓRICO POR VEÍCULO", at: 560 },
  { year: "ANO 2", label: "PREÇO REAL POR PEÇA E REGIÃO", at: 626 },
  { year: "ANO 3", label: "CONVERSÃO POR SERVIÇO", at: 692 },
];

const PHASES = [
  "REVENUE INTELLIGENCE",
  "MARGIN INTELLIGENCE",
  "VEHICLE PASSPORT",
  "CUSTOMER RETURN",
  "PROCUREMENT",
  "MARKETPLACE B2B",
  "BENCHMARK",
  "GARANTIA",
  "SERVIÇOS FINANCEIROS VIA PARCEIROS",
  "INFRAESTRUTURA DO AFTERMARKET",
];
const PHASE_0 = 866;
const PHASE_EVERY = 22;

export const Act6RiskAndWhy: React.FC = () => {
  const frame = useCurrentFrame();

  const phase = Math.max(
    -1,
    Math.min(9, Math.floor((frame - PHASE_0) / PHASE_EVERY))
  );
  const needleP =
    phase < 0
      ? 0
      : Math.min(1, (frame - PHASE_0) / (PHASE_EVERY * 9)) +
        (phase >= 9 ? Math.sin(frame / 2.2) * 0.004 : 0);

  return (
    <Scene>
      <Cut from={0} to={120}>
        <ActPlate act={6} title="POR QUE PODE MORRER" />
      </Cut>

      {/* 6.1 · os riscos */}
      <Cut from={120} to={480}>
        <AbsoluteFill>
          <Cut from={120} to={300}>
            <AbsoluteFill style={{ opacity: 1 - ramp(frame, 286, 12) }}>
              {RISKS.map((r, i) => (
                <MonoTag
                  key={r}
                  text={`${String(i + 1).padStart(2, "0")} · ${r}`}
                  start={138 + i * 10}
                  framesPerChar={0.6}
                  size={26}
                  color={C.faint}
                  style={{
                    position: "absolute",
                    left: i < 6 ? SAFE : 1000,
                    top: 250 + (i % 6) * 74,
                  }}
                />
              ))}
            </AbsoluteFill>
          </Cut>

          <Cut from={292} to={480}>
            <AbsoluteFill>
              <div
                style={{
                  position: "absolute",
                  left: SAFE,
                  top: 300,
                  transform: `translateX(${shake(frame, 300, 5, 8)}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: DISPLAY,
                    fontWeight: 900,
                    fontSize: 104,
                    letterSpacing: "0.04em",
                    color: C.bad,
                    opacity: ramp(frame, 296, 14),
                  }}
                >
                  VIRAR MAIS UM ERP
                </div>
                <MonoTag
                  text="PROBABILIDADE ALTA · IMPACTO ALTO"
                  start={320}
                  size={24}
                  color={C.bad}
                  style={{ marginTop: 22 }}
                />
              </div>

              <div style={{ position: "absolute", left: SAFE, top: 524 }}>
                <CornerCard
                  w={1240}
                  h={132}
                  start={344}
                  fill={C.surface}
                  style={{ padding: "24px 30px" }}
                >
                  <MonoTag
                    text="MITIGAÇÃO"
                    start={352}
                    size={16}
                    color={C.faint}
                  />
                  <MonoTag
                    text="ESCOPO PROTEGIDO POR TESE, NÃO POR PEDIDO"
                    start={364}
                    size={26}
                    color={C.text}
                    framesPerChar={0.8}
                    style={{ marginTop: 14 }}
                  />
                </CornerCard>
              </div>

              <div style={{ position: "absolute", left: SAFE, top: 740 }}>
                <SerifLine
                  text="O maior risco vem do próprio cliente."
                  start={392}
                  maxWidth={1400}
                />
              </div>
            </AbsoluteFill>
          </Cut>
        </AbsoluteFill>
      </Cut>

      {/* 6.2 · moat */}
      <Cut from={480} to={840}>
        <AbsoluteFill>
          <div style={{ position: "absolute", left: SAFE, top: 300 }}>
            {DIES.map((w, i) => {
              const at = 500 + i * 42;
              const fall = ramp(frame, at, 40);
              return (
                <div
                  key={w}
                  style={{
                    display: "flex",
                    marginBottom: 34,
                    height: 54,
                  }}
                >
                  {w.split("").map((ch, k) => (
                    <span
                      key={k}
                      style={{
                        fontFamily: MONO,
                        fontSize: 34,
                        letterSpacing: "0.12em",
                        color: C.faint,
                        opacity: 1 - fall,
                        transform: `translateY(${
                          fall * (60 + rnd(i * 9 + k) * 180)
                        }px) translateX(${(rnd(k * 3.7 + i) - 0.5) * fall * 26}px)`,
                        display: "inline-block",
                      }}
                    >
                      {ch === " " ? " " : ch}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>

          <svg width={W} height={1080} style={{ position: "absolute", inset: 0 }}>
            <line
              x1={960}
              y1={250}
              x2={960}
              y2={250 + ramp(frame, 492, 18) * 520}
              stroke={C.borderStrong}
              strokeWidth={2}
            />
          </svg>

          {STRATA.map((s, i) => {
            const p = ramp(frame, s.at, 20);
            const top = 650 - i * 104;
            return (
              <div
                key={s.year}
                style={{
                  position: "absolute",
                  left: 1012,
                  top,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 40}px)`,
                }}
              >
                <div
                  style={{
                    width: 812,
                    height: 92,
                    border: `2px solid ${C.accent}`,
                    backgroundColor: i === 2 ? C.accent : C.surface2,
                    display: "flex",
                    alignItems: "center",
                    gap: 24,
                    padding: "0 24px",
                    boxSizing: "border-box",
                  }}
                >
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 17,
                      letterSpacing: "0.12em",
                      color: i === 2 ? C.bg : C.faint,
                    }}
                  >
                    {s.year}
                  </span>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 22,
                      letterSpacing: "0.12em",
                      color: i === 2 ? C.bg : C.accent,
                    }}
                  >
                    {s.label}
                  </span>
                </div>
              </div>
            );
          })}

          <div style={{ position: "absolute", left: SAFE, top: 158 }}>
            <SerifLine
              text="Dados não são moat. Alguns dados são."
              start={762}
              accent="Alguns"
              maxWidth={1500}
            />
          </div>
          <MonoTag
            text="O QUE SE COPIA"
            start={492}
            size={TYPE.mono}
            color={C.faint}
            style={{ position: "absolute", left: SAFE, top: 258 }}
          />
          <MonoTag
            text="O QUE SE ACUMULA"
            start={548}
            size={TYPE.mono}
            color={C.accent}
            style={{ position: "absolute", left: 1012, top: 258 }}
          />
        </AbsoluteFill>
      </Cut>

      {/* 6.3 · as dez fases */}
      <Cut from={840} to={1140}>
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 120, top: 290 }}>
            <GiraxDial
              size={480}
              progress={needleP}
              ticks={PHASES.map((_, i) => ({
                at: (i + 1) / 10,
                on: i <= phase,
              }))}
              readingAt={1}
            />
          </div>
          <div style={{ position: "absolute", left: 700, top: 232 }}>
            {PHASES.map((p, i) => (
              <div
                key={p}
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 20,
                  marginBottom: 14,
                  opacity: i <= phase ? 1 : 0.22,
                }}
              >
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 18,
                    letterSpacing: "0.12em",
                    color: i <= phase ? C.accent : C.faint,
                    width: 42,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 26,
                    letterSpacing: "0.12em",
                    color: i <= phase ? C.text : C.faint,
                  }}
                >
                  {p}
                </span>
              </div>
            ))}
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 6.4 · north star */}
      <Cut from={1140} to={1380}>
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 34,
          }}
        >
          <MonoTag
            text="NORTH STAR METRIC"
            start={1152}
            size={TYPE.monoBig}
            color={C.faint}
            cursor
          />
          <div
            style={{
              fontFamily: DISPLAY,
              fontWeight: 900,
              fontSize: 96,
              letterSpacing: "0.04em",
              color: C.accent,
              opacity: ramp(frame, 1180, 18),
              textAlign: "center",
            }}
          >
            RECEITA INCREMENTAL ATRIBUÍDA
          </div>
          <SerifLine
            text="por unidade, por mês"
            start={1216}
            size={44}
            align="center"
            color={C.muted}
          />
        </AbsoluteFill>
      </Cut>

      {/* 6.5 · veredito */}
      <Cut from={1380} to={1740}>
        <AbsoluteFill>
          <div style={{ position: "absolute", left: SAFE, top: 420 }}>
            <SerifLine
              text="Crescer devagar, resistindo à pressão de virar um sistema completo."
              start={1400}
              outAt={1506}
              size={TYPE.narratorBig}
              maxWidth={1560}
            />
          </div>
          <div style={{ position: "absolute", left: SAFE, top: 420 }}>
            <SerifLine
              text="Isso exige um fundador disposto a dizer não."
              start={1520}
              accent="não."
              size={TYPE.narratorBig}
              maxWidth={1560}
            />
          </div>
        </AbsoluteFill>
      </Cut>

      <GiroWipe start={ACT6_FRAMES - 18} mode="out" />
    </Scene>
  );
};
