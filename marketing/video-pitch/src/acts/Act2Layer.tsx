import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SAFE, TYPE, W } from "../theme";
import { ramp } from "../lib/anim";
import { Cut, Scene } from "../components/Scene";
import { ActPlate } from "../components/ActPlate";
import { MonoTag, SerifLine, StrikeWord } from "../components/Text";
import { Chip, CornerCard } from "../components/CornerCard";
import { DISPLAY, MONO } from "../fonts";

export const ACT2_FRAMES = 1800;

const QUESTIONS: { text: string; at: number; fpc: number }[] = [
  { text: "QUANTO DINHEIRO ENTROU?", at: 140, fpc: 2 },
  { text: "QUANTO PODERIA TER ENTRADO?", at: 196, fpc: 2 },
  { text: "ONDE A OPORTUNIDADE FOI PERDIDA?", at: 248, fpc: 1.6 },
  { text: "QUAL ORÇAMENTO NÃO CONVERTEU?", at: 296, fpc: 1.3 },
  { text: "QUAL CLIENTE DEVERIA VOLTAR?", at: 336, fpc: 1.1 },
  { text: "QUAL PEÇA ESTÁ CARA DEMAIS?", at: 370, fpc: 0.9 },
  { text: "ONDE EXISTE RETRABALHO?", at: 400, fpc: 0.8 },
];

const COLLAPSE = 470;
const WORDS: { w: string; accent: boolean }[] = [
  { w: "DECISÃO", accent: false },
  { w: "AÇÃO", accent: false },
  { w: "RECUPERAÇÃO", accent: true },
  { w: "MARGEM", accent: true },
];

const OUTPUTS = ["RECEITA", "MARGEM", "RETENÇÃO"];

const MODES = [
  { title: "SEM SISTEMA", note: "NÚCLEO MÍNIMO", at: 1560 },
  { title: "COM SISTEMA", note: "CSV, DEPOIS API", at: 1600 },
  { title: "CONCESSIONÁRIA", note: "LEITURA SOBRE O DMS", at: 1640 },
];

