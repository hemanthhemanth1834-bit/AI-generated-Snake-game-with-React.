import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';

const TRACKS = [
  { id: 1, title: "Neon Overdrive", artist: "AI Synth", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "Cybernetic Horizon", artist: "AI Synth", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "Digital Dreams", artist: "AI Synth", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

export function MusicPlayer() {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrack]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-950/90 backdrop-blur-md border-t border-cyan-500/30 shadow-[0_-5px_20px_rgba(34,211,238,0.15)] p-4 flex items-center justify-between z-50">
      <div className="flex items-center gap-4 w-1/3">
        <div className="w-12 h-12 bg-gray-900 rounded-md border border-fuchsia-500/50 flex items-center justify-center shadow-[0_0_10px_rgba(217,70,239,0.3)]">
          <Music className="text-fuchsia-400" size={24} />
        </div>
        <div>
          <h3 className="text-cyan-400 font-semibold text-sm drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]">{TRACKS[currentTrack].title}</h3>
          <p className="text-gray-400 text-xs">{TRACKS[currentTrack].artist}</p>
        </div>
      </div>

      <div className="flex items-center gap-6 w-1/3 justify-center">
        <button onClick={prevTrack} className="text-gray-400 hover:text-cyan-400 transition-colors">
          <SkipBack size={24} />
        </button>
        <button onClick={togglePlay} className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-400 flex items-center justify-center text-cyan-400 hover:bg-cyan-400 hover:text-gray-950 transition-all shadow-[0_0_15px_rgba(34,211,238,0.4)] hover:shadow-[0_0_25px_rgba(34,211,238,0.8)]">
          {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
        </button>
        <button onClick={nextTrack} className="text-gray-400 hover:text-cyan-400 transition-colors">
          <SkipForward size={24} />
        </button>
      </div>

      <div className="flex items-center gap-3 w-1/3 justify-end">
        <button onClick={() => setIsMuted(!isMuted)} className="text-gray-400 hover:text-cyan-400 transition-colors">
          {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            setIsMuted(false);
          }}
          className="w-24 h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
        />
      </div>

      <audio
        ref={audioRef}
        src={TRACKS[currentTrack].url}
        onEnded={nextTrack}
      />
    </div>
  );
}
