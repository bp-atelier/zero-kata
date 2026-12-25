import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { PieceMaterialId, PieceMeshId } from '../../types/game';

interface Piece3DProps {
  mesh: PieceMeshId;
  material: PieceMaterialId;
  color: string;
  position: [number, number, number];
  scale: number;
  placedAt: number;
  isWinning?: boolean;
}

const MOLTEN_VERT = `
  varying vec3 vPos;
  varying vec3 vNormal;
  void main() {
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MOLTEN_FRAG = `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec3 vPos;
  varying vec3 vNormal;
  void main() {
    float wave = sin(vPos.x * 12.0 + uTime * 2.4) * cos(vPos.y * 10.0 - uTime * 1.9) * sin(vPos.z * 12.0 + uTime * 1.5);
    float vein = smoothstep(0.15, 0.55, wave * 0.5 + 0.5);
    vec3 core = mix(uColor * 0.35, vec3(1.0, 0.45, 0.06), vein);
    vec3 hot = mix(core, vec3(1.0, 0.96, 0.72), smoothstep(0.82, 0.98, vein));
    float rim = pow(1.0 - max(0.0, dot(vNormal, vec3(0.0, 0.4, 1.0))), 2.2);
    gl_FragColor = vec4(hot + uColor * rim * 0.45, 1.0);
  }
