import React, { useState, useEffect, useRef } from 'react';
import { Trophy, RotateCcw, Play } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const BASE_SPEED = 150;

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // Ensure food doesn't spawn on the snake
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
}

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true); // Start paused
  const [hasStarted, setHasStarted] = useState(false);

  const directionRef = useRef(direction);
  const lastProcessedDirectionRef = useRef(direction);

  // Keep ref in sync with state for the game loop
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    lastProcessedDirectionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setIsPaused(false);
    setHasStarted(true);
  };

  const startGame = () => {
    setIsPaused(false);
    setHasStarted(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === " " && hasStarted) {
        if (gameOver) resetGame();
        else setIsPaused(p => !p);
        return;
      }

      if (isPaused || gameOver) return;

      const lastDir = lastProcessedDirectionRef.current;

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          if (lastDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case "ArrowDown":
        case "s":
        case "S":
          if (lastDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          if (lastDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case "ArrowRight":
        case "d":
        case "D":
          if (lastDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPaused, gameOver, hasStarted]);

  useEffect(() => {
    if (isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(prev => {
        const head = prev[0];
        const currentDir = directionRef.current;
        lastProcessedDirectionRef.current = currentDir;

        const newHead = {
          x: head.x + currentDir.x,
          y: head.y + currentDir.y
        };

        // Wall collision
        if (
          newHead.x < 0 || newHead.x >= GRID_SIZE ||
          newHead.y < 0 || newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          if (score > highScore) setHighScore(score);
          return prev;
        }

        // Self collision
        if (prev.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          if (score > highScore) setHighScore(score);
          return prev;
        }

        const newSnake = [newHead, ...prev];

        // Food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    // Speed increases slightly as score goes up
    const currentSpeed = Math.max(50, BASE_SPEED - Math.floor(score / 50) * 10);
    const intervalId = setInterval(moveSnake, currentSpeed);

    return () => clearInterval(intervalId);
  }, [isPaused, gameOver, food, score, highScore]);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Scoreboard */}
      <div className="flex items-center justify-between w-full max-w-md px-6 py-4 bg-black border-2 border-cyan-500 shadow-[4px_4px_0px_#d946ef,-4px_-4px_0px_#06b6d4] relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjMDAwIiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMzMzIiAvPgo8L3N2Zz4=')] opacity-50 pointer-events-none"></div>
        <div className="flex flex-col relative z-10">
          <span className="text-cyan-400 text-sm uppercase tracking-widest font-bold font-digital mb-1">SCORE_</span>
          <span 
            className="text-6xl font-black text-cyan-400 font-digital glitch-text drop-shadow-[3px_3px_0px_#d946ef]" 
            data-text={score.toString().padStart(4, '0')}
          >
            {score.toString().padStart(4, '0')}
          </span>
        </div>
        <div className="flex flex-col items-end relative z-10">
          <span className="text-fuchsia-400 text-sm uppercase tracking-widest font-bold flex items-center gap-2 font-digital mb-1">
            <Trophy size={14} className="text-fuchsia-400" /> HIGH_SCORE
          </span>
          <span 
            className="text-5xl font-bold text-fuchsia-400 font-digital glitch-text drop-shadow-[3px_3px_0px_#06b6d4]" 
            data-text={highScore.toString().padStart(4, '0')}
          >
            {highScore.toString().padStart(4, '0')}
          </span>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative">
        <div
          className="bg-gray-950 border-2 border-cyan-500/50 rounded-lg shadow-[0_0_30px_rgba(34,211,238,0.2)] overflow-hidden"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            width: 'min(80vw, 500px)',
            height: 'min(80vw, 500px)',
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnakeHead = snake[0].x === x && snake[0].y === y;
            const isSnakeBody = snake.some((s, idx) => idx !== 0 && s.x === x && s.y === y);
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={i}
                className={`
                  ${isSnakeHead ? 'bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,1)] rounded-sm z-10' : ''}
                  ${isSnakeBody ? 'bg-cyan-500/80 shadow-[0_0_5px_rgba(6,182,212,0.8)] rounded-sm' : ''}
                  ${isFood ? 'bg-lime-400 shadow-[0_0_12px_rgba(163,230,53,1)] rounded-full animate-pulse scale-75' : ''}
                  ${!isSnakeHead && !isSnakeBody && !isFood ? 'bg-gray-900/20 border-[0.5px] border-gray-800/30' : ''}
                `}
              />
            );
          })}
        </div>

        {/* Overlays */}
        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-gray-950/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-20">
            {!hasStarted ? (
              <div className="text-center">
                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 drop-shadow-[0_0_10px_rgba(217,70,239,0.5)] mb-6">NEON SNAKE</h2>
                <button
                  onClick={startGame}
                  className="flex items-center gap-2 px-6 py-3 bg-cyan-500/20 border border-cyan-400 text-cyan-400 rounded-full font-bold hover:bg-cyan-400 hover:text-gray-950 transition-all shadow-[0_0_15px_rgba(34,211,238,0.4)] hover:shadow-[0_0_25px_rgba(34,211,238,0.8)] mx-auto"
                >
                  <Play size={20} /> START GAME
                </button>
                <p className="text-gray-400 mt-4 text-sm">Use Arrow Keys or WASD to move</p>
              </div>
            ) : gameOver ? (
              <div className="text-center">
                <h2 className="text-4xl font-black text-fuchsia-500 drop-shadow-[0_0_15px_rgba(217,70,239,0.8)] mb-2">GAME OVER</h2>
                <p className="text-cyan-400 text-xl font-mono mb-6">Final Score: {score}</p>
                <button
                  onClick={resetGame}
                  className="flex items-center gap-2 px-6 py-3 bg-fuchsia-500/20 border border-fuchsia-400 text-fuchsia-400 rounded-full font-bold hover:bg-fuchsia-400 hover:text-gray-950 transition-all shadow-[0_0_15px_rgba(217,70,239,0.4)] hover:shadow-[0_0_25px_rgba(217,70,239,0.8)] mx-auto"
                >
                  <RotateCcw size={20} /> PLAY AGAIN
                </button>
              </div>
            ) : isPaused ? (
              <div className="text-center">
                <h2 className="text-3xl font-black text-cyan-400 tracking-widest drop-shadow-[0_0_10px_rgba(34,211,238,0.8)] mb-6">PAUSED</h2>
                <button
                  onClick={() => setIsPaused(false)}
                  className="flex items-center gap-2 px-6 py-3 bg-cyan-500/20 border border-cyan-400 text-cyan-400 rounded-full font-bold hover:bg-cyan-400 hover:text-gray-950 transition-all shadow-[0_0_15px_rgba(34,211,238,0.4)] hover:shadow-[0_0_25px_rgba(34,211,238,0.8)] mx-auto"
                >
                  <Play size={20} /> RESUME
                </button>
                <p className="text-gray-400 mt-4 text-sm">Press Space to resume</p>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
