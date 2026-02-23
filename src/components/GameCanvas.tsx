import React, { useEffect, useRef, useState } from 'react';
import { 
  GAME_WIDTH, 
  GAME_HEIGHT, 
  COLORS, 
  INITIAL_MISSILES, 
  SPEEDS, 
  EXPLOSION_RADIUS, 
  EXPLOSION_DURATION,
  SCORES
} from '../constants';
import { Rocket, Missile, Explosion, Tower, City, Point, GameState } from '../types';

interface GameCanvasProps {
  gameState: GameState;
  onScoreUpdate: (score: number) => void;
  onMissileUpdate: (towers: Tower[]) => void;
  onGameOver: () => void;
  onWin: () => void;
  score: number;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  gameState, 
  onScoreUpdate, 
  onMissileUpdate, 
  onGameOver, 
  onWin,
  score
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  
  // Game Entities
  const rocketsRef = useRef<Rocket[]>([]);
  const missilesRef = useRef<Missile[]>([]);
  const explosionsRef = useRef<Explosion[]>([]);
  const towersRef = useRef<Tower[]>([
    { id: 'LEFT', pos: { x: 50, y: GAME_HEIGHT - 40 }, missiles: 30, isDestroyed: false },
    { id: 'MIDDLE', pos: { x: GAME_WIDTH / 2, y: GAME_HEIGHT - 40 }, missiles: 50, isDestroyed: false },
    { id: 'RIGHT', pos: { x: GAME_WIDTH - 50, y: GAME_HEIGHT - 40 }, missiles: 30, isDestroyed: false },
  ]);
  const citiesRef = useRef<City[]>([
    { id: 'c1', pos: { x: 150, y: GAME_HEIGHT - 20 }, isDestroyed: false },
    { id: 'c2', pos: { x: 250, y: GAME_HEIGHT - 20 }, isDestroyed: false },
    { id: 'c3', pos: { x: 350, y: GAME_HEIGHT - 20 }, isDestroyed: false },
    { id: 'c4', pos: { x: 450, y: GAME_HEIGHT - 20 }, isDestroyed: false },
    { id: 'c5', pos: { x: 550, y: GAME_HEIGHT - 20 }, isDestroyed: false },
    { id: 'c6', pos: { x: 650, y: GAME_HEIGHT - 20 }, isDestroyed: false },
  ]);

  const spawnTimerRef = useRef<number>(0);

  // Reset game state when starting a new game
  useEffect(() => {
    if (gameState === 'PLAYING' && score === 0) {
      rocketsRef.current = [];
      missilesRef.current = [];
      explosionsRef.current = [];
      towersRef.current = [
        { id: 'LEFT', pos: { x: 50, y: GAME_HEIGHT - 40 }, missiles: 30, isDestroyed: false },
        { id: 'MIDDLE', pos: { x: GAME_WIDTH / 2, y: GAME_HEIGHT - 40 }, missiles: 50, isDestroyed: false },
        { id: 'RIGHT', pos: { x: GAME_WIDTH - 50, y: GAME_HEIGHT - 40 }, missiles: 30, isDestroyed: false },
      ];
      citiesRef.current = citiesRef.current.map(c => ({ ...c, isDestroyed: false }));
      onMissileUpdate([...towersRef.current]);
    }
  }, [gameState]);

  const spawnRocket = () => {
    const startX = Math.random() * GAME_WIDTH;
    const targets = [
      ...citiesRef.current.filter(c => !c.isDestroyed),
      ...towersRef.current.filter(t => !t.isDestroyed)
    ];
    
    if (targets.length === 0) return;
    
    const target = targets[Math.floor(Math.random() * targets.length)];
    const speed = SPEEDS.ROCKET_MIN + Math.random() * (SPEEDS.ROCKET_MAX - SPEEDS.ROCKET_MIN);
    
    rocketsRef.current.push({
      id: Math.random().toString(36).substr(2, 9),
      start: { x: startX, y: 0 },
      pos: { x: startX, y: 0 },
      target: target.pos,
      speed,
      progress: 0
    });
  };