`;

function createStarShape(outer = 0.36, inner = 0.16, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createHeartShape(): THREE.Shape {
  const s = new THREE.Shape();
  const k = 0.032;
  s.moveTo(0, -10 * k);
  s.bezierCurveTo(-14 * k, 0, -14 * k, 12 * k, 0, 5 * k);
  s.bezierCurveTo(14 * k, 12 * k, 14 * k, 0, 0, -10 * k);
  return s;
}

function createFlameShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.34);
  s.bezierCurveTo(0.28, -0.3, 0.34, 0.02, 0.14, 0.2);
  s.bezierCurveTo(0.08, 0.26, 0.04, 0.34, 0, 0.4);
  s.bezierCurveTo(-0.08, 0.28, -0.18, 0.18, -0.12, 0.04);
  s.bezierCurveTo(-0.22, 0.14, -0.3, -0.02, -0.26, -0.16);
  s.bezierCurveTo(-0.22, -0.28, -0.12, -0.34, 0, -0.34);
  return s;
}

function createXShape(): THREE.Shape {
  const s = new THREE.Shape();
  const a = 0.34;
  const w = 0.095;
  s.moveTo(-a + w, -a);
  s.lineTo(0, -w);
  s.lineTo(a - w, -a);
  s.lineTo(a, -a + w);
  s.lineTo(w, 0);
  s.lineTo(a, a - w);
  s.lineTo(a - w, a);
  s.lineTo(0, w);
  s.lineTo(-a + w, a);
  s.lineTo(-a, a - w);
  s.lineTo(-w, 0);
  s.lineTo(-a, -a + w);
  s.closePath();
  return s;
}

function createCrownShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.32, -0.22);
  s.lineTo(-0.36, 0.16);
  s.lineTo(-0.16, -0.02);
  s.lineTo(0, 0.28);
  s.lineTo(0.16, -0.02);
  s.lineTo(0.36, 0.16);
  s.lineTo(0.32, -0.22);
  s.closePath();
  return s;
}

function createSkullShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.16, -0.3);
  s.lineTo(-0.16, -0.15);
  s.bezierCurveTo(-0.32, -0.08, -0.34, 0.28, 0, 0.32);
  s.bezierCurveTo(0.34, 0.28, 0.32, -0.08, 0.16, -0.15);
  s.lineTo(0.16, -0.3);
  s.lineTo(0.06, -0.3);
  s.lineTo(0.06, -0.21);
  s.lineTo(-0.06, -0.21);
  s.lineTo(-0.06, -0.3);
  s.closePath();
  return s;
}

function usePieceGeometry(meshId: PieceMeshId): THREE.BufferGeometry {
  return useMemo(() => {
    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.025,
      bevelSegments: 2,
    };

    switch (meshId) {
      case 'x': {
        const g = new THREE.ExtrudeGeometry(createXShape(), extrudeOpts);
        g.center();
        g.rotateX(-Math.PI / 2);
        return g;
      }
      case 'o': {
        const g = new THREE.TorusGeometry(0.28, 0.088, 16, 36);
        g.rotateX(-Math.PI / 2);
        return g;
      }
      case 'checker': {
        const g = new THREE.CylinderGeometry(0.34, 0.36, 0.16, 28);
        return g;
      }
      case 'chess-pawn': {
        const pts = [
          new THREE.Vector2(0.001, 0),
          new THREE.Vector2(0.27, 0),
          new THREE.Vector2(0.25, 0.08),
          new THREE.Vector2(0.16, 0.14),
          new THREE.Vector2(0.1, 0.36),
          new THREE.Vector2(0.15, 0.42),
          new THREE.Vector2(0.09, 0.47),
          new THREE.Vector2(0.14, 0.56),
          new THREE.Vector2(0.12, 0.65),
          new THREE.Vector2(0.001, 0.69),
        ];
        const g = new THREE.LatheGeometry(pts, 24);
        return g;
      }
      case 'chess-rook': {
        const pts = [
          new THREE.Vector2(0.001, 0),
          new THREE.Vector2(0.28, 0),
          new THREE.Vector2(0.26, 0.1),
          new THREE.Vector2(0.2, 0.16),
          new THREE.Vector2(0.17, 0.46),
          new THREE.Vector2(0.24, 0.52),
          new THREE.Vector2(0.24, 0.66),
          new THREE.Vector2(0.17, 0.66),
          new THREE.Vector2(0.15, 0.58),
          new THREE.Vector2(0.001, 0.58),
        ];
        const g = new THREE.LatheGeometry(pts, 20);
        return g;
      }
      case 'chess-crown': {
        const g = new THREE.ExtrudeGeometry(createCrownShape(), extrudeOpts);
        g.center();
        g.translate(0, 0.24, 0);
        return g;
      }
      case 'emoji-star': {
        const g = new THREE.ExtrudeGeometry(createStarShape(), extrudeOpts);
        g.center();
        g.rotateX(-Math.PI / 2);
        return g;
      }
      case 'emoji-fire': {
        const g = new THREE.ExtrudeGeometry(createFlameShape(), extrudeOpts);
        g.center();
        g.translate(0, 0.36, 0);
        return g;
      }
      case 'emoji-skull': {
        const g = new THREE.ExtrudeGeometry(createSkullShape(), extrudeOpts);
        g.center();
        g.translate(0, 0.32, 0);
        return g;
      }
      case 'emoji-heart': {
        const g = new THREE.ExtrudeGeometry(createHeartShape(), extrudeOpts);
        g.center();
        g.translate(0, 0.34, 0);
        return g;
      }
    }
  }, [meshId]);
}

function getRestingY(meshId: PieceMeshId): number {
  switch (meshId) {
    case 'x':
    case 'o':
    case 'emoji-star':
      return 0.11;
    case 'checker':
      return 0.08;
    default:
      return 0.02;
  }
}

export function Piece3D({
  mesh,
  material,
  color,
  position,
  scale,
  placedAt,
  isWinning = false,
}: Piece3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const discoMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const animRef = useRef({ elapsed: 0, startTime: placedAt });
  const geometry = usePieceGeometry(mesh);
  const restingY = getRestingY(mesh);

  const moltenMaterial = useMemo(() => {
    if (material !== 'molten-flame') return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
      },
      vertexShader: MOLTEN_VERT,
      fragmentShader: MOLTEN_FRAG,
    });
  }, [material, color]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      moltenMaterial?.dispose();
    };
  }, [moltenMaterial]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (moltenMaterial) {
      moltenMaterial.uniforms.uTime.value = t;
    }

    if (discoMatRef.current && material === 'disco-metallic') {
      const base = new THREE.Color(color);
      const hsl = { h: 0, s: 0, l: 0 };
      base.getHSL(hsl);
      discoMatRef.current.emissive.setHSL((hsl.h + t * 0.25) % 1, 0.75, 0.28);
    }

    if (!groupRef.current) return;

    // Ease-out drop + brief squash-and-stretch landing
    animRef.current.elapsed += dt;
    const age = animRef.current.elapsed;
    const dropDur = 0.26;
    const squashDur = 0.42;

    if (age < dropDur) {
      const p = age / dropDur;
      const eased = 1 - Math.pow(1 - p, 3);
      groupRef.current.position.y = position[1] + restingY * scale + (1 - eased) * 2.5;
      groupRef.current.scale.set(scale * 0.96, scale * 1.08, scale * 0.96);
    } else if (age < squashDur) {
      const p = (age - dropDur) / (squashDur - dropDur);
      const bounce = Math.sin(p * Math.PI);
      groupRef.current.position.y = position[1] + restingY * scale;
      groupRef.current.scale.set(
        scale * (1 + bounce * 0.14),
        scale * (1 - bounce * 0.18),
        scale * (1 + bounce * 0.14),
      );
    } else {
      const winLift = isWinning ? Math.sin(t * 6) * 0.08 + 0.12 : 0;
      groupRef.current.position.y = position[1] + restingY * scale + winLift;
      groupRef.current.scale.setScalar(scale * (isWinning ? 1.06 : 1));
    }
  });

  const renderStandardMat = () => {
    switch (material) {
      case 'neon-glow':
        return (
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={isWinning ? 2.1 : 1.15}
            roughness={0.22}
            metalness={0.18}
          />
        );
      case 'mossy-stone':
        return (
          <meshStandardMaterial
            color={color}
            emissive="#1a2e05"
            emissiveIntensity={0.25}
            roughness={0.92}
            metalness={0.04}
          />
        );
      case 'disco-metallic':
        return (
          <meshStandardMaterial
            ref={discoMatRef}
            color={color}
            metalness={0.92}
            roughness={0.14}
            emissive={color}
            emissiveIntensity={0.45}
          />
        );
      case 'solid-matte':
      default:
        return (
          <meshStandardMaterial
            color={color}
            roughness={0.52}
            metalness={0.08}
          />
        );
    }
  };

  return (
    <group
      ref={groupRef}
      position={[position[0], position[1] + restingY * scale + 2.5, position[2]]}
      scale={scale}
    >
      <mesh
        geometry={geometry}
        material={moltenMaterial ?? undefined}
        castShadow
        receiveShadow
      >
        {!moltenMaterial && renderStandardMat()}
      </mesh>

      {/* Subtle neon halo ring at base */}
      {material === 'neon-glow' && (
        <mesh position={[0, -restingY + 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.32, 0.42, 28]} />
          <meshBasicMaterial color={color} transparent opacity={0.4} />
        </mesh>
      )}
    </group>
  );
}
