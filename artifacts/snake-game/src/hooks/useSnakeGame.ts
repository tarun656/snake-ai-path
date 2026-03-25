import { useState, useEffect, useCallback, useRef } from "react";
import { Point, GRID_SIZE, getNextDirection, pointsEqual } from "@/lib/algorithms";

export type GameMode = "bfs" | "dfs" | "manual";
export type GameStatus = "idle" | "playing" | "paused" | "gameover";

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

function randomFood(snake: Point[]): Point {
  let pos: Point;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some((s) => pointsEqual(s, pos)));
  return pos;
}

export function useSnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 15, y: 10 });
  const [direction, setDirection] = useState<Point>({ x: 1, y: 0 });
  const [mode, setMode] = useState<GameMode>("bfs");
  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(150);
  const [pathHighlight, setPathHighlight] = useState<Point[]>([]);
  const [visitedHighlight, setVisitedHighlight] = useState<Point[]>([]);

  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const directionRef = useRef(direction);
  const modeRef = useRef(mode);
  const statusRef = useRef(status);

  snakeRef.current = snake;
  foodRef.current = food;
  directionRef.current = direction;
  modeRef.current = mode;
  statusRef.current = status;

  const reset = useCallback(() => {
    const newSnake = [...INITIAL_SNAKE];
    const newFood = randomFood(newSnake);
    setSnake(newSnake);
    setFood(newFood);
    setDirection({ x: 1, y: 0 });
    setScore(0);
    setPathHighlight([]);
    setVisitedHighlight([]);
    setStatus("idle");
  }, []);

  const startGame = useCallback(() => {
    reset();
    setStatus("playing");
  }, [reset]);

  const pauseGame = useCallback(() => {
    setStatus((s) => (s === "playing" ? "paused" : "playing"));
  }, []);

  const changeMode = useCallback((newMode: GameMode) => {
    setMode(newMode);
  }, []);

  const changeSpeed = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (modeRef.current !== "manual") return;
    const dir = directionRef.current;
    switch (e.key) {
      case "ArrowUp":
        if (dir.y !== 1) setDirection({ x: 0, y: -1 });
        break;
      case "ArrowDown":
        if (dir.y !== -1) setDirection({ x: 0, y: 1 });
        break;
      case "ArrowLeft":
        if (dir.x !== 1) setDirection({ x: -1, y: 0 });
        break;
      case "ArrowRight":
        if (dir.x !== -1) setDirection({ x: 1, y: 0 });
        break;
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (status !== "playing") return;

    const interval = setInterval(() => {
      const currentSnake = snakeRef.current;
      const currentFood = foodRef.current;
      const currentMode = modeRef.current;

      let currentDir = directionRef.current;

      if (currentMode !== "manual") {
        const aiDir = getNextDirection(currentSnake, currentFood, currentMode);
        if (aiDir) {
          currentDir = aiDir;
          setDirection(aiDir);
        }
      }

      const head = currentSnake[0];
      const newHead = {
        x: head.x + currentDir.x,
        y: head.y + currentDir.y,
      };

      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE ||
        currentSnake.some((s) => pointsEqual(s, newHead))
      ) {
        setStatus("gameover");
        setHighScore((h) => Math.max(h, score));
        return;
      }

      const ateFood = pointsEqual(newHead, currentFood);
      const newSnake = ateFood
        ? [newHead, ...currentSnake]
        : [newHead, ...currentSnake.slice(0, -1)];

      setSnake(newSnake);

      if (ateFood) {
        const newFood = randomFood(newSnake);
        setFood(newFood);
        setScore((s) => {
          const ns = s + 10;
          setHighScore((h) => Math.max(h, ns));
          return ns;
        });
      }
    }, speed);

    return () => clearInterval(interval);
  }, [status, speed, score]);

  return {
    snake,
    food,
    direction,
    mode,
    status,
    score,
    highScore,
    speed,
    pathHighlight,
    visitedHighlight,
    startGame,
    pauseGame,
    reset,
    changeMode,
    changeSpeed,
    setDirection,
  };
}
