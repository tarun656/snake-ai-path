import { Point, GRID_SIZE, pointsEqual } from "@/lib/algorithms";
import { GameMode } from "@/hooks/useSnakeGame";

interface GameBoardProps {
  snake: Point[];
  food: Point;
  mode: GameMode;
}

export function GameBoard({ snake, food, mode }: GameBoardProps) {
  const cellSize = Math.min(500, window.innerWidth - 48) / GRID_SIZE;

  const boardSize = cellSize * GRID_SIZE;

  const head = snake[0];

  const getCellType = (x: number, y: number): string => {
    const pt = { x, y };
    if (pointsEqual(pt, head)) return "head";
    if (snake.some((s, i) => i > 0 && pointsEqual(s, pt))) return "body";
    if (pointsEqual(pt, food)) return "food";
    return "empty";
  };

  return (
    <div
      className="relative border-2 border-green-500 rounded-lg overflow-hidden shadow-xl shadow-green-900/30"
      style={{ width: boardSize, height: boardSize, backgroundColor: "#0a0a0a" }}
    >
      {/* Grid lines */}
      <svg
        className="absolute inset-0 opacity-10"
        width={boardSize}
        height={boardSize}
      >
        {Array.from({ length: GRID_SIZE + 1 }, (_, i) => (
          <g key={i}>
            <line
              x1={i * cellSize}
              y1={0}
              x2={i * cellSize}
              y2={boardSize}
              stroke="#22c55e"
              strokeWidth="0.5"
            />
            <line
              x1={0}
              y1={i * cellSize}
              x2={boardSize}
              y2={i * cellSize}
              stroke="#22c55e"
              strokeWidth="0.5"
            />
          </g>
        ))}
      </svg>

      {/* Game elements */}
      {Array.from({ length: GRID_SIZE }, (_, y) =>
        Array.from({ length: GRID_SIZE }, (_, x) => {
          const type = getCellType(x, y);
          if (type === "empty") return null;

          let bg = "";
          let extra = "";

          if (type === "head") {
            bg = "bg-green-400";
            extra = "rounded-sm z-20 shadow-lg shadow-green-400/50";
          } else if (type === "body") {
            const idx = snake.findIndex((s) => pointsEqual(s, { x, y }));
            const ratio = 1 - idx / snake.length;
            const opacity = Math.max(0.4, ratio);
            bg = `bg-green-500`;
            extra = `rounded-sm z-10`;
            return (
              <div
                key={`${x}-${y}`}
                className={`absolute ${bg} ${extra}`}
                style={{
                  left: x * cellSize + 1,
                  top: y * cellSize + 1,
                  width: cellSize - 2,
                  height: cellSize - 2,
                  opacity,
                }}
              />
            );
          } else if (type === "food") {
            return (
              <div
                key={`${x}-${y}`}
                className="absolute z-10 flex items-center justify-center"
                style={{
                  left: x * cellSize,
                  top: y * cellSize,
                  width: cellSize,
                  height: cellSize,
                }}
              >
                <div
                  className="rounded-full bg-red-500 shadow-lg shadow-red-500/60 animate-pulse"
                  style={{
                    width: cellSize * 0.75,
                    height: cellSize * 0.75,
                  }}
                />
              </div>
            );
          }

          return (
            <div
              key={`${x}-${y}`}
              className={`absolute ${bg} ${extra}`}
              style={{
                left: x * cellSize + 1,
                top: y * cellSize + 1,
                width: cellSize - 2,
                height: cellSize - 2,
              }}
            />
          );
        })
      )}

      {/* Eyes on head */}
      {head && (() => {
        const eyeSize = Math.max(2, cellSize * 0.18);
        const pupilSize = Math.max(1, cellSize * 0.1);
        const offset = cellSize * 0.25;
        const centerX = head.x * cellSize + cellSize / 2;
        const centerY = head.y * cellSize + cellSize / 2;
        return (
          <svg
            className="absolute z-30 pointer-events-none"
            width={boardSize}
            height={boardSize}
            style={{ left: 0, top: 0 }}
          >
            <circle cx={centerX - offset} cy={centerY - offset} r={eyeSize} fill="white" />
            <circle cx={centerX + offset} cy={centerY - offset} r={eyeSize} fill="white" />
            <circle cx={centerX - offset} cy={centerY - offset} r={pupilSize} fill="black" />
            <circle cx={centerX + offset} cy={centerY - offset} r={pupilSize} fill="black" />
          </svg>
        );
      })()}
    </div>
  );
}
