import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import type { DividerId, GridSize } from '../../types/game';
import { getBoardMetrics } from '../../utils/boardLayout';
import {
  createMarchingAntsTexture,
  createPoliceTapeTexture,
  createRoadDividerTexture,
  createTempleRopeTexture,
} from '../../utils/proceduralTextures';

interface BoardDividersProps {
  gridSize: GridSize;
  divider: DividerId;
}

export function BoardDividers({ gridSize, divider }: BoardDividersProps) {
  const { cellSize, boardSpan } = getBoardMetrics(gridSize);

  const offsets = useMemo(() => {
    const arr: number[] = [];
    for (let i = 1; i < gridSize; i++) {
      arr.push(-boardSpan / 2 + i * cellSize);
    }
    return arr;
  }, [gridSize, boardSpan, cellSize]);

  const texture = useMemo(() => {
    switch (divider) {
      case 'police-tape':
        return createPoliceTapeTexture();
      case 'road-divider':
        return createRoadDividerTexture();
      case 'temple-ropes':
        return createTempleRopeTexture();
      case 'marching-ants':
        return createMarchingAntsTexture();
      default:
        return null;
    }
  }, [divider]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useFrame((_, delta) => {
    if (!texture) return;
    if (divider === 'police-tape') texture.offset.x += delta * 0.35;
    else if (divider === 'road-divider') texture.offset.x -= delta * 0.55;
    else if (divider === 'temple-ropes') texture.offset.x += delta * 0.12;
    else if (divider === 'marching-ants') texture.offset.x += delta * 0.65;
  });

  const barThickness = divider === 'police-tape' ? 0.11 : divider === 'road-divider' ? 0.1 : 0.065;
  const barHeight = divider === 'neon-bar' ? 0.055 : divider === 'temple-ropes' ? 0.055 : 0.032;
  const length = boardSpan + 0.08;

  const renderMaterial = () => {
    switch (divider) {
      case 'neon-bar':
        return (
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#38bdf8"
            emissiveIntensity={2.0}
            roughness={0.2}
          />
        );
      case 'police-tape':
      case 'road-divider':
      case 'temple-ropes':
      case 'marching-ants':
        return (
          <meshStandardMaterial
            map={texture ?? undefined}
            roughness={divider === 'temple-ropes' ? 0.85 : 0.5}
            metalness={0.05}
          />
        );
      case 'minimal-line':
      default:
        return (
          <meshStandardMaterial
            color="#94a3b8"
            roughness={0.45}
            metalness={0.3}
          />
        );
    }
  };

  return (
    <group position={[0, 0.02, 0]}>
      {/* Vertical lines (along Z) */}
      {offsets.map((offset, idx) =>
        divider === 'temple-ropes' ? (
          <mesh
            key={`v-${idx}`}
            position={[offset, 0.01, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.036, 0.036, length, 10]} />
            {renderMaterial()}
          </mesh>
        ) : (
          <mesh
            key={`v-${idx}`}
            position={[offset, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            castShadow
          >
            <boxGeometry args={[length, barHeight, barThickness]} />
            {renderMaterial()}
          </mesh>
        ),
      )}

      {/* Horizontal lines (along X) */}
      {offsets.map((offset, idx) =>
        divider === 'temple-ropes' ? (
          <mesh
            key={`h-${idx}`}
            position={[0, 0.01, offset]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.036, 0.036, length, 10]} />
            {renderMaterial()}
          </mesh>
        ) : (
          <mesh key={`h-${idx}`} position={[0, 0, offset]} castShadow>
            <boxGeometry args={[length, barHeight, barThickness]} />
            {renderMaterial()}
          </mesh>
        ),
      )}
    </group>
  );
}