  const fireMissile = (targetX: number, targetY: number) => {
    if (gameState !== 'PLAYING') return;

    // Find closest tower with missiles
    const availableTowers = towersRef.current
      .filter(t => !t.isDestroyed && t.missiles > 0)
      .sort((a, b) => {
        const distA = Math.hypot(a.pos.x - targetX, a.pos.y - targetY);
        const distB = Math.hypot(b.pos.x - targetX, b.pos.y - targetY);
        return distA - distB;
      });

    if (availableTowers.length === 0) return;

    const tower = availableTowers[0];
    tower.missiles -= 1;
    onMissileUpdate([...towersRef.current]);

    missilesRef.current.push({
      id: Math.random().toString(36).substr(2, 9),
      start: { ...tower.pos },
      pos: { ...tower.pos },
      target: { x: targetX, y: targetY },
      speed: SPEEDS.MISSILE,
      progress: 0,
      towerId: tower.id
    });
  };

  const update = () => {
    if (gameState !== 'PLAYING') return;

    // Spawn rockets
    spawnTimerRef.current++;
    if (spawnTimerRef.current > 100) {
      spawnRocket();
      spawnTimerRef.current = 0;
    }

    // Update Rockets
    rocketsRef.current.forEach(rocket => {
      const dx = rocket.target.x - rocket.start.x;
      const dy = rocket.target.y - rocket.start.y;
      const dist = Math.hypot(dx, dy);
      rocket.progress += rocket.speed / dist;
      
      rocket.pos.x = rocket.start.x + dx * rocket.progress;
      rocket.pos.y = rocket.start.y + dy * rocket.progress;

      if (rocket.progress >= 1) {
        // Hit target
        explosionsRef.current.push({
          id: Math.random().toString(36).substr(2, 9),
          pos: { ...rocket.target },
          radius: 0,
          maxRadius: EXPLOSION_RADIUS,
          life: 1,
          isPlayer: false
        });
        
        // Check what was hit
        citiesRef.current.forEach(city => {
          if (city.pos.x === rocket.target.x && city.pos.y === rocket.target.y) {
            city.isDestroyed = true;
          }
        });
        towersRef.current.forEach(tower => {
          if (tower.pos.x === rocket.target.x && tower.pos.y === rocket.target.y) {
            tower.isDestroyed = true;
          }
        });

        rocket.progress = 2; // Mark for removal
      }
    });
    rocketsRef.current = rocketsRef.current.filter(r => r.progress < 1.5);

    // Update Missiles
    missilesRef.current.forEach(missile => {
      const dx = missile.target.x - missile.start.x;
      const dy = missile.target.y - missile.start.y;
      const dist = Math.hypot(dx, dy);
      missile.progress += missile.speed / dist;

      missile.pos.x = missile.start.x + dx * missile.progress;
      missile.pos.y = missile.start.y + dy * missile.progress;

      if (missile.progress >= 1) {
        explosionsRef.current.push({
          id: Math.random().toString(36).substr(2, 9),
          pos: { ...missile.target },
          radius: 0,
          maxRadius: EXPLOSION_RADIUS,
          life: 1,
          isPlayer: true
        });
        missile.progress = 2;
      }
    });
    missilesRef.current = missilesRef.current.filter(m => m.progress < 1.5);

    // Update Explosions
    explosionsRef.current.forEach(exp => {
      exp.life -= 1 / EXPLOSION_DURATION;
      exp.radius = exp.maxRadius * (1 - Math.abs(exp.life - 0.5) * 2);
      
      if (exp.isPlayer) {
        // Check collision with rockets
        rocketsRef.current.forEach(rocket => {
          const dist = Math.hypot(rocket.pos.x - exp.pos.x, rocket.pos.y - exp.pos.y);
          // Add a 10px buffer to make it feel more generous
          if (dist < exp.radius + 10) {
            rocket.progress = 2;
            onScoreUpdate(20);
          }
        });
      }
    });
    explosionsRef.current = explosionsRef.current.filter(e => e.life > 0);

    // Check Win/Loss
    if (score >= SCORES.WIN_THRESHOLD) {
      onWin();
    }
    if (towersRef.current.every(t => t.isDestroyed)) {
      onGameOver();
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = COLORS.BACKGROUND;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw Ground
    ctx.fillStyle = COLORS.GROUND;
    ctx.fillRect(0, GAME_HEIGHT - 10, GAME_WIDTH, 10);

    // Draw Cities
    citiesRef.current.forEach(city => {
      if (!city.isDestroyed) {
        ctx.fillStyle = COLORS.CITY;
        ctx.fillRect(city.pos.x - 15, city.pos.y - 10, 30, 10);
      }
    });

    // Draw Towers
    towersRef.current.forEach(tower => {
      ctx.fillStyle = tower.isDestroyed ? COLORS.TOWER_DESTROYED : COLORS.TOWER;
      // Draw a simple tower shape
      ctx.beginPath();
      ctx.moveTo(tower.pos.x - 35, tower.pos.y + 10);
      ctx.lineTo(tower.pos.x + 35, tower.pos.y + 10);
      ctx.lineTo(tower.pos.x, tower.pos.y - 35);
      ctx.closePath();
      ctx.fill();
      
      // Draw missile count
      if (!tower.isDestroyed) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(tower.missiles.toString(), tower.pos.x, tower.pos.y + 35);
      }
    });

    // Draw Rockets
    ctx.strokeStyle = COLORS.ROCKET;
    ctx.lineWidth = 4;
    rocketsRef.current.forEach(rocket => {
      ctx.beginPath();
      ctx.moveTo(rocket.start.x, rocket.start.y);
      ctx.lineTo(rocket.pos.x, rocket.pos.y);
      ctx.stroke();
      
      // Rocket head
      ctx.fillStyle = COLORS.ROCKET;
      ctx.fillRect(rocket.pos.x - 2, rocket.pos.y - 2, 4, 4);
    });

    // Draw Missiles
    ctx.strokeStyle = COLORS.MISSILE;
    ctx.lineWidth = 12;
    missilesRef.current.forEach(missile => {
      ctx.beginPath();
      ctx.moveTo(missile.start.x, missile.start.y);
      ctx.lineTo(missile.pos.x, missile.pos.y);
      ctx.stroke();
      
      // Target marker X
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1; // Reset for X marker
      ctx.beginPath();
      ctx.moveTo(missile.target.x - 3, missile.target.y - 3);
      ctx.lineTo(missile.target.x + 3, missile.target.y + 3);
      ctx.moveTo(missile.target.x + 3, missile.target.y - 3);
      ctx.lineTo(missile.target.x - 3, missile.target.y + 3);
      ctx.stroke();
      ctx.lineWidth = 12; // Restore for next missile
    });

    // Draw Explosions
    explosionsRef.current.forEach(exp => {
      const gradient = ctx.createRadialGradient(
        exp.pos.x, exp.pos.y, 0,
        exp.pos.x, exp.pos.y, exp.radius
      );
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(0.5, exp.isPlayer ? '#facc15' : '#ef4444');
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(exp.pos.x, exp.pos.y, exp.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Round Info
    // Removed as per user request
  };

  const loop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    update();
    draw(ctx);
    
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, score]);

  const handleCanvasClick = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    fireMissile(x, y);
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-zinc-900 overflow-hidden">
      <canvas
        ref={canvasRef}
        width={GAME_WIDTH}
        height={GAME_HEIGHT}
        onClick={handleCanvasClick}
        onTouchStart={handleCanvasClick}
        className="game-canvas max-w-full max-h-full aspect-[4/3] cursor-crosshair shadow-2xl border-4 border-zinc-800 rounded-lg"
      />
    </div>
  );
};

export default GameCanvas;
