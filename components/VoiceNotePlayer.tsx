import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, FileText, Sparkles } from 'lucide-react';

interface VoiceNotePlayerProps {
  audioUrl: string;
  duration?: string;
  isAi?: boolean;
  transcript?: string;
  summary?: string;
  onTranscribe?: () => void;
  onSummarize?: () => void;
}

const WAVEFORM_BARS = [35, 65, 45, 85, 55, 95, 70, 40, 80, 60, 90, 50, 75, 45, 85, 65, 40, 70, 55, 35];

const VoiceNotePlayer: React.FC<VoiceNotePlayerProps> = ({
  audioUrl,
  duration,
  isAi = false,
  transcript,
  summary,
  onTranscribe,
  onSummarize,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [totalDuration, setTotalDuration] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const handleGlobalPlay = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail !== audioRef.current && audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    };

    window.addEventListener('raoprime-audio-play', handleGlobalPlay);
    return () => window.removeEventListener('raoprime-audio-play', handleGlobalPlay);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setTotalDuration(audio.duration || 0);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      window.dispatchEvent(new CustomEvent('raoprime-audio-play', { detail: audioRef.current }));
      audioRef.current.play().catch((err) => console.log('Audio playback prevented:', err));
      setIsPlaying(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const togglePlaybackSpeed = () => {
    const rates = [1, 1.5, 2];
    const nextRate = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  const formatTime = (secs: number) => {
    if (!secs || isNaN(secs) || secs === Infinity) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const resolvedDuration = totalDuration || (duration ? parseFloat(duration) : 0);
  const progressRatio = resolvedDuration > 0 ? Math.min(1, currentTime / resolvedDuration) : 0;

  return (
    <div className="flex flex-col gap-2 w-full min-w-[230px] max-w-[295px]">
      <audio ref={audioRef} src={audioUrl} />

      <div
        className={`p-2.5 rounded-2xl border flex items-center gap-3 ${
          isAi
            ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]'
            : 'bg-black/20 border-white/20 text-white'
        }`}
      >
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause Voice Note' : 'Play Voice Note'}
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-sm ${
            isAi
              ? 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white'
              : 'bg-white text-[#006B57] hover:bg-white/90'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        </button>

        <div className="flex-1 flex flex-col gap-1.5 min-w-0">
          {/* Interactive Waveform Visualization + Range Overlay */}
          <div className="relative h-6 flex items-center gap-[3px] px-0.5">
            {WAVEFORM_BARS.map((heightPct, idx) => {
              const barRatio = (idx + 1) / WAVEFORM_BARS.length;
              const isFilled = barRatio <= progressRatio;
              return (
                <span
                  key={idx}
                  className={`flex-1 rounded-full transition-colors duration-150 ${
                    isFilled
                      ? isAi
                        ? 'bg-[var(--accent-primary)]'
                        : 'bg-white'
                      : isAi
                        ? 'bg-[var(--border-strong)]'
                        : 'bg-white/35'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
            <input
              type="range"
              min={0}
              max={resolvedDuration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              aria-label="Seek audio"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <div
            className={`flex items-center justify-between text-[12px] font-mono-tabular font-semibold ${
              isAi ? 'text-[var(--text-secondary)]' : 'text-white/90'
            }`}
          >
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(resolvedDuration)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={togglePlaybackSpeed}
          className={`px-2 py-1 rounded-xl text-[12px] font-bold transition-colors shrink-0 ios-press ${
            isAi
              ? 'bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--accent-primary)] hover:bg-[var(--bg-surface-hover)]'
              : 'bg-white/15 border border-white/20 text-white hover:bg-white/25'
          }`}
        >
          {playbackRate}x
        </button>
      </div>

      {(onTranscribe || onSummarize) && (
        <div className="flex items-center gap-1.5 px-0.5">
          {onTranscribe && (
            <button
              type="button"
              onClick={() => {
                setShowTranscript(!showTranscript);
                if (!transcript) onTranscribe();
              }}
              className="flex items-center gap-1 text-[12px] font-semibold text-[var(--accent-primary)] hover:opacity-90 bg-[var(--bg-surface)] px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] transition-colors ios-press"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{transcript ? (showTranscript ? 'Hide Text' : 'View Text') : 'Transcribe'}</span>
            </button>
          )}
          {onSummarize && !summary && (
            <button
              type="button"
              onClick={onSummarize}
              className="flex items-center gap-1 text-[12px] font-semibold text-[var(--accent-primary)] hover:opacity-90 bg-[var(--bg-surface)] px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] transition-colors ios-press"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Summary</span>
            </button>
          )}
        </div>
      )}

      {showTranscript && transcript && (
        <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[12.5px] text-[var(--text-primary)] leading-relaxed animate-ios-fade-in">
          <span className="text-[12px] font-bold uppercase tracking-wider text-[var(--accent-primary)] block mb-0.5">
            Transcript
          </span>
          {transcript}
        </div>
      )}

      {summary && (
        <div className="p-2.5 rounded-xl bg-[var(--accent-light)] border border-[var(--border-subtle)] text-[12.5px] text-[var(--text-primary)] leading-relaxed animate-ios-fade-in">
          <span className="text-[12px] font-bold uppercase tracking-wider text-[var(--accent-primary)] block mb-0.5">
            Key Summary
          </span>
          {summary}
        </div>
      )}
    </div>
  );
};

export default VoiceNotePlayer;
