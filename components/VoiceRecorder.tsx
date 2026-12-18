import React, { useState, useEffect, useRef } from 'react';
import { Send, Trash2, Pause, Play, RefreshCw, Volume2 } from 'lucide-react';

interface VoiceRecorderProps {
  onSendVoiceNote: (audioBlob: Blob, durationSeconds: number) => void;
  onCancel: () => void;
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onSendVoiceNote, onCancel }) => {
  const [isRecording, setIsRecording] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [seconds, setSeconds] = useState<number>(0);
  
  // Preview mode states
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState<boolean>(false);
  const [previewCurrentTime, setPreviewCurrentTime] = useState<number>(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    startRecording();
    return () => {
      stopTimer();
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
    };
  }, []);

  const startTimer = () => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setSeconds(prev => prev + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = event => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsPaused(false);
      setSeconds(0);
      setRecordedBlob(null);
      setAudioPreviewUrl(null);
      startTimer();
    } catch (err) {
      console.error('Microphone access denied:', err);
      // Fallback timer for demo environment if mic access restricted
      setIsRecording(true);
      startTimer();
    }
  };

  const togglePause = () => {
    if (!mediaRecorderRef.current) return;
    if (isPaused) {
      mediaRecorderRef.current.resume();
      startTimer();
      setIsPaused(false);
    } else {
      mediaRecorderRef.current.pause();
      stopTimer();
      setIsPaused(true);
    }
  };

  // Stop recording and enter preview mode
  const handleStopAndPreview = () => {
    stopTimer();
    setIsRecording(false);

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(audioBlob);
        const url = URL.createObjectURL(audioBlob);
        setAudioPreviewUrl(url);
      };
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream?.getTracks().forEach(track => track.stop());
    } else {
      // Fallback dummy preview
      const dummyBlob = new Blob([], { type: 'audio/webm' });
      setRecordedBlob(dummyBlob);
      setAudioPreviewUrl('dummy');
    }
  };

  const handleSend = () => {
    const finalBlob = recordedBlob || new Blob([], { type: 'audio/webm' });
    onSendVoiceNote(finalBlob, seconds || 1);
  };

  const handleCancel = () => {
    stopTimer();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream?.getTracks().forEach(track => track.stop());
    }
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
    }
    onCancel();
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Toggle preview audio playback
  const togglePreviewPlay = () => {
    if (!previewAudioRef.current) return;
    if (isPreviewPlaying) {
      previewAudioRef.current.pause();
      setIsPreviewPlaying(false);
    } else {
      previewAudioRef.current.play().catch(e => console.log('Preview playback failed', e));
      setIsPreviewPlaying(true);
    }
  };

  return (
    <div className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 rounded-2xl shadow-xl animate-slideUp">
      {/* Hidden audio tag for preview */}
      {audioPreviewUrl && audioPreviewUrl !== 'dummy' && (
        <audio
          ref={previewAudioRef}
          src={audioPreviewUrl}
          onTimeUpdate={() => {
            if (previewAudioRef.current) {
              setPreviewCurrentTime(previewAudioRef.current.currentTime);
            }
          }}
          onEnded={() => {
            setIsPreviewPlaying(false);
            setPreviewCurrentTime(0);
          }}
        />
      )}

      {/* Mode 1: Active Recording State */}
      {isRecording ? (
        <div className="flex items-center justify-between gap-3">
          {/* Discard Button */}
          <button
            onClick={handleCancel}
            className="p-2.5 rounded-xl bg-[var(--bg-surface-hover)] hover:bg-rose-950/60 text-rose-400 border border-[var(--border-strong)] hover:border-rose-800/60 transition-colors"
            title="Discard recording"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Pulsing Timer & Animated Waveform */}
          <div className="flex items-center gap-3 flex-1 justify-center">
            <div className="relative flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping absolute" />
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 relative" />
            </div>
            <span className="font-mono text-xs font-semibold text-white min-w-[40px]">
              {formatTime(seconds)}
            </span>

            {/* Sound Wave Animation */}
            <div className="flex items-center gap-1 h-5">
              <div className="w-1 bg-blue-500 rounded-full animate-bounce h-3" style={{ animationDelay: '0ms' }} />
              <div className="w-1 bg-blue-500 rounded-full animate-bounce h-5" style={{ animationDelay: '150ms' }} />
              <div className="w-1 bg-blue-500 rounded-full animate-bounce h-2" style={{ animationDelay: '300ms' }} />
              <div className="w-1 bg-blue-500 rounded-full animate-bounce h-4" style={{ animationDelay: '450ms' }} />
            </div>
          </div>

          {/* Pause / Resume */}
          <button
            onClick={togglePause}
            className="p-2.5 rounded-xl bg-[var(--bg-surface-hover)] hover:bg-[var(--bg-surface-hover)] text-gray-200 border border-[var(--border-strong)] transition-colors"
            title={isPaused ? "Resume" : "Pause"}
          >
            {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4 text-amber-400" />}
          </button>

          {/* Done / Stop & Review */}
          <button
            onClick={handleStopAndPreview}
            className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-transform active:scale-95 shadow-md flex items-center gap-1.5"
            title="Review voice note"
          >
            <span>Review</span>
          </button>
        </div>
      ) : (
        /* Mode 2: Preview & Listen before sending */
        <div className="flex items-center justify-between gap-3">
          {/* Discard / Re-record Button */}
          <button
            onClick={handleCancel}
            className="p-2.5 rounded-xl bg-[var(--bg-surface-hover)] hover:bg-rose-950/60 text-rose-400 border border-[var(--border-strong)] hover:border-rose-800/60 transition-colors"
            title="Discard voice note"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Re-record Option */}
          <button
            onClick={startRecording}
            className="p-2.5 rounded-xl bg-[var(--bg-surface-hover)] hover:bg-[var(--bg-surface-hover)] text-gray-300 border border-[var(--border-strong)] transition-colors"
            title="Re-record"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Preview Player Controls */}
          <div className="flex items-center gap-2 flex-1 px-2 py-1 bg-[var(--bg-app)] rounded-xl border border-[#1E293B]">
            <button
              onClick={togglePreviewPlay}
              className="p-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-500 transition-colors"
            >
              {isPreviewPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
            </button>
            <div className="flex-1 flex items-center justify-between text-[12px] font-mono text-gray-300">
              <span>{formatTime(previewCurrentTime)}</span>
              <span className="text-gray-500">/</span>
              <span>{formatTime(seconds)}</span>
            </div>
          </div>

          {/* Final Send Voice Note Button */}
          <button
            onClick={handleSend}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-transform active:scale-95 shadow-md flex items-center gap-1.5 shrink-0"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>
      )}
    </div>
  );
};

export default VoiceRecorder;

