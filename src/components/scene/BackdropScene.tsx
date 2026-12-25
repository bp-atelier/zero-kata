import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BackdropId } from '../../types/game';
import { BACKDROPS } from '../../registries/backdrops';
import { createTronGridTexture } from '../../utils/proceduralTextures';

interface BackdropSceneProps {
  backdrop: BackdropId;
}

export function BackdropScene({ backdrop }: BackdropSceneProps) {
  const def = BACKDROPS[backdrop];
  const rainbowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const discoLight1 = useRef<THREE.PointLight>(null);
  const discoLight2 = useRef<THREE.PointLight>(null);
  const mistGroupRef = useRef<THREE.Group>(null);

  const tronTex = useMemo(
    () => (backdrop === 'tron-grid' ? createTronGridTexture() : null),
    [backdrop],
  );

  useEffect(() => {
    return () => {
      tronTex?.dispose();
    };
  }, [tronTex]);

  const mistSpheres = useMemo(
    () => [
      { pos: [-5.5, -1.2, -5] as [number, number, number], r: 2.2 },
      { pos: [5.8, -1.4, -4.5] as [number, number, number], r: 2.5 },
      { pos: [-4.2, -1.5, 4.8] as [number, number, number], r: 1.9 },
      { pos: [4.5, -1.3, 5.2] as [number, number, number], r: 2.1 },
    ],
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (backdrop === 'tron-grid' && tronTex) {
      tronTex.offset.y += delta * 0.45;
    }

    if (backdrop === 'breathing-rainbow' && rainbowMatRef.current) {
      const hue = (t * 0.08) % 1;
      rainbowMatRef.current.color.setHSL(hue, 0.55, 0.14);
    }

    if (backdrop === 'dance-floor') {
      if (discoLight1.current) {
        discoLight1.current.position.set(Math.cos(t * 1.4) * 5, 4.5, Math.sin(t * 1.4) * 5);
        discoLight1.current.color.setHSL((t * 0.25) % 1, 0.9, 0.6);
      }
      if (discoLight2.current) {
        discoLight2.current.position.set(Math.cos(t * 1.4 + Math.PI) * 5, 4.5, Math.sin(t * 1.4 + Math.PI) * 5);
        discoLight2.current.color.setHSL((t * 0.25 + 0.5) % 1, 0.9, 0.6);
      }
    }

    if (backdrop === 'mist-cloud' && mistGroupRef.current) {
      mistGroupRef.current.rotation.y += delta * 0.04;
    }
  });

  return (
    <>
      <color attach="background" args={[def.bgColor]} />
      <fog attach="fog" args={[def.fogColor, def.fogNear, def.fogFar]} />

      {/* Lighting rig */}
      <ambientLight intensity={def.ambientIntensity} color={def.ambientColor} />
      <directionalLight
        position={[5.5, 9, 5]}
        intensity={def.keyLightIntensity}
        color={def.keyLightColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={25}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <directionalLight
        position={[-6, 4, -5]}
        intensity={def.rimLightIntensity}
        color={def.rimLightColor}
      />

      {/* Golden Glow warm overhead orb */}
      {backdrop === 'golden-glow' && (
        <mesh position={[0, -3.2, -9]}>
          <sphereGeometry args={[4.5, 24, 16]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.18} />
        </mesh>
      )}

      {/* Tron receding neon floor */}
      {backdrop === 'tron-grid' && tronTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]}>
          <planeGeometry args={[42, 42]} />
          <meshBasicMaterial map={tronTex} transparent opacity={0.75} />
        </mesh>
      )}

      {/* Mist Cloud drifting spheres */}
      {backdrop === 'mist-cloud' && (
        <group ref={mistGroupRef}>
          {mistSpheres.map((s, i) => (
            <mesh key={i} position={s.pos}>
              <sphereGeometry args={[s.r, 16, 12]} />
              <meshStandardMaterial
                color="#cbd5e1"
                transparent
                opacity={0.2}
                roughness={1}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Breathing Rainbow shader dome */}
      {backdrop === 'breathing-rainbow' && (
        <mesh>
          <sphereGeometry args={[22, 24, 16]} />
          <meshBasicMaterial
            ref={rainbowMatRef}
            color="#1e1b4b"
            side={THREE.BackSide}
          />
        </mesh>
      )}

      {/* Dance Floor rotating colored spotlights */}
      {backdrop === 'dance-floor' && (
        <>
          <pointLight ref={discoLight1} intensity={16} distance={18} />
          <pointLight ref={discoLight2} intensity={16} distance={18} />
        </>
      )}

      {/* Gothic Purple deep rim floor ring */}
      {backdrop === 'gothic-purple' && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
          <ringGeometry args={[3.4, 5.6, 48]} />
          <meshBasicMaterial color="#7e22ce" transparent opacity={0.18} />
        </mesh>
      )}
    </>
  );
}
