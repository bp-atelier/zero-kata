import { useState } from 'react';
import type { CellValue, GridSize } from '../../types/game';
import { getBoardMetrics, getCellWorldPosition } from '../../utils/boardLayout';

interface BoardCellsProps {
  gridSize: GridSize;
  board: CellValue[];
  activeColor: string;
  interactive: boolean;
  onCellClick: (index: number) => void;
}

export function BoardCells({
  gridSize,
  board,
  activeColor,
  interactive,
  onCellClick,
}: BoardCellsProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const { cellSize } = getBoardMetrics(gridSize);

  return (
    <group>
      {board.map((cell, idx) => {
        const pos = getCellWorldPosition(idx, gridSize);
        const isEmpty = cell === null;
        const isHovered = interactive && isEmpty && hoveredIdx === idx;

        return (
          <group key={idx} position={pos}>
            {/* Invisible raycast hitbox */}
            <mesh
              position={[0, 0.03, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              onClick={(e) => {
                e.stopPropagation();
                if (interactive && isEmpty) {
                  onCellClick(idx);
                }
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                if (interactive && isEmpty) {
                  setHoveredIdx(idx);
                  document.body.style.cursor = 'pointer';
                }
              }}
              onPointerOut={() => {
                setHoveredIdx((prev) => (prev === idx ? null : prev));
                document.body.style.cursor = 'auto';
              }}
            >
              <planeGeometry args={[cellSize * 0.92, cellSize * 0.92]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>

            {/* Hover ring tinted with active player's color */}
            {isHovered && (
              <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[cellSize * 0.28, cellSize * 0.37, 32]} />
                <meshBasicMaterial
                  color={activeColor}
                  transparent
                  opacity={0.75}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
