import { useCallback, useEffect, useState } from 'react';
import type { BestOfTarget, PlayerId } from './types/game';
import { useGameStore } from './store/useGameStore';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { soundManager } from './audio/soundManager';
import { getBestMove } from './engine/ai';
import { getCellWorldPosition } from './utils/boardLayout';
import { GameCanvas } from './components/scene/GameCanvas';
import { BackdropScene } from './components/scene/BackdropScene';
import { BoardBase } from './components/scene/BoardBase';
import { BoardDividers } from './components/scene/BoardDividers';
import { BoardCells } from './components/scene/BoardCells';
import { Piece3D } from './components/scene/Piece3D';
import { PieceEffects } from './components/scene/PieceEffects';
import { WinFinisher } from './components/scene/WinFinisher';
import { CanvasErrorBoundary } from './components/ui/CanvasErrorBoundary';
import { TopHud } from './components/ui/TopHud';
import { BottomHud } from './components/ui/BottomHud';
import { BoardModal } from './components/ui/BoardModal';
import { PlayerDrawer } from './components/ui/PlayerDrawer';
import { AboutModal } from './components/ui/AboutModal';
import { VictoryOverlay } from './components/ui/VictoryOverlay';

const BEST_OF_SEQUENCE: BestOfTarget[] = [1, 3, 5, 7, 0];

