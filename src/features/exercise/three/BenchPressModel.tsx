import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ScenePalette } from "./ExerciseModel";

/** A lightweight procedural 3D bench press study, with no external model downloads. */
export default function BenchPressModel({
  playing, slow, speed, loop, restartKey, musclesVisible, isolationMode,
  selectedMuscle, palette, onTimeline, timelineSeek,
}: {
  playing: boolean;
  slow: boolean;
  speed: number;
  loop: boolean;
  restartKey: number;
  musclesVisible: boolean;
  isolationMode: boolean;
  selectedMuscle: string | null;
  palette: ScenePalette;
  onTimeline?: (progress: number) => void;
  timelineSeek: number | null;
}) {
  const phase = useRef(0);
  const barRef = useRef<THREE.Group>(null);
  const armRefs = useRef<Array<THREE.Mesh | null>>([]);
  const elbows = useRef<Array<THREE.Mesh | null>>([]);
  const chestActive = !selectedMuscle || /chest|pec/i.test(selectedMuscle);
  const chestColor = musclesVisible && (!isolationMode || chestActive) ? palette.chest : palette.neutral;
  const limbColor = isolationMode && chestActive ? "#393d46" : "#a3acb9";

  useEffect(() => { phase.current = 0; }, [restartKey]);
  useEffect(() => {
    if (timelineSeek !== null) phase.current = THREE.MathUtils.clamp(timelineSeek, 0, 1);
  }, [timelineSeek]);

  useFrame((_, delta) => {
    if (playing) {
      const duration = 2.7 / Math.max(0.1, speed * (slow ? 0.5 : 1));
      const next = phase.current + Math.min(delta, 0.05) / duration;
      phase.current = loop ? next % 1 : Math.min(1, next);
    }
    const lift = (1 - Math.cos(phase.current * Math.PI * 2)) / 2;
    const barY = -0.025 + lift * 0.58;
    if (barRef.current) barRef.current.position.y = barY;
    const shoulderY = -0.28;
    const elbowY = -0.22 + lift * 0.30;
    const shoulderZ = -0.31;
    const elbowZ = -0.17;
    for (const side of [-1, 1]) {
      const idx = side === -1 ? 0 : 1;
      const shoulder = new THREE.Vector3(side * 0.30, shoulderY, shoulderZ);
      const elbow = new THREE.Vector3(side * (0.60 - lift * 0.04), elbowY, elbowZ);
      const hand = new THREE.Vector3(side * 0.60, barY, -0.17);
      if (elbows.current[idx]) elbows.current[idx]!.position.copy(elbow);
      const ends = [[shoulder, elbow], [elbow, hand]] as const;
      ends.forEach(([a, b], part) => {
        const mesh = armRefs.current[idx * 2 + part];
        if (!mesh) return;
        const direction = b.clone().sub(a);
        mesh.position.copy(a).add(b).multiplyScalar(0.5);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
        mesh.scale.y = direction.length();
      });
    }
    onTimeline?.(phase.current);
  });

  return (
    <group>
      {/* Mat, bench cushion and metal frame */}
      <mesh position={[0, -0.72, 0]} receiveShadow>
        <boxGeometry args={[2.6, 0.035, 2.3]} />
        <meshStandardMaterial color="#191f2a" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.49, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.70, 0.105, 1.73]} />
        <meshStandardMaterial color="#242a34" roughness={0.85} />
      </mesh>
      {[-0.50, 0.55].map((z) => (
        <group key={z}>
          <mesh position={[0, -0.61, z]} castShadow><boxGeometry args={[0.075, 0.19, 0.075]} /><meshStandardMaterial color="#6d7686" metalness={0.8} roughness={0.25} /></mesh>
          <mesh position={[0, -0.70, z]} castShadow><boxGeometry args={[0.95, 0.045, 0.09]} /><meshStandardMaterial color="#6d7686" metalness={0.8} roughness={0.25} /></mesh>
        </group>
      ))}
      {/* Stylised athlete with visibly highlighted pectorals. */}
      <mesh position={[0, -0.285, 0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.255, 0.68, 6, 12]} /><meshStandardMaterial color="#828c9c" roughness={0.7} /></mesh>
      <mesh position={[0, -0.27, -0.77]} castShadow><sphereGeometry args={[0.19, 18, 14]} /><meshStandardMaterial color="#c3a08b" roughness={0.85} /></mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.145, -0.075, -0.30]} scale={[1.05, 0.50, 0.78]} castShadow>
            <sphereGeometry args={[0.19, 20, 16]} />
            <meshStandardMaterial color={chestColor} emissive={chestColor} emissiveIntensity={musclesVisible && chestActive ? 0.15 : 0} roughness={0.55} />
          </mesh>
          <mesh position={[side * 0.18, -0.38, 0.75]} rotation={[Math.PI / 2 + 0.2, 0, side * 0.15]} castShadow>
            <capsuleGeometry args={[0.12, 0.58, 6, 12]} />
            <meshStandardMaterial color="#77818e" />
          </mesh>
          <mesh position={[side * 0.23, -0.61, 1.04]} castShadow>
            <boxGeometry args={[0.24, 0.11, 0.38]} />
            <meshStandardMaterial color="#424b59" />
          </mesh>
        </group>
      ))}
      {[0, 1, 2, 3].map((index) => (
        <mesh key={index} ref={(node) => { armRefs.current[index] = node; }} castShadow>
          <cylinderGeometry args={[index % 2 ? 0.075 : 0.095, index % 2 ? 0.075 : 0.095, 1, 12]} />
          <meshStandardMaterial color={limbColor} roughness={0.7} />
        </mesh>
      ))}
      {[-1, 1].map((side, idx) => (
        <mesh key={side} ref={(node) => { elbows.current[idx] = node; }} castShadow>
          <sphereGeometry args={[0.085, 14, 10]} />
          <meshStandardMaterial color={limbColor} />
        </mesh>
      ))}
      <group ref={barRef} position={[0, -0.025, -0.17]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.023, 0.023, 1.95, 16]} />
          <meshStandardMaterial color="#c8d2dc" metalness={0.9} roughness={0.22} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.78, 0, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.19, 0.19, 0.08, 24]} /><meshStandardMaterial color="#202832" metalness={0.25} roughness={0.55} /></mesh>
            <mesh position={[side * 0.07, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.06, 24]} /><meshStandardMaterial color="#2c3541" metalness={0.35} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
