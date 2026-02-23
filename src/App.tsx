/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Target, Trophy, RotateCcw, Home, Languages } from 'lucide-react';
import GameCanvas from './components/GameCanvas';
import { GameState, Language, Tower } from './types';
import { SCORES } from './constants';

const TRANSLATIONS = {
  EN: {
    title: "Bean Nova Defense",
    start: "Start Game",
    win: "Congratulations!",
    gameOver: "Game Over",
    score: "Score",
    target: "Target",
    playAgain: "Play Again",
    backHome: "Back to Home",
    instructions: "Click anywhere to intercept rockets. Protect your cities and towers!",
    missiles: "Missiles",
    winMsg: "You successfully defended the cities!",
    loseMsg: "All towers have been destroyed."
  },
  CN: {
    title: "豆豆新星防御",
    start: "开始游戏",
    win: "恭喜通关！",
    gameOver: "游戏结束",
    score: "得分",
    target: "目标",
    playAgain: "再玩一次",
    backHome: "返回主页",
    instructions: "点击屏幕发射拦截导弹。保护你的城市和炮台！",
    missiles: "导弹储备",
    winMsg: "你成功保卫了城市！",
    loseMsg: "所有炮台已被摧毁。"
  }
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [language, setLanguage] = useState<Language>('CN');
  const [score, setScore] = useState(0);
  const [towers, setTowers] = useState<Tower[]>([]);

  const t = TRANSLATIONS[language];

  const startGame = () => {
    setScore(0);
    setGameState('PLAYING');
  };

  const handleScoreUpdate = useCallback((points: number) => {
    setScore(prev => prev + points);
  }, []);

  const handleMissileUpdate = useCallback((updatedTowers: Tower[]) => {
    setTowers(updatedTowers);
  }, []);

  const handleGameOver = useCallback(() => {
    setGameState('GAMEOVER');
  }, []);

  const handleWin = useCallback(() => {
    setGameState('WIN');
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 font-sans">
      {/* Header / HUD */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-4 px-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-zinc-100 tracking-tight flex items-center gap-2">
            <Shield className="w-6 h-6 text-emerald-500" />
            {t.title}
          </h1>
          <button 
            onClick={() => setLanguage(l => l === 'EN' ? 'CN' : 'EN')}
            className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-zinc-100"
          >
            <Languages className="w-5 h-5" />
          </button>
        </div>
        
        {gameState === 'PLAYING' && (
          <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-4 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl">
              {towers.map((tower, idx) => (
                <div key={tower.id} className="flex flex-col items-center">
                  <span className="text-[8px] uppercase text-zinc-500 font-bold">{tower.id}</span>
                  <span className={`text-sm font-mono font-bold ${tower.isDestroyed ? 'text-zinc-700' : 'text-zinc-100'}`}>
                    {tower.isDestroyed ? '-' : tower.missiles}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.score}</span>
              <span className="text-2xl font-mono font-bold text-emerald-400">{score.toString().padStart(5, '0')}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{t.target}</span>
              <span className="text-2xl font-mono font-bold text-zinc-400">{SCORES.WIN_THRESHOLD}</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Game Area */}
      <div className="relative w-full max-w-4xl aspect-[4/3] bg-zinc-900 rounded-2xl overflow-hidden shadow-2xl border border-zinc-800">
        <GameCanvas 
          gameState={gameState}
          onScoreUpdate={handleScoreUpdate}
          onMissileUpdate={handleMissileUpdate}
          onGameOver={handleGameOver}
          onWin={handleWin}
          score={score}
        />

        <AnimatePresence>
          {gameState === 'START' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 bg-zinc-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="max-w-md"
              >
                <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-10 h-10 text-emerald-500" />
                </div>
                <h2 className="text-4xl font-bold mb-4 tracking-tighter">{t.title}</h2>
                <p className="text-zinc-400 mb-8 leading-relaxed">
                  {t.instructions}
                </p>
                <button 
                  onClick={startGame}
                  className="group relative px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-900/20"
                >
                  <span className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    {t.start}
                  </span>
                </button>
              </motion.div>
            </motion.div>
          )}

          {(gameState === 'WIN' || gameState === 'GAMEOVER') && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 bg-zinc-950/90 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="max-w-md"
              >
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${gameState === 'WIN' ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>
                  {gameState === 'WIN' ? (
                    <Trophy className="w-12 h-12 text-emerald-500" />
                  ) : (
                    <RotateCcw className="w-12 h-12 text-rose-500" />
                  )}
                </div>
                
                <h2 className={`text-5xl font-bold mb-2 tracking-tighter ${gameState === 'WIN' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {gameState === 'WIN' ? t.win : t.gameOver}
                </h2>
                
                <p className="text-zinc-400 mb-8">
                  {gameState === 'WIN' ? t.winMsg : t.loseMsg}
                </p>

                <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 mb-8 flex justify-around">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">{t.score}</span>
                    <span className="text-3xl font-mono font-bold text-zinc-100">{score}</span>
                  </div>
                  <div className="w-px h-12 bg-zinc-800" />
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">{t.target}</span>
                    <span className="text-3xl font-mono font-bold text-zinc-500">{SCORES.WIN_THRESHOLD}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button 
                    onClick={startGame}
                    className="px-8 py-4 bg-zinc-100 text-zinc-950 font-bold rounded-xl transition-all hover:bg-white hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-5 h-5" />
                    {t.playAgain}
                  </button>
                  <button 
                    onClick={() => setGameState('START')}
                    className="px-8 py-4 bg-zinc-800 text-zinc-100 font-bold rounded-xl transition-all hover:bg-zinc-700 hover:scale-105 active:scale-95 flex items-center justify-center gap-2 border border-zinc-700"
                  >
                    <Home className="w-5 h-5" />
                    {t.backHome}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Instructions */}
      <div className="mt-8 text-zinc-500 text-sm font-medium flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        {t.instructions}
      </div>
    </div>
  );
}