export function App() {
  const boardConfig = useGameStore((s) => s.boardConfig);
  const board = useGameStore((s) => s.board);
  const moveHistory = useGameStore((s) => s.moveHistory);
  const players = useGameStore((s) => s.players);
  const scores = useGameStore((s) => s.scores);
  const bestOf = useGameStore((s) => s.bestOf);
  const currentPlayer = useGameStore((s) => s.currentPlayer);
  const roundStatus = useGameStore((s) => s.roundStatus);
  const winResult = useGameStore((s) => s.winResult);
  const matchWinner = useGameStore((s) => s.matchWinner);
  const bgmEnabled = useGameStore((s) => s.bgmEnabled);
  const sfxEnabled = useGameStore((s) => s.sfxEnabled);
  const screenShakeTrigger = useGameStore((s) => s.screenShakeTrigger);

  const placePiece = useGameStore((s) => s.placePiece);
  const undoMove = useGameStore((s) => s.undoMove);
  const resetRound = useGameStore((s) => s.resetRound);
  const resetMatch = useGameStore((s) => s.resetMatch);
  const setBoardConfig = useGameStore((s) => s.setBoardConfig);
  const setPlayerConfig = useGameStore((s) => s.setPlayerConfig);
  const setBestOf = useGameStore((s) => s.setBestOf);
  const toggleBgm = useGameStore((s) => s.toggleBgm);
  const toggleSfx = useGameStore((s) => s.toggleSfx);

  const { canInstall, isInstalled, promptInstall } = useInstallPrompt();

  const [showVictory, setShowVictory] = useState(false);
  const [boardModalOpen, setBoardModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<PlayerId | null>(null);

  useEffect(() => {
    soundManager.setBgmEnabled(bgmEnabled);
  }, [bgmEnabled]);

  useEffect(() => {
    soundManager.setSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  useEffect(() => {
    soundManager.setBackdrop(boardConfig.backdrop);
  }, [boardConfig.backdrop]);

  useEffect(() => {
    if (roundStatus === 'playing') {
      setShowVictory(false);
    } else if (roundStatus === 'draw') {
      soundManager.playDraw();
      setShowVictory(true);
    }
  }, [roundStatus]);

  useEffect(() => {
    if (roundStatus === 'won' && winResult) {
      if (matchWinner) {
        soundManager.playMatchWin();
      } else {
        soundManager.playWin(players[winResult.winner].winEffect);
      }
    }
  }, [roundStatus, winResult, matchWinner, players]);

  const isAiTurn =
    roundStatus === 'playing' &&
    matchWinner === null &&
    currentPlayer === 2 &&
    Boolean(players[2].isBot);

  const handlePlace = useCallback(
    (index: number) => {
      const state = useGameStore.getState();
      const activePlayer = state.players[state.currentPlayer];
      const placed = placePiece(index);
      if (placed) {
        soundManager.playPlace(activePlayer.effect);
      }
    },
    [placePiece],
  );

  useEffect(() => {
    if (!isAiTurn) return;
    const timer = window.setTimeout(() => {
      const state = useGameStore.getState();
      if (state.roundStatus !== 'playing' || state.currentPlayer !== 2) return;
      const moveIdx = getBestMove(
        state.board,
        2,
        state.players[2].botDifficulty ?? 'medium',
        state.boardConfig.gridSize,
        state.boardConfig.winLength,
      );
      if (moveIdx >= 0) {
        handlePlace(moveIdx);
      }
    }, 420);
    return () => window.clearTimeout(timer);
  }, [isAiTurn, moveHistory.length, handlePlace]);

  const handleCycleBestOf = () => {
    const idx = BEST_OF_SEQUENCE.indexOf(bestOf);
    const next = BEST_OF_SEQUENCE[(idx + 1) % BEST_OF_SEQUENCE.length];
    setBestOf(next);
  };

  const pieceScale =
    boardConfig.gridSize === 3 ? 1.15 : boardConfig.gridSize === 4 ? 0.98 : 0.84;

  const winningSet = new Set(winResult?.line ?? []);
  const winnerConfig = winResult ? players[winResult.winner] : null;

  return (
    <main
      className="relative h-full w-full overflow-hidden bg-zinc-950"
      onPointerDown={() => soundManager.unlock()}
    >
      <CanvasErrorBoundary>
        <GameCanvas gridSize={boardConfig.gridSize} shakeTrigger={screenShakeTrigger}>
          <BackdropScene backdrop={boardConfig.backdrop} />
          <BoardBase gridSize={boardConfig.gridSize} surface={boardConfig.surface} />
          <BoardDividers gridSize={boardConfig.gridSize} divider={boardConfig.divider} />
          <BoardCells
            gridSize={boardConfig.gridSize}
            board={board}
            activeColor={players[currentPlayer].color}
            interactive={
              roundStatus === 'playing' && !isAiTurn && matchWinner === null
            }
            onCellClick={handlePlace}
          />

          {moveHistory.map((move) => {
            const p = players[move.player];
            const pos = getCellWorldPosition(move.index, boardConfig.gridSize);
            return (
              <group key={`${move.index}-${move.placedAt}`}>
                <Piece3D
                  mesh={p.mesh}
                  material={p.material}
                  color={p.color}
                  position={pos}
                  scale={pieceScale}
                  placedAt={move.placedAt}
                  isWinning={winningSet.has(move.index)}
                />
                <PieceEffects
                  effect={p.effect}
                  color={p.color}
                  position={pos}
                  gridSize={boardConfig.gridSize}
                />
              </group>
            );
          })}

          {roundStatus === 'won' && winResult && (
            <WinFinisher
              winResult={winResult}
              gridSize={boardConfig.gridSize}
              winEffect={players[winResult.winner].winEffect}
              color={players[winResult.winner].color}
              onComplete={() => setShowVictory(true)}
            />
          )}
        </GameCanvas>
      </CanvasErrorBoundary>

      <TopHud
        players={players}
        scores={scores}
        currentPlayer={currentPlayer}
        bestOf={bestOf}
        roundPlaying={roundStatus === 'playing' && matchWinner === null}
        onSelectPlayer={(id) => setEditingPlayer(id)}
        onCycleBestOf={handleCycleBestOf}
      />

      <BottomHud
        bgmEnabled={bgmEnabled}
        sfxEnabled={sfxEnabled}
        canUndo={moveHistory.length > 0 && roundStatus === 'playing'}
        onToggleBgm={toggleBgm}
        onToggleSfx={toggleSfx}
        onOpenBoard={() => setBoardModalOpen(true)}
        onUndo={undoMove}
        onReset={resetRound}
        onOpenAbout={() => setAboutModalOpen(true)}
      />

      <VictoryOverlay
        visible={showVictory}
        roundStatus={roundStatus}
        winner={winnerConfig}
        matchWinner={matchWinner}
        onNextRound={resetRound}
        onRematch={resetMatch}
      />

      <BoardModal
        open={boardModalOpen}
        config={boardConfig}
        onChange={setBoardConfig}
        onClose={() => setBoardModalOpen(false)}
      />

      <PlayerDrawer
        openPlayerId={editingPlayer}
        players={players}
        onChange={setPlayerConfig}
        onClose={() => setEditingPlayer(null)}
      />

      <AboutModal
        open={aboutModalOpen}
        canInstall={canInstall}
        isInstalled={isInstalled}
        onInstall={() => {
          void promptInstall();
        }}
        onClose={() => setAboutModalOpen(false)}
      />
    </main>
  );
}

export default App;
