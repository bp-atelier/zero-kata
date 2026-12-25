import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GridSize, PieceEffectId } from '../../types/game';

interface PieceEffectsProps {
  effect: PieceEffectId;
  color: string;
  position: [number, number, number];
  gridSize: GridSize;
}

export function PieceEffects({ effect, color, position, gridSize }: PieceEffectsProps) {
  const ageRef = useRef(0);
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const boltRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Group>(null);
  const flashLightRef = useRef<THREE.PointLight>(null);

  // Auto-cap particle count on 5x5 boards for smooth mobile FPS
  const particleCount = gridSize === 5 ? 5 : gridSize === 4 ? 7 : 9;

  const seeds = useMemo(
    () =>
      Array.from({ length: particleCount }, (_, i) => ({
        angle: (i / particleCount) * Math.PI * 2 + (i % 2) * 0.25,
        speed: 0.7 + ((i * 37) % 10) * 0.08,
        height: 0.4 + ((i * 19) % 10) * 0.09,
        offset: (i * 0.37) % 1,
      })),
    [particleCount],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    ageRef.current += dt;
    const age = ageRef.current;
    const t = state.clock.elapsedTime;

    if (ringRef.current) {
      if (effect === 'earthquake') {
        const p = Math.min(age / 0.85, 1);
        const s = 0.25 + p * 1.15;
        ringRef.current.scale.set(s, s, 1);
        const mat = ringRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = p < 1 ? (1 - p) * 0.85 : 0.14 + Math.sin(t * 2) * 0.04;
      } else if (effect === 'volcanic-lava') {
        const s = 0.42 + Math.sin(t * 3.5) * 0.05;
        ringRef.current.scale.set(s, s, 1);
        const mat = ringRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.42 + Math.sin(t * 4) * 0.16;
      }
    }

    if (boltRef.current && effect === 'lightning') {
      const mat = boltRef.current.material as THREE.MeshBasicMaterial;
      if (age < 0.28) {
        boltRef.current.visible = true;
        mat.opacity = (1 - age / 0.28) * 0.95;
      } else {
        boltRef.current.visible = Math.sin(t * 42) > 0.96;
        mat.opacity = 0.35;
      }
    }

    if (flashLightRef.current && effect === 'lightning') {
      flashLightRef.current.intensity = age < 0.2 ? (1 - age / 0.2) * 14 : 0;
    }

    if (particlesRef.current) {
      particlesRef.current.children.forEach((child, idx) => {
        const seed = seeds[idx];
        if (!seed) return;

        if (effect === 'sparks') {
          if (age < 0.95) {
            const p = age / 0.95;
            const r = p * seed.speed * 0.7;
            child.position.set(
              Math.cos(seed.angle) * r,
              Math.sin(p * Math.PI) * seed.height,
              Math.sin(seed.angle) * r,
            );
            child.scale.setScalar((1 - p * 0.5) * 0.06);
          } else {
            // Persistent slow rising glints
            const loop = ((t * 0.55 + seed.offset) % 1);
            child.position.set(
              Math.cos(seed.angle + t * 0.3) * 0.34,
              loop * 0.95,
              Math.sin(seed.angle + t * 0.3) * 0.34,
            );
            child.scale.setScalar((1 - loop) * 0.04);
          }
        } else if (effect === 'electricity') {
          const jitter = Math.sin(t * 28 + idx * 5) * 0.14;
          child.position.set(
            Math.cos(seed.angle + t * 1.8) * (0.34 + jitter * 0.5),
            0.22 + Math.abs(jitter),
            Math.sin(seed.angle + t * 1.8) * (0.34 + jitter * 0.5),
          );
          child.scale.setScalar(0.03 + Math.abs(Math.sin(t * 35 + idx)) * 0.045);
        } else if (effect === 'rain') {
          const drop = (t * 1.65 + seed.offset) % 1;
          child.position.set(
            Math.cos(seed.angle) * 0.28,
            (1 - drop) * 1.4,
            Math.sin(seed.angle) * 0.28,
          );
          child.scale.set(0.018, 0.14, 0.018);
        }
      });
    }
  });

  if (effect === 'none') return null;

  return (
    <group ref={groupRef} position={[position[0], position[1] + 0.03, position[2]]}>
      {/* Ground shockwave / lava pool */}
      {(effect === 'earthquake' || effect === 'volcanic-lava') && (
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          {effect === 'earthquake' ? (
            <ringGeometry args={[0.35, 0.52, 24]} />
          ) : (
            <circleGeometry args={[0.78, 24]} />
          )}
          <meshBasicMaterial
            color={effect === 'volcanic-lava' ? '#f97316' : '#d6d3d1'}
            transparent
            opacity={0.75}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Lightning vertical bolt flash */}
      {effect === 'lightning' && (
        <>
          <mesh ref={boltRef} position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.025, 0.08, 4.4, 6]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.95} />
          </mesh>
          <pointLight ref={flashLightRef} position={[0, 1.4, 0]} color="#bae6fd" intensity={10} distance={7} />
        </>
      )}

      {/* Sparks / Electricity / Rain lightweight particles */}
      {(effect === 'sparks' || effect === 'electricity' || effect === 'rain') && (
        <group ref={particlesRef}>
          {seeds.map((_, i) => (
            <mesh key={i}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial
                color={
                  effect === 'sparks'
                    ? '#fbbf24'
                    : effect === 'electricity'
                      ? '#38bdf8'
                      : '#7dd3fc'
                }
                transparent
                opacity={effect === 'rain' ? 0.65 : 0.9}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Keep color prop subtly used for subtle accent glow on lava */}
      {effect === 'volcanic-lava' && (
        <pointLight position={[0, 0.35, 0]} color={color} intensity={1.8} distance={2.2} />
      )}
    </group>
  );
}
