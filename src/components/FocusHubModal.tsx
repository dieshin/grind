import React, { useState, useEffect, useRef } from 'react';
import { Headphones, Play, Pause, RotateCcw, ExternalLink, FileText, Sparkles, X, Volume2, VolumeX, CheckCircle2 } from 'lucide-react';

interface FocusHubModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FocusHubModal: React.FC<FocusHubModalProps> = ({ isOpen, onClose }) => {
  // Pomodoro state
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60); // 25 min default
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [timerMode, setTimerMode] = useState<'work' | 'shortBreak' | 'longBreak'>('work');

  // Ambient sound synth state
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [soundPreset, setSoundPreset] = useState<'binaural' | 'whitenoise' | 'ambient'>('binaural');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthNodesRef = useRef<{ osc1?: OscillatorNode; osc2?: OscillatorNode; gain?: GainNode; noiseSource?: AudioBufferSourceNode } | null>(null);

  // Scratchpad state
  const [scratchNotes, setScratchNotes] = useState<string>(() => {
    return localStorage.getItem('grind_scratchpad_notes') || "• Key RP 6D Reflection Point: RSA Key length security\n• CA2 Wireframe due tomorrow 09:00 AM\n• Ask lecturer Mr. Tan about Nexus API integration";
  });

  const handleNotesChange = (val: string) => {
    setScratchNotes(val);
    localStorage.setItem('grind_scratchpad_notes', val);
  };

  // Pomodoro countdown timer effect
  useEffect(() => {
    let interval: any = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  // Audio Synth Generator (Web Audio API)
  const startAudioSynth = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      stopAudioSynth();

      const gain = ctx.createGain();
      gain.gain.value = 0.08; // soothing low volume
      gain.connect(ctx.destination);

      if (soundPreset === 'binaural') {
        // Alpha binaural beats (200Hz and 210Hz)
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.value = 200;
        osc2.frequency.value = 210; // 10Hz alpha beat for concentration
        osc1.connect(gain);
        osc2.connect(gain);
        osc1.start();
        osc2.start();
        synthNodesRef.current = { osc1, osc2, gain };
      } else {
        // Soothing White/Pink noise rain generator
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        // Lowpass filter to make it sound like gentle rain
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 800;

        whiteNoise.connect(filter);
        filter.connect(gain);
        whiteNoise.start();

        synthNodesRef.current = { noiseSource: whiteNoise, gain };
      }

      setIsPlayingAudio(true);
    } catch (e) {
      console.error("Audio synth error:", e);
    }
  };

  const stopAudioSynth = () => {
    if (synthNodesRef.current) {
      if (synthNodesRef.current.osc1) try { synthNodesRef.current.osc1.stop(); } catch (e) {}
      if (synthNodesRef.current.osc2) try { synthNodesRef.current.osc2.stop(); } catch (e) {}
      if (synthNodesRef.current.noiseSource) try { synthNodesRef.current.noiseSource.stop(); } catch (e) {}
      synthNodesRef.current = null;
    }
    setIsPlayingAudio(false);
  };

  useEffect(() => {
    return () => {
      stopAudioSynth();
    };
  }, []);

  if (!isOpen) return null;

  const toggleAudio = () => {
    if (isPlayingAudio) {
      stopAudioSynth();
    } else {
      startAudioSynth();
    }
  };

  const setMode = (mode: 'work' | 'shortBreak' | 'longBreak') => {
    setTimerMode(mode);
    setIsRunning(false);
    if (mode === 'work') setTimeLeft(25 * 60);
    if (mode === 'shortBreak') setTimeLeft(5 * 60);
    if (mode === 'longBreak') setTimeLeft(15 * 60);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs font-mono-tactical">
      <div className="w-full max-w-2xl rounded-lg border border-[#38BDF8]/30 bg-[#0E1017] p-5 sm:p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A3245] pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
            <Headphones className="h-4 w-4 text-[#38BDF8]" />
            <span>ALL-IN-ONE FOCUS HUB (STAY IN GRIND ZONE)</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300">
          Everything you need in one screen so you don't need to exit to other phone apps: Pomodoro timer, ambient study audio, quick RP portal links, and lecture notes scratchpad!
        </p>

        {/* 2-Column Grid: Pomodoro & Audio Synth + Quick Scratchpad */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Left: Pomodoro & Audio */}
          <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-4 space-y-4">
            
            {/* Pomodoro Timer Header */}
            <div>
              <span className="text-[10px] text-[#38BDF8] font-bold uppercase block tracking-wider">
                FOCUS TIMER & BREAK COUNTDOWN
              </span>
              <div className="flex gap-1.5 mt-2">
                <button
                  onClick={() => setMode('work')}
                  className={`flex-1 rounded-md py-1 text-[11px] font-bold transition-all ${
                    timerMode === 'work' ? 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/30' : 'bg-[#0E1017] text-slate-400'
                  }`}
                >
                  25M FOCUS
                </button>
                <button
                  onClick={() => setMode('shortBreak')}
                  className={`flex-1 rounded-md py-1 text-[11px] font-bold transition-all ${
                    timerMode === 'shortBreak' ? 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/30' : 'bg-[#0E1017] text-slate-400'
                  }`}
                >
                  5M BREAK
                </button>
                <button
                  onClick={() => setMode('longBreak')}
                  className={`flex-1 rounded-md py-1 text-[11px] font-bold transition-all ${
                    timerMode === 'longBreak' ? 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/30' : 'bg-[#0E1017] text-slate-400'
                  }`}
                >
                  15M REST
                </button>
              </div>
            </div>

            {/* Timer Display */}
            <div className="text-center py-2 bg-[#0E1017] rounded-md border border-[#2A3245]">
              <div className="text-3xl font-black text-slate-100 tracking-widest">
                {formatTime(timeLeft)}
              </div>
              <p className="text-[10px] text-slate-400 uppercase mt-0.5">
                {isRunning ? '🔥 FOCUS SESSION IN PROGRESS' : 'PAUSED'}
              </p>
            </div>

            {/* Timer Controls */}
            <div className="flex gap-2">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-md bg-[#1E283D] py-2 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/30 hover:bg-[#2A3958]"
              >
                {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isRunning ? 'PAUSE' : 'START FOCUS'}</span>
              </button>
              <button
                onClick={() => setMode(timerMode)}
                className="rounded-md border border-[#2A3245] bg-[#0E1017] px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
                title="Reset Timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Audio Synth Control */}
            <div className="border-t border-[#2A3245] pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase">FOCUS AMBIENT AUDIO</span>
                <span className="text-[10px] text-emerald-400 font-bold">{isPlayingAudio ? 'PLAYING' : 'MUTED'}</span>
              </div>

              <div className="flex gap-1.5">
                <button
                  onClick={() => { setSoundPreset('binaural'); if (isPlayingAudio) startAudioSynth(); }}
                  className={`flex-1 rounded-md py-1 text-[10px] font-bold ${
                    soundPreset === 'binaural' ? 'bg-[#182030] text-[#38BDF8] border border-[#38BDF8]/30' : 'bg-[#0E1017] text-slate-400'
                  }`}
                >
                  10Hz Alpha Beats
                </button>
                <button
                  onClick={() => { setSoundPreset('whitenoise'); if (isPlayingAudio) startAudioSynth(); }}
                  className={`flex-1 rounded-md py-1 text-[10px] font-bold ${
                    soundPreset === 'whitenoise' ? 'bg-[#182030] text-[#38BDF8] border border-[#38BDF8]/30' : 'bg-[#0E1017] text-slate-400'
                  }`}
                >
                  Chill Rain Noise
                </button>
              </div>

              <button
                onClick={toggleAudio}
                className={`w-full flex items-center justify-center gap-2 rounded-md py-2 text-xs font-bold transition-all ${
                  isPlayingAudio
                    ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-700/60'
                    : 'bg-[#181B26] text-slate-300 border border-slate-700 hover:bg-slate-800'
                }`}
              >
                {isPlayingAudio ? <Volume2 className="h-3.5 w-3.5 text-emerald-400" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>{isPlayingAudio ? 'STOP AMBIENT AUDIO' : 'PLAY FOCUS SOUND'}</span>
              </button>
            </div>

          </div>

          {/* Right: Lecture Scratchpad & Portal Shortcuts */}
          <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-4 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#38BDF8] font-bold uppercase">QUICK LECTURE SCRATCHPAD</span>
                <span className="text-[9px] text-slate-500">Auto-saved to device</span>
              </div>
              <textarea
                value={scratchNotes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Jot down quick lecture notes, code snippets, or team discussion items..."
                rows={7}
                className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2.5 text-xs text-slate-100 placeholder-slate-600 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            {/* RP Portal Shortcuts */}
            <div className="border-t border-[#2A3245] pt-2 space-y-1.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">QUICK RP PORTAL LINKS</span>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://leo.rp.edu.sg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-[11px] font-bold text-slate-200 hover:border-[#38BDF8]"
                >
                  <span>RP LEO Portal</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
                <a
                  href="https://snapp.rp.edu.sg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-[11px] font-bold text-slate-200 hover:border-[#38BDF8]"
                >
                  <span>SNApp Portal</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
