"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { MODELOS, type Carroceria, type Forma } from "@/modules/veiculos/carrocerias";
import type { Posicao, ZonaId } from "@/modules/veiculos/zonas";

const PRATA = "#c0c5c9";
const OURO = "#d4af37";
const CORPO = "#15181d";

/** Uma peça sólida: o contorno lateral extrudado na largura, com as arestas desenhadas em prata, como num projeto. */
function Peca({ forma }: { forma: Forma }) {
  const geometria = useMemo(() => {
    const s = new THREE.Shape();
    forma.pontos.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: forma.largura, bevelEnabled: false });
    g.translate(0, 0, -forma.largura / 2);
    return g;
  }, [forma]);
  const arestas = useMemo(() => new THREE.EdgesGeometry(geometria, 25), [geometria]);
  return (
    <group>
      <mesh geometry={geometria}>
        <meshBasicMaterial color={CORPO} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <lineSegments geometry={arestas}>
        <lineBasicMaterial color={PRATA} />
      </lineSegments>
    </group>
  );
}

/** Roda: pneu escuro com o contorno e um aro menor por dentro. Moto tem uma roda só, no meio. */
function Roda({ x, r, z, largura }: { x: number; r: number; z: number; largura: number }) {
  const pneu = useMemo(() => new THREE.CylinderGeometry(r, r, largura, 32), [r, largura]);
  const aro = useMemo(() => new THREE.CylinderGeometry(r * 0.58, r * 0.58, largura + 0.01, 24), [r, largura]);
  const arestasPneu = useMemo(() => new THREE.EdgesGeometry(pneu, 30), [pneu]);
  const arestasAro = useMemo(() => new THREE.EdgesGeometry(aro, 30), [aro]);
  return (
    <group position={[x, r, z]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh geometry={pneu}>
        <meshBasicMaterial color="#0d0f12" polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <lineSegments geometry={arestasPneu}>
        <lineBasicMaterial color={PRATA} />
      </lineSegments>
      <lineSegments geometry={arestasAro}>
        <lineBasicMaterial color="#6b7683" />
      </lineSegments>
    </group>
  );
}

function Linha({ pontos, cor = PRATA }: { pontos: readonly Posicao[]; cor?: string }) {
  const geometria = useMemo(() => new THREE.BufferGeometry().setFromPoints(pontos.map(([x, y, z]) => new THREE.Vector3(x, y, z))), [pontos]);
  return (
    <line>
      <primitive object={geometria} attach="geometry" />
      <lineBasicMaterial color={cor} />
    </line>
  );
}

/** Marcador de uma peça: esfera dourada com um anel que pulsa. O nome fica numa etiqueta HTML, fora da cena. */
function Marcador({ posicao, movimento }: { posicao: Posicao; movimento: boolean }) {
  const anel = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!anel.current || !movimento) return;
    const t = (clock.getElapsedTime() % 1.6) / 1.6;
    anel.current.scale.setScalar(1 + t * 2.2);
    (anel.current.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - t);
  });
  return (
    <group position={[posicao[0], posicao[1], posicao[2]]}>
      <mesh>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color={OURO} depthTest={false} />
      </mesh>
      <mesh ref={anel}>
        <ringGeometry args={[0.1, 0.125, 32]} />
        <meshBasicMaterial color={OURO} transparent opacity={0.6} depthTest={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Leva cada etiqueta HTML até o ponto da tela onde a peça está, a cada quadro. Esconde a que ficou atrás do veículo. */
function Projetor({ zonas, posicoes }: { zonas: readonly ZonaId[]; posicoes: Partial<Record<ZonaId, Posicao>> }) {
  const { camera, size, gl } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    for (const id of zonas) {
      const el = gl.domElement.closest<HTMLElement>("[data-projecao]")?.querySelector<HTMLElement>(`[data-zona="${id}"]`);
      const p = posicoes[id];
      if (!el || !p) continue;
      v.set(p[0], p[1], p[2]).project(camera);
      const visivel = v.z < 1;
      el.style.opacity = visivel ? "1" : "0";
      el.style.transform = `translate(${(v.x * 0.5 + 0.5) * size.width}px, ${(-v.y * 0.5 + 0.5) * size.height}px) translate(-50%, -150%)`;
    }
  });
  return null;
}

