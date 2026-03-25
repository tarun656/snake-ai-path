import { useSnakeGame, GameMode } from "@/hooks/useSnakeGame";
import { GameBoard } from "@/components/GameBoard";
import { GRID_SIZE } from "@/lib/algorithms";

const SPEED_OPTIONS = [
  { label: "Slow", value: 250 },
  { label: "Normal", value: 150 },
  { label: "Fast", value: 80 },
  { label: "Insane", value: 40 },
];

export default function SnakeGame() {
  const {
    snake,
    food,
    mode,
    status,
    score,
    highScore,
    speed,
    startGame,
    pauseGame,
    reset,
    changeMode,
    changeSpeed,
    setDirection,
  } = useSnakeGame();

  const modeLabels: Record<GameMode, string> = {
    bfs: "BFS (Breadth-First)",
    dfs: "DFS (Depth-First)",
    manual: "Manual (Arrow Keys)",
  };

  const modeDescriptions: Record<GameMode, string> = {
    bfs: "Finds the shortest path to food using breadth-first search — explores all directions equally before going deeper.",
    dfs: "Explores one path deeply before backtracking — may take longer routes but covers more of the grid.",
    manual: "Use arrow keys to control the snake yourself!",
  };

  const handleMobileDirection = (dx: number, dy: number) => {
    if (mode !== "manual") return;
    setDirection({ x: dx, y: dy });
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className="text-4xl font-bold text-green-400 tracking-tight font-mono">
          🐍 AI Snake
        </h1>
        <p className="text-gray-400 text-sm mt-1">Powered by DFS & BFS Pathfinding</p>
      </div>

      {/* Score Bar */}
      <div className="flex gap-8 mb-4">
        <div className="text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Score</p>
          <p className="text-2xl font-bold text-green-400 font-mono">{score}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Best</p>
          <p className="text-2xl font-bold text-yellow-400 font-mono">{highScore}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Length</p>
          <p className="text-2xl font-bold text-blue-400 font-mono">{snake.length}</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Game Board */}
        <div className="flex flex-col items-center gap-4">
          <GameBoard snake={snake} food={food} mode={mode} />

          {/* Mobile Controls */}
          {mode === "manual" && (
            <div className="grid grid-cols-3 gap-2 mt-2 lg:hidden">
              <div />
              <button
                className="bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-lg p-3 text-white text-xl font-bold"
                onClick={() => handleMobileDirection(0, -1)}
              >
                ↑
              </button>
              <div />
              <button
                className="bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-lg p-3 text-white text-xl font-bold"
                onClick={() => handleMobileDirection(-1, 0)}
              >
                ←
              </button>
              <button
                className="bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-lg p-3 text-white text-xl font-bold"
                onClick={() => handleMobileDirection(0, 1)}
              >
                ↓
              </button>
              <button
                className="bg-gray-800 hover:bg-gray-700 active:bg-gray-600 rounded-lg p-3 text-white text-xl font-bold"
                onClick={() => handleMobileDirection(1, 0)}
              >
                →
              </button>
            </div>
          )}

          {/* Game State Overlay */}
          {(status === "idle" || status === "gameover" || status === "paused") && (
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ position: "relative" }}
            >
              <div className="bg-gray-900/95 border border-gray-700 rounded-2xl p-8 text-center shadow-2xl max-w-xs w-full">
                {status === "gameover" && (
                  <>
                    <p className="text-red-400 text-2xl font-bold mb-1">Game Over!</p>
                    <p className="text-gray-400 text-sm mb-4">Final score: {score}</p>
                  </>
                )}
                {status === "paused" && (
                  <p className="text-yellow-400 text-2xl font-bold mb-4">Paused</p>
                )}
                {status === "idle" && (
                  <>
                    <p className="text-green-400 text-xl font-bold mb-2">Ready to play?</p>
                    <p className="text-gray-500 text-xs mb-4">
                      Select a mode and press Start
                    </p>
                  </>
                )}
                <div className="flex gap-3 justify-center">
                  {status === "paused" ? (
                    <button
                      onClick={pauseGame}
                      className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                    >
                      Resume
                    </button>
                  ) : (
                    <button
                      onClick={startGame}
                      className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                    >
                      {status === "gameover" ? "Play Again" : "Start Game"}
                    </button>
                  )}
                  {status === "gameover" && (
                    <button
                      onClick={reset}
                      className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Controls Panel */}
        <div className="flex flex-col gap-4 w-64">
          {/* Mode Selector */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              AI Mode
            </h2>
            <div className="flex flex-col gap-2">
              {(["bfs", "dfs", "manual"] as GameMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => changeMode(m)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium text-left transition-all ${
                    mode === m
                      ? "bg-green-600 text-white shadow-lg shadow-green-900/40"
                      : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                  }`}
                >
                  {modeLabels[m]}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-3 leading-relaxed">
              {modeDescriptions[mode]}
            </p>
          </div>

          {/* Speed Control */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Speed
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => changeSpeed(opt.value)}
                  className={`py-2 rounded-lg text-sm font-medium transition-all ${
                    speed === opt.value
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40"
                      : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Game Controls */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Controls
            </h2>
            <div className="flex flex-col gap-2">
              {status === "idle" || status === "gameover" ? (
                <button
                  onClick={startGame}
                  className="w-full bg-green-600 hover:bg-green-500 text-white py-2.5 rounded-lg font-semibold transition-colors"
                >
                  {status === "gameover" ? "Play Again" : "Start Game"}
                </button>
              ) : (
                <button
                  onClick={pauseGame}
                  className="w-full bg-yellow-600 hover:bg-yellow-500 text-white py-2.5 rounded-lg font-semibold transition-colors"
                >
                  {status === "paused" ? "Resume" : "Pause"}
                </button>
              )}
              <button
                onClick={reset}
                className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2.5 rounded-lg font-semibold transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Algorithm Info */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              How It Works
            </h2>
            <div className="space-y-3 text-xs text-gray-500 leading-relaxed">
              <div>
                <span className="text-green-400 font-semibold">BFS</span> — explores
                nearest cells first. Guarantees shortest path but uses more memory.
              </div>
              <div>
                <span className="text-blue-400 font-semibold">DFS</span> — dives deep
                down one path first. Uses less memory but path may not be shortest.
              </div>
              <div>
                <span className="text-purple-400 font-semibold">Manual</span> — you
                control the snake with arrow keys. Can you beat the AI?
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Stats
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Grid Size</span>
                <span className="text-gray-300 font-mono">{GRID_SIZE}×{GRID_SIZE}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Coverage</span>
                <span className="text-gray-300 font-mono">
                  {((snake.length / (GRID_SIZE * GRID_SIZE)) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tick Rate</span>
                <span className="text-gray-300 font-mono">{1000 / speed} fps</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
