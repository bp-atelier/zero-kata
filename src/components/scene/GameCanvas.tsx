import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { GridSize } from '../../types/game';
import { getCameraDistance } from '../../utils/boardLayout';

interface CameraRigProps {
  gridSize: GridSize;
  shakeTrigger: number;
}

function CameraRig({ gridSize, shakeTrigger }: CameraRigProps) {
  const { camera } = useThree();
  const shakeRef = useRef(0);
  const lastTriggerRef = useRef(shakeTrigger);

  useEffect(() => {
    if (shakeTrigger !== lastTriggerRef.current) {
      lastTriggerRef.current = shakeTrigger;
      shakeRef.current = 0.22;
    }
  }, [shakeTrigger]);

  useEffect(() => {
    const dist = getCameraDistance(gridSize);
    camera.position.set(0, dist * 0.85, dist * 0.72);
    camera.lookAt(0, 0, 0);
  }, [gridSize, camera]);

  useFrame((_, delta) => {
    if (shakeRef.current > 0.002) {
      const s = shakeRef.current;
      camera.position.x += (Math.random() - 0.5) * s;
      camera.position.y += (Math.random() - 0.5) * s;
      shakeRef.current *= Math.pow(0.04, delta);
    } else {
      shakeRef.current = 0;
    }
  });

  return null;
}

interface GameCanvasProps {
  gridSize: GridSize;
  shakeTrigger: number;
  children: React.ReactNode;
}

export function GameCanvas({ gridSize, shakeTrigger, children }: GameCanvasProps) {
  return (
    <div className="fixed inset-0 w-full h-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 42, near: 0.1, far: 100, position: [0, 6.3, 5.3] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <CameraRig gridSize={gridSize} shakeTrigger={shakeTrigger} />
        <OrbitControls
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={4.2}
          maxDistance={15}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI / 2.25}
        />
        {children}
      </Canvas>
    </div>
  );
}