/** Vidros e frestas de porta desenhados nas duas faces do veículo. */
function Detalhes({ modelo }: { modelo: (typeof MODELOS)[Carroceria] }) {
  const lado = (modelo.formas[0]?.largura ?? 1.6) / 2 + 0.004;
  const linhas: Posicao[][] = [];
  for (const z of [lado, -lado]) {
    for (const vidro of modelo.vidros ?? []) {
      linhas.push([...vidro, vidro[0]].map(([x, y]) => [x, y, z] as Posicao));
    }
    const base = Math.min(...(modelo.vidros ?? []).flatMap((vd) => vd.map(([, y]) => y)), 1);
    for (const x of modelo.portas ?? []) linhas.push([[x, 0.42, z], [x, base, z]]);
  }
  return (
    <>
      {linhas.map((l, i) => (
        <Linha key={i} pontos={l} cor="#6b7683" />
      ))}
    </>
  );
}

/** A cena inteira: grade no chão, o veículo desenhado em projeção técnica e os marcadores das peças com problema. */
export function Cena3D({ carroceria, zonas, movimento }: { carroceria: Carroceria; zonas: readonly ZonaId[]; movimento: boolean }) {
  const modelo = MODELOS[carroceria];
  const moto = modelo.tipo === "moto";
  const larguraRoda = moto ? 0.16 : modelo.tipo === "caminhao" ? 0.34 : 0.24;
  // Moto é pequena na cena e ônibus e caminhão são longos: a câmera se ajusta para o desenho caber no quadro como o de um carro.
  const alcance = moto ? modelo.comprimento * 0.95 : modelo.comprimento > 6 ? modelo.comprimento * 1.2 : modelo.comprimento;
  const tamanhoDaGrade = Math.ceil(alcance * 1.5);

  return (
    <div data-projecao className="relative h-full w-full overflow-hidden">
    <Canvas
      camera={{ position: [alcance * 0.95, alcance * 0.5, alcance * 1.15], fov: 34, near: 0.1, far: 200 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      aria-label="Projeção em 3D do veículo"
    >
      <gridHelper args={[tamanhoDaGrade, tamanhoDaGrade * 2, "#3a4048", "#23272e"]} />
      {modelo.formas.map((f, i) => (
        <Peca key={i} forma={f} />
      ))}
      {modelo.linhas.map((l, i) => (
        <Linha key={i} pontos={l} />
      ))}
      {modelo.rodas.map((r, i) =>
        moto ? (
          <Roda key={i} x={r.x} r={r.r} z={0} largura={larguraRoda} />
        ) : (
          [1, -1].map((lado) => <Roda key={`${i}${lado}`} x={r.x} r={r.r} z={lado * (modelo.semiLargura - larguraRoda / 2)} largura={larguraRoda} />)
        ),
      )}
      <Detalhes modelo={modelo} />
      {zonas.map((id) => {
        const p = modelo.zonas[id];
        if (!p) return null;
        const espelho: Posicao = [p[0], p[1], -p[2]];
        return (
          <group key={id}>
            <Marcador posicao={p} movimento={movimento} />
            {p[2] !== 0 ? <Marcador posicao={espelho} movimento={movimento} /> : null}
          </group>
        );
      })}
      <Projetor zonas={zonas} posicoes={modelo.zonas} />
      <OrbitControls
        target={[0, modelo.tipo === "moto" ? 0.6 : 0.8, 0]}
        enablePan={false}
        minDistance={alcance * 0.9}
        maxDistance={alcance * 2.4}
        maxPolarAngle={Math.PI / 2.05}
        autoRotate={movimento}
        autoRotateSpeed={0.8}
      />
    </Canvas>
    {zonas.map((id, i) => (
      <span
        key={id}
        data-zona={id}
        className="numeral pointer-events-none absolute top-0 left-0 grid size-[22px] place-items-center bg-[#d4af37] text-[14px] font-extrabold text-[#0b0c0f]"
        aria-hidden="true"
      >
        {i + 1}
      </span>
    ))}
    </div>
  );
}
