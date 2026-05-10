/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Coins, Settings, Play, ChevronLeft, ChevronRight, Check, Lock } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Car, GameState } from './types.ts';
import { INITIAL_CARS } from './constants.ts';
import GameStage from './components/GameStage.tsx';

export default function App() {
  const [screen, setScreen] = useState<'menu' | 'garage' | 'game' | 'gameover'>('menu');
  const [coins, setCoins] = useState<number>(() => {
    const saved = localStorage.getItem('ali_coins');
    return saved ? parseInt(saved) : 0;
  });
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('ali_highscore');
    return saved ? parseInt(saved) : 0;
  });
  const [unlockedCars, setUnlockedCars] = useState<string[]>(() => {
    const saved = localStorage.getItem('ali_unlocked');
    return saved ? JSON.parse(saved) : ['starter'];
  });
  const [currentCarId, setCurrentCarId] = useState<string>(() => {
    const saved = localStorage.getItem('ali_current_car');
    return saved || 'starter';
  });
  const [lastScore, setLastScore] = useState(0);

  useEffect(() => {
    localStorage.setItem('ali_coins', coins.toString());
  }, [coins]);

  useEffect(() => {
    localStorage.setItem('ali_highscore', highScore.toString());
  }, [highScore]);

  useEffect(() => {
    localStorage.setItem('ali_unlocked', JSON.stringify(unlockedCars));
  }, [unlockedCars]);

  useEffect(() => {
    localStorage.setItem('ali_current_car', currentCarId);
  }, [currentCarId]);

  const handleGameOver = (score: number, collectedCoins: number) => {
    setLastScore(score);
    setCoins(prev => prev + collectedCoins);
    if (score > highScore) {
      setHighScore(score);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
    setScreen('gameover');
  };

  const handleUnlockCar = (car: Car) => {
    if (coins >= car.unlockCost) {
      setCoins(prev => prev - car.unlockCost);
      setUnlockedCars(prev => [...prev, car.id]);
      confetti({
        particleCount: 100,
        spread: 50,
        origin: { y: 0.8 }
      });
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans overflow-hidden flex items-center justify-center p-4">
      <AnimatePresence mode="wait">
        {screen === 'menu' && (
          <motion.div
            key="menu"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-md space-y-8 text-center"
          >
            <div className="space-y-2">
              <motion.h1 
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="text-7xl font-black tracking-tighter italic text-transparent bg-clip-text bg-gradient-to-b from-white to-neutral-500"
              >
                ALIDRIVE
              </motion.h1>
              <p className="text-neutral-500 font-mono text-sm tracking-widest uppercase">High Performance Racing</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-neutral-900/50 border border-neutral-800 p-4 rounded-2xl flex flex-col items-center justify-center">
                <Trophy size={20} className="text-amber-400 mb-1" />
                <span className="text-xs text-neutral-500 uppercase font-bold tracking-tighter">Record</span>
                <span className="text-2xl font-black leading-none">{highScore}</span>
              </div>
              <div className="bg-neutral-900/50 border border-neutral-800 p-4 rounded-2xl flex flex-col items-center justify-center">
                <Coins size={20} className="text-yellow-400 mb-1" />
                <span className="text-xs text-neutral-500 uppercase font-bold tracking-tighter">Tangalar</span>
                <span className="text-2xl font-black leading-none">{coins}</span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => setScreen('game')}
                className="w-full py-6 bg-white text-black font-black text-xl rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform"
              >
                <Play fill="black" size={24} /> POYGA BOSHLASH
              </button>
              <button
                onClick={() => setScreen('garage')}
                className="w-full py-4 bg-neutral-800/50 border border-neutral-700 font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-neutral-700/50 transition-colors"
              >
                GARAGE
              </button>
            </div>
          </motion.div>
        )}

        {screen === 'garage' && (
          <Garage
            key="garage"
            coins={coins}
            unlockedCars={unlockedCars}
            currentCarId={currentCarId}
            onSelect={setCurrentCarId}
            onUnlock={handleUnlockCar}
            onBack={() => setScreen('menu')}
          />
        )}

        {screen === 'game' && (
          <GameStage
            key="game"
            car={INITIAL_CARS.find(c => c.id === currentCarId)!}
            onGameOver={handleGameOver}
            onQuit={() => setScreen('menu')}
          />
        )}

        {screen === 'gameover' && (
          <motion.div
            key="gameover"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-neutral-900 border border-neutral-800 p-8 rounded-3xl text-center space-y-6"
          >
            <h2 className="text-5xl font-black italic">OYIN TUGADI</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-neutral-800 pb-2">
                <span className="text-neutral-500 uppercase font-bold">Masofa</span>
                <span className="text-3xl font-black">{lastScore}m</span>
              </div>
              {lastScore >= highScore && lastScore > 0 && (
                <div className="text-amber-400 font-bold text-sm uppercase flex items-center justify-center gap-2">
                  <Trophy size={16} /> YANGI REKORD!
                </div>
              )}
            </div>
            <button
              onClick={() => setScreen('game')}
              className="w-full py-4 bg-white text-black font-black rounded-2xl flex items-center justify-center gap-2"
            >
              YANA BIR BOR
            </button>
            <button
              onClick={() => setScreen('menu')}
              className="w-full py-4 bg-neutral-800 font-bold rounded-2xl flex items-center justify-center gap-2"
            >
              MENYOGA QAYTISH
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Garage({ 
  key,
  coins, 
  unlockedCars, 
  currentCarId, 
  onSelect, 
  onUnlock, 
  onBack 
}: { 
  key?: string,
  coins: number, 
  unlockedCars: string[], 
  currentCarId: string, 
  onSelect: (id: string) => void,
  onUnlock: (car: Car) => void,
  onBack: () => void
}) {
  const [index, setIndex] = useState(INITIAL_CARS.findIndex(c => c.id === currentCarId));
  const car = INITIAL_CARS[index];
  const isUnlocked = unlockedCars.includes(car.id);
  const isSelected = currentCarId === car.id;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full max-w-md space-y-8"
    >
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="p-2 bg-neutral-800 rounded-full">
          <ChevronLeft />
        </button>
        <span className="font-black text-xl italic uppercase tracking-tighter">Garage</span>
        <div className="flex items-center gap-1 bg-yellow-400/20 text-yellow-400 px-3 py-1 rounded-full border border-yellow-400/30">
          <Coins size={14} />
          <span className="font-bold text-sm">{coins}</span>
        </div>
      </div>

      <div className="relative h-48 flex items-center justify-center">
        <motion.div
          key={car.id}
          initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          className="w-48 h-24 rounded-2xl shadow-2xl relative group"
          style={{ backgroundColor: car.color }}
        >
          {/* Car Window */}
          <div className="absolute top-2 right-4 w-12 h-8 bg-black/30 rounded-lg" />
          {/* Car Spoiler */}
          <div className="absolute top-[-8px] left-2 w-8 h-4 bg-black/20 rounded" />
          {/* Shadows/Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent rounded-2xl" />
        </motion.div>
        
        <div className="absolute bottom-0 left-0 right-0 flex justify-between">
          <button 
            disabled={index === 0}
            onClick={() => setIndex(i => i - 1)}
            className="p-3 bg-neutral-800 rounded-xl disabled:opacity-30"
          >
            <ChevronLeft />
          </button>
          <button 
            disabled={index === INITIAL_CARS.length - 1}
            onClick={() => setIndex(i => i + 1)}
            className="p-3 bg-neutral-800 rounded-xl disabled:opacity-30"
          >
            <ChevronRight />
          </button>
        </div>
      </div>

      <div className="space-y-4 bg-neutral-900 border border-neutral-800 p-6 rounded-3xl">
        <div className="flex justify-between items-end">
          <div>
            <h3 className="text-3xl font-black italic uppercase leading-none">{car.name}</h3>
            <p className="text-neutral-500 text-xs font-mono tracking-widest mt-1">CLASS ACCESSORY</p>
          </div>
          {!isUnlocked && (
            <div className="flex items-center gap-1 text-yellow-400 font-black">
              <Coins size={16} />
              <span>{car.unlockCost}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <CarStat label="Speed" value={car.speed} max={12} />
          <CarStat label="Accel" value={car.acceleration * 10} max={3} />
        </div>

        {isUnlocked ? (
          <button
            onClick={() => {
              onSelect(car.id);
              onBack();
            }}
            className={`w-full py-4 rounded-2xl font-black transition-all ${
              isSelected ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed' : 'bg-white text-black hover:scale-[1.02]'
            }`}
          >
            {isSelected ? 'TANLANGAN' : 'TANLASH'}
          </button>
        ) : (
          <button
            disabled={coins < car.unlockCost}
            onClick={() => onUnlock(car)}
            className={`w-full py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all ${
              coins >= car.unlockCost ? 'bg-yellow-400 text-black hover:scale-[1.02]' : 'bg-neutral-800 text-neutral-500 opacity-50 cursor-not-allowed'
            }`}
          >
            {coins >= car.unlockCost ? <Check size={20} /> : <Lock size={20} />}
            OCHISH
          </button>
        )}
      </div>
    </motion.div>
  );
}

function CarStat({ label, value, max }: { label: string, value: number, max: number }) {
  const percentage = Math.min(100, (value / max) * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px] uppercase font-bold tracking-tighter text-neutral-500">
        <span>{label}</span>
        <span>{Math.round(percentage)}%</span>
      </div>
      <div className="h-1 bg-neutral-800 rounded-full overflow-hidden text-black">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          className="h-full bg-white"
        />
      </div>
    </div>
  );
}
