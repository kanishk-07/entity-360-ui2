"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei/core/Gltf";
import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  MathUtils,
  Mesh,
  NormalBlending,
  Vector3,
  type Group,
  type ShaderMaterial,
} from "three";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";
import { supportsGL } from "./scene-boundary";
import type { SceneProps } from "./portrait";
import { dustFragment, dustVertex, surfaceFragment, surfaceVertex } from "./materials";

function particles(mesh: Mesh, count: number) {
  const sampler = new MeshSurfaceSampler(mesh).build();
  const point = new Vector3();
  const normal = new Vector3();
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    sampler.sample(point, normal);
    point.toArray(positions, i * 3);
    normal.toArray(normals, i * 3);
    seeds[i] = MathUtils.seededRandom();
  }
  const result = new BufferGeometry();
  result.setAttribute("position", new Float32BufferAttribute(positions, 3));
  result.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  result.setAttribute("seed", new Float32BufferAttribute(seeds, 1));
  return result;
}

function Orbit({ incline, radius, day }: { incline: number; radius: number; day: boolean }) {
  const path = useMemo(() => {
    const points = Array.from({ length: 192 }, (_, i) => {
      const angle = (Math.PI * i) / 96;
      return new Vector3(radius * Math.cos(angle), 0, radius * Math.sin(angle));
    });
    return new BufferGeometry().setFromPoints(points);
  }, [radius]);
  useEffect(() => () => path.dispose(), [path]);
  const tint = incline > 0 ? (day ? "#006b76" : "#52efd7") : day ? "#154ea1" : "#73bcff";
  return (
    <group rotation={[0.29, 0, incline, "ZXY"]}>
      <lineLoop geometry={path}>
        <lineBasicMaterial color={tint} transparent opacity={0.33} depthWrite={false} />
      </lineLoop>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * radius, 0, 0]}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshBasicMaterial color={tint} />
        </mesh>
      ))}
    </group>
  );
}

function Model({ yaw, tilt, scroll, active, reduced, ready, fail }: SceneProps) {
  const { nodes } = useGLTF("/profile/portrait.glb", false, false);
  const bust = nodes.Bust as Mesh;
  const body = useRef<Group>(null);
  const orbits = useRef<Group>(null);
  const { viewport, size, invalidate, gl } = useThree();
  const small = size.width < 560;
  const cloud = useMemo(() => particles(bust, small ? 42000 : 105000), [bust, small]);
  useEffect(() => () => cloud.dispose(), [cloud]);
  const scale = Math.min(viewport.height / 4.12, viewport.width / 5.38);
  const [day, setDay] = useState(() => document.documentElement.dataset.theme === "day");
  const uniforms = useMemo(
    () => ({
      phase: { value: 0 },
      pixels: { value: 1 },
      day: { value: Number(day) },
    }),
    [day],
  );
  const dust = useRef<ShaderMaterial>(null);
  const entrance = useRef(0);

  useEffect(() => {
    const root = document.documentElement;
    const theme = new MutationObserver(() => setDay(root.dataset.theme === "day"));
    theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", fail);
    ready();
    return () => {
      theme.disconnect();
      canvas.removeEventListener("webglcontextlost", fail);
    };
  }, [gl, fail, ready]);

  useEffect(() => {
    if (!active) return;
    const values = reduced ? [yaw] : [yaw, tilt, scroll];
    const off = values.map((value) => value.on("change", () => invalidate()));
    invalidate();
    return () => off.forEach((unsubscribe) => unsubscribe());
  }, [active, reduced, yaw, tilt, scroll, invalidate]);

  // Demand rendering sleeps once the camera settles. No React state in the loop.
  useFrame((state, delta) => {
    if (!dust.current || !body.current || !orbits.current || !active) return;
    const dt = Math.min(0.05, delta);
    entrance.current = reduced ? 1 : Math.min(1, entrance.current + dt * 1.1);
    const intro = (1 - entrance.current) ** 3;
    const progress = reduced ? 0 : scroll.get();
    const angle = MathUtils.degToRad(yaw.get());
    const pitch = reduced ? 0 : tilt.get() * 0.32;
    const model = body.current;
    model.rotation.y = -0.83 + angle + intro * 0.58 + progress * 0.52;
    model.rotation.x = reduced ? 0 : MathUtils.damp(model.rotation.x, pitch, 9, dt);
    model.scale.setScalar(1 + progress * 0.16);
    orbits.current.rotation.z = Math.sin(angle) * 0.2 - intro * 0.35;
    orbits.current.rotation.x = model.rotation.x * 0.6;
    dust.current.uniforms.phase.value = angle * 2 + intro * 2 + progress;
    dust.current.uniforms.pixels.value = state.gl.getPixelRatio() * (small ? 0.85 : 1);
    if (intro > 0 || Math.abs(model.rotation.x - pitch) > 0.001) invalidate();
  });

  return (
    <group scale={scale} position-y={viewport.height * 0.03}>
      <group ref={body}>
        <mesh geometry={bust.geometry} renderOrder={1}>
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={surfaceVertex}
            fragmentShader={surfaceFragment}
            transparent
            polygonOffset
            polygonOffsetFactor={1}
            polygonOffsetUnits={1}
          />
        </mesh>
        <points geometry={cloud} renderOrder={2}>
          <shaderMaterial
            uniforms={uniforms}
            ref={dust}
            vertexShader={dustVertex}
            fragmentShader={dustFragment}
            transparent
            depthWrite={false}
            blending={day ? NormalBlending : AdditiveBlending}
          />
        </points>
      </group>
      <group ref={orbits} position-y={-0.1}>
        <Orbit incline={0.42} radius={2.37} day={day} />
        <Orbit incline={-0.34} radius={2.18} day={day} />
        <Orbit incline={0.48} radius={2.28} day={day} />
      </group>
    </group>
  );
}

export default function Scene(props: SceneProps) {
  const [supported] = useState(supportsGL);
  const { fail } = props;
  useEffect(() => {
    if (!supported) fail();
  }, [supported, fail]);
  if (!supported) return null;
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 7], zoom: 100, near: 0.1, far: 15 }}
      dpr={window.matchMedia("(max-width: 720px)").matches ? 1 : [1, 1.65]}
      frameloop="demand"
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
    >
      <Suspense fallback={null}>
        <Model {...props} />
      </Suspense>
    </Canvas>
  );
}
