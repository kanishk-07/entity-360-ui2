import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MathUtils, Shape, type Group } from "three";
import { supportsGL } from "./scene-boundary";

type Props = {
  share: number;
  other: boolean;
  active: boolean;
  reduced: boolean;
  fail: () => void;
};

function Sector({ start, end, highlighted }: { start: number; end: number; highlighted: boolean }) {
  const arc = useMemo(() => {
    const shape = new Shape();
    shape.absarc(0, 0, 1, start, end, false);
    shape.absarc(0, 0, 0.68, end, start, true);
    shape.closePath();
    return shape;
  }, [start, end]);
  return (
    <mesh position-z={highlighted ? 0.1 : 0}>
      <extrudeGeometry
        args={[
          arc,
          { depth: 0.21, curveSegments: 72, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 3 },
        ]}
      />
      <meshStandardMaterial
        color={highlighted ? "#4ce5cf" : "#365276"}
        metalness={0.42}
        roughness={0.32}
      />
    </mesh>
  );
}

function Allocation({ share, active, other, reduced, fail }: Props) {
  const { gl, invalidate } = useThree();
  const wheel = useRef<Group>(null);
  const sweep = (Math.PI * 2 * share) / 100;
  const destination = -Math.PI * (other ? 1.7 : 0.7) - sweep / 2;
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", fail);
    return () => canvas.removeEventListener("webglcontextlost", fail);
  }, [gl, fail]);
  useFrame((_, delta) => {
    if (!wheel.current || !active) return;
    const { rotation } = wheel.current;
    rotation.z = reduced
      ? destination
      : MathUtils.damp(rotation.z, destination, 8, Math.min(delta, 0.05));
    if (Math.abs(rotation.z - destination) > 0.001) invalidate();
  });
  return (
    <>
      <ambientLight intensity={1.3} />
      <directionalLight position={[-3, 4, 5]} intensity={3.2} />
      <directionalLight position={[1, -2, 1]} color="#75aeff" intensity={2} />
      <group rotation-x={-0.63} position-y={-0.05}>
        <group ref={wheel}>
          <Sector start={0} end={sweep} highlighted={!other} />
          <Sector start={sweep} end={Math.PI * 2} highlighted={other} />
        </group>
      </group>
    </>
  );
}

export default function Ring(props: Props) {
  const [supported] = useState(supportsGL);
  const { fail } = props;
  useEffect(() => {
    if (!supported) fail();
  }, [fail, supported]);
  if (!supported) return null;
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 6], zoom: 94 }}
      dpr={window.matchMedia("(max-width: 720px)").matches ? 1 : [1, 1.5]}
      frameloop="demand"
      gl={{ powerPreference: "low-power" }}
    >
      <Allocation {...props} />
    </Canvas>
  );
}
