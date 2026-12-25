import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GridSize, WinEffectId, WinResult } from '../../types/game';
import { getCellWorldPosition } from '../../utils/boardLayout';

interface WinFinisherProps {
  winResult: WinResult;
  gridSize: GridSize;
  winEffect: WinEffectId;
  color: string;
  onComplete: () => void;
}

export function WinFinisher({
  winResult,
  gridSize,
  winEffect,
  color,
  onComplete,
}: WinFinisherProps) {
  const ageRef = useRef(0);
  const completedRef = useRef(false);
  const beamRef = useRef<THREE.Mesh>(null);
  const vortexRef = useRef<THREE.Group>(null);
  const crystalsRef = useRef<THREE.Group>(null);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    ageRef.current = 0;
    completedRef.current = false;
  }, [winResult]);

  const { mid, length, angleY } = useMemo(() => {
    const startArr = getCellWorldPosition(winResult.line[0], gridSize);
    const endArr = getCellWorldPosition(
      winResult.line[winResult.line.length - 1],
      gridSize,
    );
    const s = new THREE.Vector3(...startArr);
    const e = new THREE.Vector3(...endArr);
    const m = s.clone().add(e).multiplyScalar(0.5);
    const diff = e.clone().sub(s);
    const len = diff.length() + 0.9;
    const ang = -Math.atan2(diff.z, diff.x);
    return { mid: m, length: len, angleY: ang };
  }, [winResult, gridSize]);

  const crystalPositions = useMemo(() => {
    const count = 7;
    return Array.from({ length: count }, (_, i) => {
      const f = i / (count - 1) - 0.5;
      return f * length * 0.92;
    });
  }, [length]);

  useFrame((state, delta) => {
    ageRef.current += Math.min(delta, 0.05);
    const duration = 1.4;
    const p = Math.min(ageRef.current / duration, 1);
    const t = state.clock.elapsedTime;

    if (beamRef.current) {
      if (winEffect === 'firewall') {
        beamRef.current.scale.set(p, Math.sin(Math.min(p * 1.4, 1) * Math.PI * 0.5), 1);
      } else if (winEffect === 'gunfire-laser') {
        beamRef.current.scale.set(Math.min(p * 2.2, 1), 1 + Math.sin(t * 40) * 0.2, 1);
      } else if (winEffect === 'earth-splitter') {
        beamRef.current.scale.set(Math.min(p * 1.6, 1), 1, Math.min(p * 1.8, 1));
      }
    }

    if (crystalsRef.current && winEffect === 'ice-wall') {
      crystalsRef.current.children.forEach((child, idx) => {
        const threshold = idx / crystalsRef.current!.children.length;
        const localP = Math.max(0, Math.min(1, (p - threshold * 0.6) * 2.5));
        child.scale.set(1, localP, 1);
        child.position.y = localP * 0.48;
      });
    }

    if (vortexRef.current && winEffect === 'tornado') {
      const x = (-0.5 + p) * length;
      vortexRef.current.position.x = x;
      vortexRef.current.rotation.y = t * 12;
    }

    if (p >= 1 && !completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current();
    }
  });

  return (
    <group position={[mid.x, 0.06, mid.z]} rotation={[0, angleY, 0]}>
      {winEffect === 'firewall' && (
        <mesh ref={beamRef} position={[0, 0.55, 0]}>
          <boxGeometry args={[length, 1.15, 0.24]} />
          <meshBasicMaterial color="#f97316" transparent opacity={0.78} />
        </mesh>
      )}

      {winEffect === 'gunfire-laser' && (
        <mesh ref={beamRef} position={[0, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, length, 14]} />
          <meshBasicMaterial color={color} transparent opacity={0.95} />
        </mesh>
      )}

      {winEffect === 'earth-splitter' && (
        <mesh ref={beamRef} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[length, 0.48]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.9} />
        </mesh>
      )}

      {winEffect === 'ice-wall' && (
        <group ref={crystalsRef}>
          {crystalPositions.map((x, idx) => (
            <mesh key={idx} position={[x, 0, 0]} scale={[1, 0.01, 1]}>
              <coneGeometry args={[0.24, 1.05 + (idx % 2) * 0.25, 5]} />
              <meshStandardMaterial
                color="#7dd3fc"
                emissive="#38bdf8"
                emissiveIntensity={0.65}
                transparent
                opacity={0.86}
                roughness={0.12}
              />
            </mesh>
          ))}
        </group>
      )}

      {winEffect === 'tornado' && (
        <group ref={vortexRef} position={[-length * 0.5, 0.1, 0]}>
          {[0, 1, 2, 3, 4].map((ring) => (
            <mesh
              key={ring}
              position={[0, 0.22 + ring * 0.26, 0]}
              rotation={[Math.PI / 2, 0, ring * 0.8]}
            >
              <torusGeometry args={[0.22 + ring * 0.11, 0.045, 8, 18]} />
              <meshBasicMaterial color="#e2e8f0" transparent opacity={0.65} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
