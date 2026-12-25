import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GridSize, SurfaceId } from '../../types/game';
import { SURFACES } from '../../registries/surfaces';
import { getBoardMetrics } from '../../utils/boardLayout';
import {
  createDroughtTextures,
  createMossTexture,
  createSlateTexture,
  createWaterBumpTexture,
  createWoodTexture,
} from '../../utils/proceduralTextures';

interface BoardBaseProps {
  gridSize: GridSize;
  surface: SurfaceId;
}

export function BoardBase({ gridSize, surface }: BoardBaseProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { totalSize, boardThickness } = getBoardMetrics(gridSize);
  const def = SURFACES[surface];

  const textures = useMemo(() => {
    const slate = surface === 'matte-slate' ? createSlateTexture() : null;
    const wood = surface === 'wood' ? createWoodTexture() : null;
    const drought = surface === 'drought-land' ? createDroughtTextures() : null;
    const moss = surface === 'moss-leaf' ? createMossTexture() : null;
    const waterBump = surface === 'water' ? createWaterBumpTexture() : null;
    return { slate, wood, drought, moss, waterBump };
  }, [surface]);

  useEffect(() => {
    return () => {
      textures.slate?.dispose();
      textures.wood?.dispose();
      textures.drought?.map.dispose();
      textures.drought?.bumpMap.dispose();
      textures.moss?.dispose();
      textures.waterBump?.dispose();
    };
  }, [textures]);

  // Decorative cloud puffs for floating-sky
  const cloudPositions = useMemo(() => {
    const half = totalSize * 0.5;
    return [
      [-half, -0.22, -half],
      [half, -0.2, -half],
      [-half, -0.24, half],
      [half, -0.22, half],
      [0, -0.26, -half * 1.05],
      [0, -0.26, half * 1.05],
      [-half * 1.05, -0.25, 0],
      [half * 1.05, -0.25, 0],
    ] as Array<[number, number, number]>;
  }, [totalSize]);

  // Foliage tufts around rim for moss-leaf
  const mossTufts = useMemo(() => {
    const half = totalSize * 0.48;
    return [
      [-half, 0.04, -half * 0.6],
      [half, 0.04, -half * 0.5],
      [-half * 0.7, 0.04, half],
      [half * 0.65, 0.04, half],
      [0.2, 0.04, -half],
      [-0.4, 0.04, -half],
      [-half, 0.04, 0.5],
      [half, 0.04, 0.4],
    ] as Array<[number, number, number]>;
  }, [totalSize]);

  useFrame((state, delta) => {
    if (surface === 'water' && textures.waterBump) {
      textures.waterBump.offset.x += delta * 0.08;
      textures.waterBump.offset.y += delta * 0.05;
    }
    if (groupRef.current) {
      if (surface === 'floating-sky') {
        groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.06;
      } else {
        groupRef.current.position.y = 0;
      }
    }
  });

  const isFrosted = surface === 'frosted-glass';
  const isWater = surface === 'water';

  return (
    <group ref={groupRef}>
      {/* Main Slab */}
      <mesh
        position={[0, -boardThickness / 2, 0]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[totalSize, boardThickness, totalSize]} />
        {isFrosted ? (
          <meshPhysicalMaterial
            color={def.baseColor}
            roughness={0.22}
            metalness={0.05}
            transmission={0.55}
            thickness={0.6}
            transparent
            opacity={0.86}
          />
        ) : isWater ? (
          <meshPhysicalMaterial
            color={def.baseColor}
            bumpMap={textures.waterBump ?? undefined}
            bumpScale={0.06}
            roughness={0.12}
            metalness={0.25}
            clearcoat={0.9}
            clearcoatRoughness={0.1}
          />
        ) : (
          <meshStandardMaterial
            color={
              surface === 'matte-slate' ||
              surface === 'wood' ||
              surface === 'drought-land' ||
              surface === 'moss-leaf'
                ? '#ffffff'
                : def.baseColor
            }
            map={
              textures.slate ??
              textures.wood ??
              textures.drought?.map ??
              textures.moss ??
              undefined
            }
            bumpMap={textures.drought?.bumpMap ?? undefined}
            bumpScale={surface === 'drought-land' ? 0.08 : 0}
            roughness={def.roughness}
            metalness={def.metalness}
          />
        )}
      </mesh>

      {/* Beveled bottom plinth */}
      <mesh position={[0, -boardThickness - 0.05, 0]} receiveShadow>
        <boxGeometry args={[totalSize - 0.16, 0.1, totalSize - 0.16]} />
        <meshStandardMaterial
          color={def.rimColor}
          roughness={0.75}
          metalness={0.15}
        />
      </mesh>

      {/* Floating Sky cloud rim */}
      {surface === 'floating-sky' &&
        cloudPositions.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.42 + (idx % 3) * 0.08, 12, 10]} />
            <meshStandardMaterial
              color="#f8fafc"
              roughness={0.95}
              transparent
              opacity={0.82}
            />
          </mesh>
        ))}

      {/* Moss & Leaf rim tufts */}
      {surface === 'moss-leaf' &&
        mossTufts.map((pos, idx) => (
          <mesh key={idx} position={pos} castShadow>
            <dodecahedronGeometry args={[0.14 + (idx % 2) * 0.04, 0]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#4d7c0f' : '#65a30d'}
              roughness={0.95}
            />
          </mesh>
        ))}
    </group>
  );
}
