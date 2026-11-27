import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, TYPE } from "../theme";
import { needle } from "../lib/anim";
import { GiraxDial } from "./GiraxDial";
import { DrumText } from "./DrumText";
import { GiroWipe } from "./GiroWipe";
import { MonoTag } from "./Text";
import { Scene } from "./Scene";

export const ACT_PLATE_FRAMES = 120;

/**
 * A placa de abertura de ato: 4 s, mostrador grande cuja agulha
 * pula para a posicao do ato, titulo em display construido letra por letra.
 */
export const ActPlate: React.FC<{
  act: number;
  title: string;
  total?: number;
}> = ({ act, title, total = 6 }) => {
  const frame = useCurrentFrame();
  const from = (act - 1) / total;
  const to = act / total;
  const prog = needle(frame, 18, from, to);
  const ticks = Array.from({ length: total }, (_, i) => ({
    at: (i + 1) / total,
    on: i + 1 <= act,
  }));

  return (
    <Scene>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 26,
        }}
      >
        <MonoTag
          text={`ATO ${String(act).padStart(2, "0")} / 0${total}`}
          start={10}
          size={TYPE.monoBig}
          color={C.muted}
          cursor
        />
        <GiraxDial
          size={420}
          progress={prog}
          ticks={ticks}
          readingAt={to}
          build={1}
        />
        <DrumText
          text={title}
          start={20}
          size={TYPE.act}
          color={C.text}
          style={{ justifyContent: "center" }}
        />
      </AbsoluteFill>
      <GiroWipe start={0} mode="in" />
      <GiroWipe start={ACT_PLATE_FRAMES - 18} mode="out" />
    </Scene>
  );
};
