import React, { useState } from 'react';
import { Persona } from '../types';
import { incomingCallManager } from '../services/incomingCallManager';
import { Phone, Video, X, Sparkles, Clock, Play, UserCheck, Heart, Coffee, Stethoscope } from 'lucide-react';

interface IncomingCallTestModalProps {
  personas: Persona[];
  onClose: () => void;
}

const IncomingCallTestModal: React.FC<IncomingCallTestModalProps> = ({ personas, onClose }) => {
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(personas[0]?.id || 'tara');
  const [callType, setCallType] = useState<'audio' | 'video'>('audio');
  const [reason, setReason] = useState<string>('Catching up / Quick check-in');
  const [delaySeconds, setDelaySeconds] = useState<number>(0);
  const [isPending, setIsPending] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(0);

  const handleTriggerPreset = (personaId: string, type: 'audio' | 'video', presetReason: string) => {
    incomingCallManager.triggerIncomingCall({
      personaId,
      type,
      reason: presetReason
    });
    onClose();
  };

  const handleCustomTrigger = () => {
    if (delaySeconds > 0) {
      setIsPending(true);
      setCountdown(delaySeconds);
      
      const interval = setInterval(() => {
        setCountdown(c => {
          if (c <= 1) {
            clearInterval(interval);
            incomingCallManager.triggerIncomingCall({
              personaId: selectedPersonaId,
              type: callType,
              reason: reason.trim() || undefined
            });
            setIsPending(false);
            onClose();
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    } else {
      incomingCallManager.triggerIncomingCall({
        personaId: selectedPersonaId,
        type: callType,
        reason: reason.trim() || undefined
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-scaleIn">
        {/* Header */}
        <div className="p-4 border-b border-[#1E283A] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-white text-base">Incoming Call Simulator</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* One-Tap Quick Presets */}
          <div>
            <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider block mb-2">
              Quick Test Presets
            </label>
            <div className="space-y-2">
              {/* Riya (Girlfriend) Audio Preset */}
              <button
                onClick={() => handleTriggerPreset('riya_girlfriend', 'audio', 'Suno na... baat karni hai ❤️')}
                className="w-full p-3 rounded-2xl bg-[var(--bg-surface-hover)] hover:bg-rose-600/20 border border-[var(--border-strong)] hover:border-rose-500/50 flex items-center justify-between text-left transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-400">
                    <Heart className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Riya (Girlfriend) → Audio Call</h4>
                    <p className="text-[12px] text-neutral-400">"Suno na... baat karni hai ❤️"</p>
                  </div>
                </div>
                <Phone className="w-4 h-4 text-emerald-400" />
              </button>

              {/* Riya (Girlfriend) Video Preset */}
              <button
                onClick={() => handleTriggerPreset('riya_girlfriend', 'video', 'FaceTime pe aao na! ✨')}
                className="w-full p-3 rounded-2xl bg-[var(--bg-surface-hover)] hover:bg-rose-600/20 border border-[var(--border-strong)] hover:border-rose-500/50 flex items-center justify-between text-left transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-400">
                    <Video className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Riya (Girlfriend) → Video Call</h4>
                    <p className="text-[12px] text-neutral-400">"FaceTime pe aao na! ✨"</p>
                  </div>
                </div>
                <Video className="w-4 h-4 text-pink-400" />
              </button>

              {/* Tara Preset */}
              <button
                onClick={() => handleTriggerPreset('tara', 'audio', 'Catching up & Chai time')}
                className="w-full p-3 rounded-2xl bg-[var(--bg-surface-hover)] hover:bg-blue-600/20 border border-[var(--border-strong)] hover:border-blue-500/50 flex items-center justify-between text-left transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                    <Coffee className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Tara → Audio Call</h4>
                    <p className="text-[12px] text-neutral-400">"Catching up & Chai time"</p>
                  </div>
                </div>
                <Phone className="w-4 h-4 text-emerald-400" />
              </button>

              {/* Dr. Mira Preset */}
              <button
                onClick={() => handleTriggerPreset('dr_mira', 'video', 'Follow-up Consultation')}
                className="w-full p-3 rounded-2xl bg-[var(--bg-surface-hover)] hover:bg-blue-600/20 border border-[var(--border-strong)] hover:border-blue-500/50 flex items-center justify-between text-left transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <Stethoscope className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Dr. Mira → Video Call</h4>
                    <p className="text-[12px] text-neutral-400">"Follow-up Consultation"</p>
                  </div>
                </div>
                <Video className="w-4 h-4 text-blue-400" />
              </button>

              {/* PRIME Preset */}
              <button
                onClick={() => handleTriggerPreset('prime', 'audio', 'Executive Briefing & Action Plan')}
                className="w-full p-3 rounded-2xl bg-[var(--bg-surface-hover)] hover:bg-blue-600/20 border border-[var(--border-strong)] hover:border-blue-500/50 flex items-center justify-between text-left transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-500/20 border border-slate-500/40 flex items-center justify-center text-slate-300 font-bold text-xs">
                    ⚡
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">PRIME → Audio Call</h4>
                    <p className="text-[12px] text-neutral-400">"Executive Briefing & Action Plan"</p>
                  </div>
                </div>
                <Phone className="w-4 h-4 text-emerald-400" />
              </button>

              {/* Inspector Vikram Preset */}
              <button
                onClick={() => handleTriggerPreset('inspector_vikram', 'audio', 'Thana Verification & Safety Alert')}
                className="w-full p-3 rounded-2xl bg-[var(--bg-surface-hover)] hover:bg-amber-600/20 border border-[var(--border-strong)] hover:border-amber-500/50 flex items-center justify-between text-left transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-xs">
                    🛡️
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Inspector Vikram → Audio Call</h4>
                    <p className="text-[12px] text-neutral-400">"Thana Verification & Safety Alert"</p>
                  </div>
                </div>
                <Phone className="w-4 h-4 text-emerald-400" />
              </button>
            </div>
          </div>

          <div className="border-t border-[#1C2536] pt-3">
            <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider block mb-2">
              Custom Simulator
            </label>

            {/* Persona Select */}
            <div className="space-y-3">
              <div>
                <span className="text-[12px] text-neutral-400 block mb-1">Select Character</span>
                <select
                  value={selectedPersonaId}
                  onChange={(e) => setSelectedPersonaId(e.target.value)}
                  className="w-full bg-[var(--bg-surface-hover)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {personas.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.role})</option>
                  ))}
                </select>
              </div>

              {/* Call Modality */}
              <div>
                <span className="text-[12px] text-neutral-400 block mb-1">Call Type</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCallType('audio')}
                    className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
                      callType === 'audio'
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-[var(--bg-surface-hover)] border-[var(--border-strong)] text-neutral-400'
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" /> Audio Call
                  </button>
                  <button
                    type="button"
                    onClick={() => setCallType('video')}
                    className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
                      callType === 'video'
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-[var(--bg-surface-hover)] border-[var(--border-strong)] text-neutral-400'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" /> Video Call
                  </button>
                </div>
              </div>

              {/* Call Reason */}
              <div>
                <span className="text-[12px] text-neutral-400 block mb-1">Call Reason (Passed to AI)</span>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Urgent update, chai discussion, health checkup"
                  className="w-full bg-[var(--bg-surface-hover)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 placeholder-neutral-500"
                />
              </div>

              {/* Delay Trigger (For background testing) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[12px] text-neutral-400">Trigger Delay (for Background Test)</span>
                  <span className="text-[12px] text-blue-400 font-mono">{delaySeconds}s</span>
                </div>
                <div className="flex gap-2">
                  {[0, 3, 5, 10].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setDelaySeconds(s)}
                      className={`flex-1 py-1 rounded-lg text-xs font-medium border transition-all ${
                        delaySeconds === s
                          ? 'bg-blue-600/30 border-blue-500 text-blue-300'
                          : 'bg-[var(--bg-surface-hover)] border-[var(--border-strong)] text-neutral-400'
                      }`}
                    >
                      {s === 0 ? 'Now' : `${s}s`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Trigger Button */}
              <button
                type="button"
                onClick={handleCustomTrigger}
                disabled={isPending}
                className="w-full mt-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>Ringing in {countdown}s (switch tab to test!)...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Trigger Incoming Call</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncomingCallTestModal;
