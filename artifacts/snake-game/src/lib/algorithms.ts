export type Point = { x: number; y: number };

export type Grid = boolean[][];

export const GRID_SIZE = 20;

export function pointsEqual(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

export function getNeighbors(point: Point, grid: Grid): Point[] {
  const directions = [
    { x: 0, y: -1 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 1, y: 0 },
  ];
  const neighbors: Point[] = [];
  for (const dir of directions) {
    const nx = point.x + dir.x;
    const ny = point.y + dir.y;
    if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE && !grid[ny][nx]) {
      neighbors.push({ x: nx, y: ny });
    }
  }
  return neighbors;
}

export function buildGrid(snake: Point[]): Grid {
  const grid: Grid = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(false)
  );
  for (const seg of snake) {
    if (seg.x >= 0 && seg.x < GRID_SIZE && seg.y >= 0 && seg.y < GRID_SIZE) {
      grid[seg.y][seg.x] = true;
    }
  }
  return grid;
}

export function bfs(start: Point, goal: Point, grid: Grid): Point[] | null {
  const queue: Point[][] = [[start]];
  const visited = new Set<string>();
  visited.add(`${start.x},${start.y}`);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1];

    if (pointsEqual(current, goal)) {
      return path;
    }

    for (const neighbor of getNeighbors(current, grid)) {
      const key = `${neighbor.x},${neighbor.y}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push([...path, neighbor]);
      }
    }
  }
  return null;
}

export function dfs(start: Point, goal: Point, grid: Grid): Point[] | null {
  const stack: Point[][] = [[start]];
  const visited = new Set<string>();
  visited.add(`${start.x},${start.y}`);

  while (stack.length > 0) {
    const path = stack.pop()!;
    const current = path[path.length - 1];

    if (pointsEqual(current, goal)) {
      return path;
    }

    for (const neighbor of getNeighbors(current, grid)) {
      const key = `${neighbor.x},${neighbor.y}`;
      if (!visited.has(key)) {
        visited.add(key);
        stack.push([...path, neighbor]);
      }
    }
  }
  return null;
}

export function getNextDirection(
  snake: Point[],
  food: Point,
  algorithm: "bfs" | "dfs" | "manual"
): Point | null {
  if (algorithm === "manual") return null;

  const head = snake[0];
  const grid = buildGrid(snake.slice(1));

  const path =
    algorithm === "bfs"
      ? bfs(head, food, grid)
      : dfs(head, food, grid);

  if (!path || path.length < 2) return null;

  const next = path[1];
  return { x: next.x - head.x, y: next.y - head.y };
}
