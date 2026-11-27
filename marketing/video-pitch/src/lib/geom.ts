/** Angulos em graus, medidos do eixo x positivo, crescendo no sentido horario (y para baixo). */
export const polar = (
  cx: number,
  cy: number,
  r: number,
  deg: number
): [number, number] => {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
};

/** Arco de qualquer abertura, quebrado em dois para passar de 180 graus. */
export const arcPath = (
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  sweepDeg: number
) => {
  const steps = Math.max(2, Math.ceil(Math.abs(sweepDeg) / 60));
  const step = sweepDeg / steps;
  const [sx, sy] = polar(cx, cy, r, startDeg);
  let d = `M ${sx.toFixed(3)} ${sy.toFixed(3)}`;
  for (let i = 1; i <= steps; i++) {
    const [x, y] = polar(cx, cy, r, startDeg + step * i);
    d += ` A ${r} ${r} 0 0 ${step > 0 ? 1 : 0} ${x.toFixed(3)} ${y.toFixed(3)}`;
  }
  return d;
};

/** Setor usado pela mascara radial do GiroWipe. */
export const sectorPath = (
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  sweepDeg: number
) => {
  if (sweepDeg <= 0) return "";
  const [sx, sy] = polar(cx, cy, r, startDeg);
  let d = `M ${cx} ${cy} L ${sx.toFixed(3)} ${sy.toFixed(3)}`;
  const steps = Math.max(2, Math.ceil(sweepDeg / 60));
  const step = sweepDeg / steps;
  for (let i = 1; i <= steps; i++) {
    const [x, y] = polar(cx, cy, r, startDeg + step * i);
    d += ` A ${r} ${r} 0 0 1 ${x.toFixed(3)} ${y.toFixed(3)}`;
  }
  return d + " Z";
};

/** Engrenagem parametrica. */
export const gearPath = (
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  teeth: number
) => {
  const stepDeg = 360 / teeth;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a = i * stepDeg;
    const pts: [number, number][] = [
      polar(cx, cy, rInner, a - stepDeg * 0.18),
      polar(cx, cy, rOuter, a - stepDeg * 0.1),
      polar(cx, cy, rOuter, a + stepDeg * 0.1),
      polar(cx, cy, rInner, a + stepDeg * 0.18),
      polar(cx, cy, rInner, a + stepDeg * 0.32),
    ];
    pts.forEach(([x, y], k) => {
      d += `${i === 0 && k === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)} `;
    });
  }
  return d + "Z";
};

/** Formata inteiro com separador de milhar brasileiro. */
export const br = (n: number) => n.toLocaleString("pt-BR");
