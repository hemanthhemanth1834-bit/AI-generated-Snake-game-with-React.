/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans selection:bg-fuchsia-500/30 pb-24 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-600/20 rounded-full blur-[120px] pointer-events-none"></div>

      <header className="w-full py-6 flex justify-center relative z-10">
        <h1 className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-cyan-400 drop-shadow-[0_0_10px_rgba(217,70,239,0.4)]">
          SYNTH<span className="text-white">SNAKE</span>
        </h1>
      </header>

      <main className="container mx-auto px-4 flex flex-col items-center justify-center relative z-10 mt-4">
        <SnakeGame />
      </main>

      <MusicPlayer />
    </div>
  );
}
