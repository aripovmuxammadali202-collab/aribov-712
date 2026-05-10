import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Coins, Heart, Zap, Trophy } from 'lucide-react';
import { Car, Obstacle } from '../types';
import { LANE_WIDTH, ROAD_WIDTH, CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';

interface GameStageProps {
  key?: string;
  car: Car;
  onGameOver: (score: number, coins: number) => void;
  onQuit: () => void;
}

export default function GameStage({ car, onGameOver, onQuit }: GameStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [collectedCoins, setCollectedCoins] = useState(0);
  const [health, setHealth] = useState(100);
  const [isPaused, setIsPaused] = useState(false);

  // Game state refs (for the loop)
  const gameState = useRef({
    playerX: CANVAS_WIDTH / 2 - 20,
    targetX: CANVAS_WIDTH / 2 - 20,
    obstacles: [] as Obstacle[],
    gameSpeed: car.speed,
    distance: 0,
    lastObstacleTime: 0,
    coinsCollectedInTurn: 0,
    gameOverTriggered: false,
    keys: {} as Record<string, boolean>,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const handleKeyDown = (e: KeyboardEvent) => { gameState.current.keys[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { gameState.current.keys[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const spawnObstacle = (time: number) => {
      const { lastObstacleTime, gameSpeed } = gameState.current;
      const spawnInterval = Math.max(800, 2000 - (gameSpeed * 100));
      
      if (time - lastObstacleTime > spawnInterval) {
        const typeRoll = Math.random();
        let type: Obstacle['type'] = 'car';
        if (typeRoll > 0.8) type = 'coin';
        else if (typeRoll > 0.7) type = 'pothole';

        const lane = Math.floor(Math.random() * 3);
        const x = (CANVAS_WIDTH - ROAD_WIDTH) / 2 + lane * LANE_WIDTH + (LANE_WIDTH - 40) / 2;
        
        gameState.current.obstacles.push({
          x,
          y: -100,
          width: 40,
          height: type === 'car' ? 80 : 40,
          speed: type === 'coin' ? gameSpeed : gameSpeed * (0.5 + Math.random() * 0.5),
          type,
        });
        gameState.current.lastObstacleTime = time;
      }
    };

    const update = (time: number) => {
      if (isPaused || gameState.current.gameOverTriggered) return;

      const state = gameState.current;
      
      // Player movement
      const moveSpeed = 5;
      if (state.keys['ArrowLeft'] || state.keys['a']) state.playerX = Math.max((CANVAS_WIDTH - ROAD_WIDTH)/2, state.playerX - moveSpeed);
      if (state.keys['ArrowRight'] || state.keys['d']) state.playerX = Math.min((CANVAS_WIDTH + ROAD_WIDTH)/2 - 40, state.playerX + moveSpeed);

      // Speed progression
      state.gameSpeed += 0.001;
      state.distance += state.gameSpeed / 10;
      setScore(Math.floor(state.distance));

      // Obstacles
      spawnObstacle(time);
      state.obstacles = state.obstacles.filter(obs => {
        obs.y += obs.speed;

        // Collision detection
        const playerRect = { x: state.playerX, y: CANVAS_HEIGHT - 120, w: 40, h: 80 };
        const obsRect = { x: obs.x, y: obs.y, w: obs.width, h: obs.height };

        if (
          playerRect.x < obsRect.x + obsRect.w &&
          playerRect.x + playerRect.w > obsRect.x &&
          playerRect.y < obsRect.y + obsRect.h &&
          playerRect.y + playerRect.h > obsRect.y
        ) {
          if (obs.type === 'coin') {
            state.coinsCollectedInTurn += 1;
            setCollectedCoins(state.coinsCollectedInTurn);
            return false;
          } else {
            const damage = obs.type === 'pothole' ? 10 : 30;
            setHealth(h => {
              const newHealth = Math.max(0, h - (damage * (100 / car.durability)));
              if (newHealth <= 0 && !state.gameOverTriggered) {
                state.gameOverTriggered = true;
                onGameOver(Math.floor(state.distance), state.coinsCollectedInTurn);
              }
              return newHealth;
            });
            return false; // Remove obstacle after collision
          }
        }

        return obs.y < CANVAS_HEIGHT + 100;
      });

      draw();
      animationId = requestAnimationFrame(update);
    };

    const draw = () => {
      const state = gameState.current;
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Background / Grass
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Road
      const roadX = (CANVAS_WIDTH - ROAD_WIDTH) / 2;
      ctx.fillStyle = '#171717';
      ctx.fillRect(roadX, 0, ROAD_WIDTH, CANVAS_HEIGHT);

      // Road lines
      ctx.strokeStyle = '#262626';
      ctx.setLineDash([20, 20]);
      ctx.lineDashOffset = -state.distance * 10 % 40;
      ctx.beginPath();
      ctx.moveTo(roadX + LANE_WIDTH, 0);
      ctx.lineTo(roadX + LANE_WIDTH, CANVAS_HEIGHT);
      ctx.moveTo(roadX + LANE_WIDTH * 2, 0);
      ctx.lineTo(roadX + LANE_WIDTH * 2, CANVAS_HEIGHT);
      ctx.stroke();

      // Road borders
      ctx.setLineDash([]);
      ctx.strokeStyle = '#404040';
      ctx.lineWidth = 4;
      ctx.strokeRect(roadX, -10, ROAD_WIDTH, CANVAS_HEIGHT + 20);

      // Obstacles
      state.obstacles.forEach(obs => {
        if (obs.type === 'car') {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 8);
          ctx.fill();
          // Details
          ctx.fillStyle = '#00000055';
          ctx.fillRect(obs.x + 5, obs.y + 10, obs.width - 10, 15);
        } else if (obs.type === 'coin') {
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(obs.x + obs.width/2, obs.y + obs.height/2, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (obs.type === 'pothole') {
          ctx.fillStyle = '#000';
          ctx.beginPath();
          ctx.ellipse(obs.x + obs.width/2, obs.y + obs.height/2, obs.width/2, obs.height/3, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Player Car
      ctx.fillStyle = car.color;
      ctx.beginPath();
      ctx.roundRect(state.playerX, CANVAS_HEIGHT - 120, 40, 80, 10);
      ctx.fill();
      
      // Windshield
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(state.playerX + 5, CANVAS_HEIGHT - 110, 30, 20);
      
      // Lights
      ctx.fillStyle = '#fff';
      ctx.fillRect(state.playerX + 5, CANVAS_HEIGHT - 118, 8, 4);
      ctx.fillRect(state.playerX + 27, CANVAS_HEIGHT - 118, 8, 4);
    };

    animationId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isPaused, car, onGameOver]);

  return (
    <div className="relative flex flex-col items-center">
      {/* HUD */}
      <div className="absolute top-4 left-4 right-4 flex justify-between z-10 pointer-events-none">
        <div className="space-y-1">
          <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md border border-white/10 px-4 py-2 rounded-2xl">
            <Trophy size={16} className="text-amber-400" />
            <span className="font-black text-xl italic">{score}m</span>
          </div>
          <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md border border-white/10 px-4 py-2 rounded-2xl">
            <Coins size={16} className="text-yellow-400" />
            <span className="font-black text-xl italic">{collectedCoins}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
           <div className="bg-black/50 backdrop-blur-md border border-white/10 p-2 rounded-2xl flex items-center gap-3">
              <Heart size={16} className="text-red-500 fill-red-500" />
              <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-red-500"
                  animate={{ width: `${health}%` }}
                />
              </div>
           </div>
           <div className="bg-black/50 backdrop-blur-md border border-white/10 p-2 rounded-2xl flex items-center gap-3">
              <Zap size={16} className="text-blue-400 fill-blue-400" />
              <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-blue-400"
                  animate={{ width: `${Math.min(100, gameState.current.gameSpeed * 10)}%` }}
                />
              </div>
           </div>
        </div>
      </div>

      <canvas 
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="rounded-3xl shadow-2xl border border-white/5"
      />

      <div className="mt-6 flex gap-4 w-full px-4">
        <button 
          onClick={onQuit}
          className="flex-1 py-4 bg-neutral-900 border border-neutral-800 rounded-2xl font-bold uppercase tracking-widest text-xs"
        >
          To'xtatish
        </button>
        <button 
          onClick={() => setIsPaused(!isPaused)}
          className="flex-1 py-4 bg-white text-black rounded-2xl font-black uppercase tracking-widest text-xs"
        >
          {isPaused ? 'DAVOM ETTIRISH' : 'PAUZA'}
        </button>
      </div>

      {/* Control overlay for mobile/visual hint */}
      <div className="absolute inset-0 flex pointer-events-none opacity-0 hover:opacity-10 transition-opacity">
        <div className="flex-1 bg-gradient-to-r from-white/20 to-transparent" />
        <div className="flex-1 bg-gradient-to-l from-white/20 to-transparent" />
      </div>
    </div>
  );
}
