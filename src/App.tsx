import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Gamepad2, Music, Trophy } from 'lucide-react';

const GRID_SIZE = 20;
const CELL_SIZE = 20; // in pixels
const BOARD_SIZE = GRID_SIZE * CELL_SIZE;

type Point = { x: number; y: number };

const TRACKS = [
  { id: 1, title: "Neon Nights (AI Generated)", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "Cybernetic Pulse (AI Generated)", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "Digital Horizon (AI Generated)", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" }
];

export default function App() {
  // --- Music Player State ---
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);

  // --- Snake Game State ---
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const dirRef = useRef<Point>({ x: 0, y: -1 });
  const lastDirRef = useRef<Point>({ x: 0, y: -1 });
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameActive, setIsGameActive] = useState(false);

  // --- Music Player Logic ---
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(e => {
        console.error("Playback prevented:", e);
        setIsPlaying(false);
      });
    }
  }, [currentTrack]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Playback prevented:", e));
      }
    }
  };

  const handleTrackEnd = () => {
    setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
  };

  // --- Snake Game Logic ---
  const getRandomFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    dirRef.current = { x: 0, y: -1 };
    lastDirRef.current = { x: 0, y: -1 };
    setFood(getRandomFood([{ x: 10, y: 10 }]));
    setScore(0);
    setGameOver(false);
    setIsGameActive(true);
  };

  useEffect(() => {
    if (!isGameActive || gameOver) return;

    const moveSnake = () => {
      setSnake(prev => {
        const head = prev[0];
        const currentDir = dirRef.current;
        const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

        lastDirRef.current = currentDir;

        // Collision with walls
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true);
          setIsGameActive(false);
          return prev;
        }

        // Collision with self
        if (prev.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          setIsGameActive(false);
          return prev;
        }

        const newSnake = [newHead, ...prev];

        // Eat food
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(getRandomFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, 120);
    return () => clearInterval(intervalId);
  }, [isGameActive, gameOver, food, getRandomFood, highScore]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === " " && gameOver) {
        resetGame();
        return;
      }

      const lastDir = lastDirRef.current;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (lastDir.y !== 1) dirRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (lastDir.y !== -1) dirRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (lastDir.x !== 1) dirRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (lastDir.x !== -1) dirRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  return (
    <div className="min-h-screen bg-gray-950 text-cyan-50 font-mono flex flex-col items-center justify-center overflow-hidden relative selection:bg-fuchsia-500/30 p-4 bg-static">
      {/* Scanlines Overlay */}
      <div className="absolute inset-0 scanlines z-50 pointer-events-none"></div>

      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none screen-tear"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-[100px] pointer-events-none screen-tear" style={{ animationDelay: '2.5s' }}></div>

      {/* Header */}
      <header className="mb-8 flex flex-col items-center z-10 w-full">
        <div className="w-full max-w-xl h-12 bg-gradient-to-r from-cyan-400 to-fuchsia-400 flex items-center justify-between px-4 mb-4">
          <Gamepad2 className="w-8 h-8 text-cyan-200/50" />
          <Music className="w-8 h-8 text-fuchsia-200/50" />
        </div>
        <p className="text-cyan-500 uppercase tracking-widest text-sm font-bold glitch" data-text="Cybernetic Reptile Simulator">Cybernetic Reptile Simulator</p>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-center z-10 w-full max-w-6xl justify-center">
        
        {/* Game Container */}
        <div className="flex flex-col items-center gap-6">
          {/* Scoreboard */}
          <div className="flex w-full max-w-sm p-2 bg-cyan-950/20 backdrop-blur-md rounded-xl border border-cyan-500/30 shadow-[0_0_20px_rgba(0,255,255,0.1)]">
            <div className="flex w-full bg-gray-950/80 rounded-lg overflow-hidden">
              <div className="flex-1 flex flex-col items-center py-3 border-r border-cyan-500/30">
                <span className="text-xs text-cyan-500 uppercase tracking-wider mb-1">Score</span>
                <span className="text-2xl font-bold text-cyan-400">{score}</span>
              </div>
              <div className="flex-1 flex flex-col items-center py-3">
                <span className="text-xs text-fuchsia-500 uppercase tracking-wider mb-1">High Score</span>
                <span className="text-2xl font-bold text-fuchsia-400 flex items-center gap-2">
                  <Trophy className="w-4 h-4" /> {highScore}
                </span>
              </div>
            </div>
          </div>

          {/* Game Board */}
          <div 
            className="relative bg-gray-950 border-2 border-fuchsia-500 rounded-lg shadow-[0_0_30px_rgba(217,70,239,0.15)] overflow-hidden"
            style={{ 
              width: BOARD_SIZE, 
              height: BOARD_SIZE,
              backgroundImage: 'linear-gradient(rgba(0, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.05) 1px, transparent 1px)',
              backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`
            }}
          >
            {/* Snake */}
            {snake.map((segment, index) => {
              const isHead = index === 0;
              return (
                <div
                  key={`${segment.x}-${segment.y}-${index}`}
                  className={`absolute rounded-sm ${isHead ? 'bg-cyan-300 shadow-[0_0_15px_rgba(0,255,255,1)] z-10' : 'bg-cyan-600/80 shadow-[0_0_8px_rgba(0,255,255,0.5)]'}`}
                  style={{
                    width: CELL_SIZE - 2,
                    height: CELL_SIZE - 2,
                    left: segment.x * CELL_SIZE + 1,
                    top: segment.y * CELL_SIZE + 1,
                  }}
                />
              );
            })}

            {/* Food */}
            <div
              className="absolute bg-fuchsia-500 rounded-full shadow-[0_0_15px_rgba(255,0,255,1)] animate-pulse"
              style={{
                width: CELL_SIZE - 4,
                height: CELL_SIZE - 4,
                left: food.x * CELL_SIZE + 2,
                top: food.y * CELL_SIZE + 2,
              }}
            />

            {/* Overlays */}
            {!isGameActive && !gameOver && (
              <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                <button 
                  onClick={resetGame}
                  className="px-6 py-3 bg-cyan-500/20 hover:bg-cyan-500/40 border border-cyan-400 text-cyan-300 rounded-lg font-bold tracking-widest uppercase transition-all hover:shadow-[0_0_20px_rgba(0,255,255,0.6)] hover:scale-105 active:scale-95"
                >
                  Initialize Sequence
                </button>
                <p className="mt-4 text-cyan-500/60 text-sm">Use WASD or Arrow Keys to move</p>
              </div>
            )}

            {gameOver && (
              <div className="absolute inset-0 bg-gray-950/90 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                <div className="border-2 border-cyan-500 w-11/12 py-10 mb-12 flex flex-col items-center bg-gray-950/50">
                  <h2 className="text-3xl font-black text-fuchsia-500 drop-shadow-[0_0_15px_rgba(255,0,255,0.8)] mb-4 tracking-wider glitch" data-text="SYSTEM FAILURE">SYSTEM FAILURE</h2>
                  <p className="text-cyan-400 font-bold">Final Score: {score}</p>
                </div>
                <button 
                  onClick={resetGame}
                  className="px-6 py-3 bg-gray-950 hover:bg-fuchsia-900/30 border border-fuchsia-500 text-fuchsia-400 rounded-md font-bold tracking-widest uppercase transition-all hover:shadow-[0_0_15px_rgba(255,0,255,0.4)] hover:scale-105 active:scale-95"
                >
                  Reboot System
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Music Player */}
        <div className="w-full max-w-md bg-gray-900/80 backdrop-blur-xl border border-purple-500/30 rounded-xl p-6 shadow-[0_0_30px_rgba(168,85,247,0.15)] flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 shrink-0 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)]">
              <div className="flex items-center justify-center gap-1">
                <div className={`w-1 bg-white rounded-full ${isPlaying ? 'animate-[bounce_1s_infinite_0ms] h-4' : 'h-4'}`}></div>
                <div className={`w-1 bg-white rounded-full ${isPlaying ? 'animate-[bounce_1s_infinite_200ms] h-6' : 'h-6'}`}></div>
                <div className={`w-1 bg-white rounded-full ${isPlaying ? 'animate-[bounce_1s_infinite_400ms] h-4' : 'h-4'}`}></div>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs text-fuchsia-400 uppercase tracking-widest mb-1 font-semibold">Now Playing</p>
              <div className="relative w-full overflow-hidden">
                <p className="text-lg font-bold text-gray-100 truncate glitch" data-text={TRACKS[currentTrack].title}>
                  {TRACKS[currentTrack].title}
                </p>
              </div>
              <p className="text-sm text-gray-500">Track {currentTrack + 1} of {TRACKS.length}</p>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {/* Controls */}
            <div className="flex items-center justify-center gap-8">
              <button 
                onClick={() => setCurrentTrack((prev) => (prev - 1 + TRACKS.length) % TRACKS.length)}
                className="text-gray-400 hover:text-cyan-400 transition-colors"
              >
                <SkipBack className="w-6 h-6" />
              </button>
              
              <button 
                onClick={togglePlay}
                className="w-14 h-14 flex items-center justify-center bg-fuchsia-600 hover:bg-fuchsia-500 text-white rounded-full shadow-[0_0_20px_rgba(217,70,239,0.6)] transition-all hover:scale-105 active:scale-95"
              >
                {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
              </button>
              
              <button 
                onClick={() => setCurrentTrack((prev) => (prev + 1) % TRACKS.length)}
                className="text-gray-400 hover:text-cyan-400 transition-colors"
              >
                <SkipForward className="w-6 h-6" />
              </button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-3">
              <button onClick={() => setIsMuted(!isMuted)} className="text-gray-400 hover:text-cyan-400 transition-colors">
                {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  if (isMuted) setIsMuted(false);
                }}
                className="flex-1 h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50"
              />
            </div>
          </div>

          <audio 
            ref={audioRef}
            src={TRACKS[currentTrack].url}
            onEnded={handleTrackEnd}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
        </div>
      </div>
    </div>
  );
}