export const Act2Layer: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <Scene>
      <Cut from={0} to={120}>
        <ActPlate act={2} title="A CAMADA QUE FALTA" />
      </Cut>

      {/* 2.1 · as perguntas */}
      <Cut from={120} to={660}>
        <AbsoluteFill>
          <Cut from={120} to={COLLAPSE + 30}>
            <div
              style={{
                position: "absolute",
                left: SAFE,
                top: 180,
                display: "flex",
                flexDirection: "column",
                gap: 22,
              }}
            >
              {QUESTIONS.map((q, i) => {
                const gone = ramp(frame, COLLAPSE, 22);
                return (
                  <div
                    key={i}
                    style={{
                      opacity: 1 - gone,
                      transform: `translateY(${
                        gone * (340 - i * 68)
                      }px) scaleX(${1 - gone * 0.35})`,
                      transformOrigin: "left center",
                    }}
                  >
                    <MonoTag
                      text={q.text}
                      start={q.at}
                      framesPerChar={q.fpc}
                      size={44}
                      color={C.text}
                      cursor={i === QUESTIONS.length - 1}
                    />
                  </div>
                );
              })}
            </div>
          </Cut>

          <Cut from={COLLAPSE + 18} to={660}>
            <AbsoluteFill
              style={{ alignItems: "center", justifyContent: "center" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 26,
                  fontFamily: DISPLAY,
                  fontWeight: 900,
                  fontSize: 96,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                {WORDS.map((x, i) => {
                  const p = ramp(frame, COLLAPSE + 24 + i * 9, 14);
                  return (
                    <React.Fragment key={i}>
                      {i > 0 ? (
                        <span style={{ color: C.borderStrong, opacity: p }}>
                          ·
                        </span>
                      ) : null}
                      <span
                        style={{
                          color: x.accent ? C.accent : C.text,
                          opacity: p,
                          transform: `translateY(${(1 - p) * 14}px)`,
                          display: "inline-block",
                        }}
                      >
                        {x.w}
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>
            </AbsoluteFill>
          </Cut>
        </AbsoluteFill>
      </Cut>

      {/* 2.2 · o posicionamento */}
      <Cut from={660} to={1080}>
        <AbsoluteFill>
          <div style={{ position: "absolute", left: SAFE, top: 380 }}>
            <SerifLine
              text="Continue usando o sistema que sua operação já conhece."
              start={680}
              size={TYPE.narratorBig}
              outAt={786}
              maxWidth={1480}
            />
          </div>
          <div style={{ position: "absolute", left: SAFE, top: 380 }}>
            <SerifLine
              text="Nós adicionamos inteligência ao que acontece depois dele."
              start={800}
              size={TYPE.narratorBig}
              accent="inteligência"
              maxWidth={1480}
            />
          </div>
          <MonoTag
            text="FILTRO DE TODA DECISÃO DE PRODUTO"
            start={930}
            size={TYPE.monoBig}
            color={C.faint}
            cursor
            style={{ position: "absolute", left: SAFE, top: 640 }}
          />
        </AbsoluteFill>
      </Cut>

      {/* 2.3 · nao e um ERP */}
      <Cut from={1080} to={1800}>
        <AbsoluteFill>
          <Cut from={1080} to={1700}>
            <div
              style={{
                position: "absolute",
                left: SAFE,
                top: 150,
                display: "flex",
                gap: 72,
                alignItems: "baseline",
                opacity: 1 - ramp(frame, 1688, 10),
              }}
            >
              <StrikeWord text="ERP" start={1100} size={TYPE.scene} />
              <StrikeWord text="CRM" start={1142} size={TYPE.scene} />
              <StrikeWord
                text="SISTEMA DE GESTÃO"
                start={1184}
                size={TYPE.scene}
              />
            </div>
          </Cut>

          <Cut from={1700} to={1800}>
            <div style={{ position: "absolute", left: SAFE, top: 158 }}>
              <SerifLine
                text="Uma camada acima. Nunca no lugar."
                start={1706}
                size={TYPE.narratorBig}
              />
            </div>
          </Cut>

          {/* saidas */}
          <div
            style={{
              position: "absolute",
              left: SAFE,
              right: SAFE,
              top: 282,
              display: "flex",
              justifyContent: "space-around",
            }}
          >
            {OUTPUTS.map((o, i) => (
              <div
                key={o}
                style={{
                  fontFamily: DISPLAY,
                  fontWeight: 800,
                  fontSize: 46,
                  letterSpacing: "0.04em",
                  color: C.accent,
                  opacity: ramp(frame, 1470 + i * 14, 12),
                }}
              >
                {o}
              </div>
            ))}
          </div>

          {/* setas da laje GIRAX para as saidas */}
          <svg
            width={W}
            height={1080}
            style={{ position: "absolute", inset: 0 }}
          >
            {OUTPUTS.map((_, i) => {
              const x = SAFE + 288 + i * 576;
              const p = ramp(frame, 1440 + i * 14, 14);
              return (
                <g key={i} opacity={p}>
                  <line
                    x1={x}
                    y1={436}
                    x2={x}
                    y2={348 + (1 - p) * 60}
                    stroke={C.accent}
                    strokeWidth={2.5}
                  />
                  <path
                    d={`M ${x} ${348} l -7 12 l 14 0 Z`}
                    fill={C.accent}
                    opacity={p > 0.9 ? 1 : 0}
                  />
                </g>
              );
            })}
            {/* linhas verticais de dados subindo da laje de baixo */}
            {Array.from({ length: 9 }, (_, i) => {
              const x = SAFE + 150 + i * 180;
              const p = ramp(frame, 1370 + i * 7, 16);
              return (
                <line
                  key={`d${i}`}
                  x1={x}
                  y1={636}
                  x2={x}
                  y2={636 - p * 62}
                  stroke={C.accent}
                  strokeWidth={2}
                  opacity={0.9}
                />
              );
            })}
          </svg>

          {/* laje GIRAX */}
          <div style={{ position: "absolute", left: SAFE, top: 436 }}>
            <CornerCard
              w={W - SAFE * 2}
              h={138}
              start={1330}
              accent
              fill={C.surface2}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 40px",
              }}
            >
              <div
                style={{
                  fontFamily: DISPLAY,
                  fontWeight: 900,
                  fontSize: 72,
                  letterSpacing: "0.04em",
                  color: C.text,
                }}
              >
                GIRAX
              </div>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 22,
                  letterSpacing: "0.12em",
                  color: C.accent,
                  textAlign: "right",
                }}
              >
                CAMADA DE INTELIGÊNCIA
                <br />
                DE RECEITA E MARGEM
              </div>
            </CornerCard>
          </div>

          {/* laje do sistema existente */}
          <div style={{ position: "absolute", left: SAFE, top: 636 }}>
            <CornerCard
              w={W - SAFE * 2}
              h={148}
              start={1250}
              fill={C.surface}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 40px",
              }}
            >
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 24,
                  letterSpacing: "0.12em",
                  color: C.muted,
                }}
              >
                SISTEMA EXISTENTE
              </div>
              <div style={{ display: "flex", gap: 14 }}>
                {["PAPEL", "WHATSAPP", "PLANILHA", "ERP", "DMS"].map((c, i) => (
                  <Chip key={c} label={c} start={1278 + i * 8} size={18} />
                ))}
              </div>
            </CornerCard>
          </div>

          {/* faixa inferior: tres modos de entrada */}
          <div
            style={{
              position: "absolute",
              left: SAFE,
              right: SAFE,
              top: 790,
              display: "flex",
              gap: 24,
            }}
          >
            {MODES.map((m) => (
              <CornerCard
                key={m.title}
                w={(W - SAFE * 2 - 48) / 3}
                h={100}
                start={m.at}
                fill={C.surface}
                style={{ padding: "22px 26px" }}
              >
                <div
                  style={{
                    fontFamily: MONO,
                    fontSize: 22,
                    letterSpacing: "0.12em",
                    color: C.text,
                  }}
                >
                  {m.title}
                </div>
                <div
                  style={{
                    marginTop: 12,
                    fontFamily: MONO,
                    fontSize: 17,
                    letterSpacing: "0.12em",
                    color: C.faint,
                  }}
                >
                  {m.note}
                </div>
              </CornerCard>
            ))}
          </div>
        </AbsoluteFill>
      </Cut>
    </Scene>
  );
};
