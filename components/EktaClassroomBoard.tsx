import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  HelpCircle,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  WhiteboardInkColor,
  WhiteboardStroke,
} from '../services/ektaClassroomTypes';
import {
  BoardTheme,
  getEktaBoardTheme,
  setEktaBoardTheme,
} from '../services/ektaClassroomStorage';
import { ClassroomControllerState } from '../services/ektaClassroomEngine';
import {
  buildDiagramStrokes,
  buildHandCirclePath,
  buildHandLineOrArrow,
  compileHandwritingString,
  CompiledVectorPath,
  samplePointAlongPoints,
} from '../services/ektaVectorStrokes';

interface EktaClassroomBoardProps {
  state: ClassroomControllerState;
  compact?: boolean;
  isSpeakerOn?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onToggleSpeaker?: () => void;
  onSubmitAnswer: (optionId: string, label: string) => void;
  onRequestHint: () => void;
  onRequestNotes: () => void;
  onToggleFreeze: () => void;
  onRepeatCue?: () => void;
  onTokenTap?: (tokenId: string, text: string) => void;
}

const INK_PALETTE_PAPER: Record<WhiteboardInkColor, string> = {
  ink: '#1C1B1A',
  indigo: '#4F46E5',
  coral: '#E04F33',
  emerald: '#059669',
  amber: '#D97706',
};

const INK_PALETTE_NAVY: Record<WhiteboardInkColor, string> = {
  ink: '#F4F7FF',
  indigo: '#8BC2FF',
  coral: '#FF9489',
  emerald: '#66E0BD',
  amber: '#FFCF65',
};

function stableShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function compileStrokesToVectorPaths(strokes: WhiteboardStroke[]): CompiledVectorPath[] {
  const out: CompiledVectorPath[] = [];
  for (const s of strokes) {
    const color = s.color || 'ink';
    const x = s.x ?? 72;
    const y = s.y ?? 140;
    switch (s.kind) {
      case 'write':
      case 'note': {
        const scalePx = s.kind === 'write' ? (s.size === 'md' ? 46 : 58) : 42;
        const compiled = compileHandwritingString({
          idPrefix: s.id,
          text: s.text || '',
          x,
          y,
          scalePx,
          maxX: 930,
          color: s.kind === 'note' && !s.color ? 'indigo' : color,
          strokeWidth: s.strokeWidth ?? (s.kind === 'write' ? 4.2 : 3.2),
        });
        out.push(...compiled.paths);
        break;
      }
      case 'circle': {
        out.push(
          buildHandCirclePath(
            s.id,
            x,
            y,
            s.rx ?? 64,
            s.ry ?? 34,
            s.color || 'coral',
            s.strokeWidth ?? 4.8
          )
        );
        break;
      }
      case 'underline':
      case 'strike':
      case 'arrow': {
        out.push(
          ...buildHandLineOrArrow(
            s.id,
            s.kind,
            x,
            y,
            s.x2 ?? x + 180,
            s.y2 ?? y,
            s.color || (s.kind === 'arrow' ? 'indigo' : 'coral'),
            s.strokeWidth ?? 4.6
          )
        );
        break;
      }
      case 'diagram': {
        const diagSize = s.rx ? Math.max(80, Math.min(240, s.rx * 2)) : 140;
        out.push(...buildDiagramStrokes(s.id, s.diagramKey || 'lightbulb', x, y, diagSize));
        break;
      }
      case 'path': {
        const pts = s.points ?? [];
        if (pts.length > 1) {
          let len = 0;
          let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
          for (let i = 1; i < pts.length - 1; i += 1) {
            len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
            const mx = (pts[i].x + pts[i + 1].x) / 2;
            const my = (pts[i].y + pts[i + 1].y) / 2;
            d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
          }
          const last = pts[pts.length - 1];
          len += Math.hypot(last.x - pts[pts.length - 2].x, last.y - pts[pts.length - 2].y);
          d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
          out.push({
            id: s.id,
            d,
            color,
            strokeWidth: s.strokeWidth ?? 4.4,
            length: Math.max(2, len),
            points: pts,
          });
        }
        break;
      }
    }
  }
  return out;
}

const EktaClassroomBoard: React.FC<EktaClassroomBoardProps> = ({
  state,
  compact = false,
  isSpeakerOn = true,
  isFullscreen = false,
  onToggleFullscreen,
  onToggleSpeaker,
  onSubmitAnswer,
  onRequestHint,
  onRequestNotes,
  onToggleFreeze,
  onRepeatCue,
}) => {
  const [theme, setTheme] = useState<BoardTheme>(() => getEktaBoardTheme());
  const [showTools, setShowTools] = useState(false);
  const [copiedNotes, setCopiedNotes] = useState(false);
  const [drawnLength, setDrawnLength] = useState(0);
  const rafRef = useRef<number | null>(null);

  const { scene, question } = state;
  const isPaper = theme === 'paper';
  const palette = isPaper ? INK_PALETTE_PAPER : INK_PALETTE_NAVY;

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);
  const instant = reducedMotion || scene.pace === 'fast';

  const visibleStrokes = useMemo(() => {
    const raw = scene.isMock
      ? scene.strokes.filter((s) => s.kind === 'write' || s.kind === 'path' || s.kind === 'diagram')
      : scene.strokes;
    return compileStrokesToVectorPaths(raw);
  }, [scene.strokes, scene.isMock]);

  const totalArcLength = useMemo(
    () => visibleStrokes.reduce((sum, p) => sum + p.length, 0),
    [visibleStrokes]
  );

  const prevTotalArcRef = useRef(0);
  // Reset cursor only on fresh board replacement / wipe; extend smoothly on patches
  useEffect(() => {
    if (visibleStrokes.length === 0 || scene.revision <= 1 || totalArcLength < prevTotalArcRef.current) {
      setDrawnLength(0);
    }
    prevTotalArcRef.current = totalArcLength;
  }, [scene.revision, visibleStrokes.length, totalArcLength]);

  // Continuous 60fps stroke-by-stroke pen drawing loop
  useEffect(() => {
    if (scene.isFrozen) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    if (totalArcLength <= 0) return;
    if (instant) {
      setDrawnLength(totalArcLength);
      return;
    }
    if (drawnLength >= totalArcLength) return;

    const pxPerSec = Math.max(460, Math.min(1100, totalArcLength / 1.9));
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setDrawnLength((prev) => {
        const next = Math.min(totalArcLength, prev + pxPerSec * dt);
        if (next < totalArcLength) {
          rafRef.current = requestAnimationFrame(tick);
        }
        return next;
      });
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [totalArcLength, scene.isFrozen, instant]);

  const toggleTheme = () => {
    const next: BoardTheme = isPaper ? 'navy' : 'paper';
    setTheme(next);
    setEktaBoardTheme(next);
  };

  const orderedOptions = useMemo(() => {
    if (!question) return [];
    if (scene.layout === 'D') {
      return stableShuffle(question.options, question.questionId);
    }
    return question.options;
  }, [question?.questionId, question?.options, scene.layout]);

  const handleCopyNotes = () => {
    const lines = [
      scene.title,
      ...(scene.notesContent?.points ||
        scene.sentences.map((s) => s.tokens.map((t) => t.text).join(' '))),
    ].join('\n');
    navigator.clipboard?.writeText(lines).catch(() => {});
    setCopiedNotes(true);
    setTimeout(() => setCopiedNotes(false), 1800);
  };

  // Compute exact pen tip coordinates along the active vector path
  const penTip = useMemo(() => {
    if (visibleStrokes.length === 0) return null;
    let remaining = Math.min(drawnLength, totalArcLength);
    for (const vp of visibleStrokes) {
      if (remaining <= vp.length) {
        return samplePointAlongPoints(vp.points, remaining / vp.length);
      }
      remaining -= vp.length;
    }
    const last = visibleStrokes[visibleStrokes.length - 1];
    return samplePointAlongPoints(last.points, 1);
  }, [visibleStrokes, drawnLength, totalArcLength]);

  const boardContainerClass = isPaper
    ? 'bg-[#FCFBF7] border-[#E7E0D3] text-[#1C1B1A] shadow-[0_14px_38px_rgba(0,0,0,0.28)]'
    : 'bg-[#091727] border-[#213654] text-[#F4F7FF] shadow-2xl';

  return (
    <div
      onClick={() => setShowTools((v) => !v)}
      className={`w-full h-full flex flex-col rounded-[24px] border transition-colors select-none relative overflow-hidden ${boardContainerClass} ${
        compact && !isFullscreen ? 'p-3' : 'p-4'
      }`}
      data-testid="ekta-classroom-board"
      data-layout={scene.layout}
      data-frozen={scene.isFrozen ? 'true' : 'false'}
    >
      {/* Floating Equal-Size Top-Right Circular Icons (Zero Button Bloat) */}
      <div
        className="absolute top-3 right-3 z-20 flex items-center gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        {scene.layout === 'notes' && (
          <button
            type="button"
            onClick={handleCopyNotes}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-transform active:scale-95 ${
              isPaper
                ? 'border-black/12 bg-white/95 text-slate-700 shadow-xs'
                : 'border-white/15 bg-white/10 text-white'
            }`}
            aria-label="Copy Notes"
          >
            {copiedNotes ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        )}
        {onToggleFullscreen && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-transform active:scale-95 ${
              isPaper
                ? 'border-black/12 bg-white/95 text-slate-700 shadow-xs'
                : 'border-white/15 bg-white/10 text-white'
            }`}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Full Screen Board'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (onToggleSpeaker) onToggleSpeaker();
            else if (onRepeatCue) onRepeatCue();
          }}
          className={`w-9 h-9 rounded-full border flex items-center justify-center transition-transform active:scale-95 ${
            isPaper
              ? 'border-black/12 bg-white/95 text-slate-700 shadow-xs'
              : 'border-white/15 bg-white/10 text-white'
          }`}
          aria-label={isSpeakerOn ? 'Speaker On' : 'Speaker Muted'}
        >
          {isSpeakerOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Subtle Left Status Badge Only When Paused / Mock */}
      {(scene.isFrozen || scene.isMock) && (
        <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-1.5 pointer-events-none">
          {scene.isFrozen && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 text-[10px] font-bold">
              PAUSED
            </span>
          )}
          {scene.isMock && (
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 text-[10px] font-bold">
              MOCK
            </span>
          )}
        </div>
      )}

      {/* Tap-Revealed Clean Equal Action Bar (Full width below top-right icon strip) */}
      {showTools && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`mt-10 mb-2 grid grid-cols-4 gap-2 p-1.5 rounded-xl border ${
            isPaper ? 'bg-[#F3EFE6] border-[#DFD7C6]' : 'bg-[#0E2036] border-[#243B5C]'
          }`}
        >
          <button
            type="button"
            onClick={onToggleFreeze}
            className="h-9 px-2.5 rounded-lg text-[11.5px] font-semibold bg-black/5 hover:bg-black/10 flex items-center justify-center gap-1.5 truncate"
          >
            {scene.isFrozen ? <Play className="w-3.5 h-3.5 shrink-0" /> : <Pause className="w-3.5 h-3.5 shrink-0" />}
            <span>{scene.isFrozen ? 'Live' : 'Pause'}</span>
          </button>
          <button
            type="button"
            onClick={onRequestHint}
            disabled={scene.isMock}
            className="h-9 px-2.5 rounded-lg text-[11.5px] font-semibold bg-black/5 hover:bg-black/10 disabled:opacity-40 flex items-center justify-center gap-1.5 truncate"
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Hint</span>
          </button>
          <button
            type="button"
            onClick={onRequestNotes}
            className="h-9 px-2.5 rounded-lg text-[11.5px] font-semibold bg-black/5 hover:bg-black/10 flex items-center justify-center gap-1.5 truncate"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>Notes</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="h-9 px-2.5 rounded-lg text-[11.5px] font-semibold bg-black/5 hover:bg-black/10 flex items-center justify-center gap-1.5 truncate"
          >
            {isPaper ? <Moon className="w-3.5 h-3.5 shrink-0" /> : <Sun className="w-3.5 h-3.5 shrink-0" />}
            <span>{isPaper ? 'Dark' : 'Paper'}</span>
          </button>
        </div>
      )}

      {/* Full-Canvas Real-Time Vector Stroke Drawing SVG */}
      <div className="flex-1 w-full min-h-[240px] flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 1000 580"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full block"
          role="img"
          aria-label="Ekta Maam Live Drawing Whiteboard"
        >
          <defs>
            <filter id="penShadow" x="-30%" y="-30%" width="180%" height="180%">
              <feDropShadow dx="2" dy="5" stdDeviation="4" floodColor="#18181B" floodOpacity="0.22" />
            </filter>
          </defs>

          {/* Subtle warm dot grid on paper theme */}
          {isPaper && (
            <>
              <defs>
                <pattern id="ektaGridDots" width="32" height="32" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1.1" fill="#E6E0D4" />
                </pattern>
              </defs>
              <rect width="1000" height="580" fill="url(#ektaGridDots)" opacity="0.55" />
            </>
          )}

          {/* Handwritten Idle Guide When Waiting for Gemini Live Speech */}
          {visibleStrokes.length === 0 && (() => {
            const idlePaths = compileHandwritingString({
              idPrefix: 'idle_guide',
              text: scene.isFrozen ? 'Paused...' : 'Speak or type...',
              x: 240,
              y: 280,
              scalePx: 54,
              maxX: 880,
              color: 'indigo',
              strokeWidth: 3.4,
            }).paths;
            return (
              <g opacity="0.45">
                {idlePaths.map((ip) => (
                  <path
                    key={ip.id}
                    d={ip.d}
                    fill="none"
                    stroke={palette[ip.color]}
                    strokeWidth={ip.strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </g>
            );
          })()}

          {/* Render every vector glyph / circle / underline / arrow / illustration stroke-by-stroke */}
          {(() => {
            let acc = 0;
            return visibleStrokes.map((vp) => {
              const startAt = acc;
              acc += vp.length;
              if (drawnLength <= startAt) return null;
              const drawnOnThis = Math.min(vp.length, drawnLength - startAt);
              const colorHex = palette[vp.color];

              if (vp.textFallback) {
                const clipRatio = drawnOnThis / vp.length;
                const clipW = Math.max(4, vp.length * clipRatio);
                const clipId = `clip_${vp.id}`;
                return (
                  <g key={vp.id}>
                    <defs>
                      <clipPath id={clipId}>
                        <rect x={vp.textFallback.x} y={vp.textFallback.y - vp.textFallback.size} width={clipW} height={vp.textFallback.size * 1.6} />
                      </clipPath>
                    </defs>
                    <text
                      x={vp.textFallback.x}
                      y={vp.textFallback.y}
                      fill={colorHex}
                      fontSize={vp.textFallback.size}
                      fontWeight="600"
                      clipPath={`url(#${clipId})`}
                    >
                      {vp.textFallback.text}
                    </text>
                  </g>
                );
              }

              return (
                <path
                  key={vp.id}
                  d={vp.d}
                  fill="none"
                  stroke={colorHex}
                  strokeWidth={vp.strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={vp.length}
                  strokeDashoffset={Math.max(0, vp.length - drawnOnThis)}
                />
              );
            });
          })()}

          {/* Realistic 3D-Shaded Tilted Purple Marker Stylus */}
          {penTip && (
            <g
              transform={`translate(${Math.min(940, Math.max(20, penTip.x))}, ${Math.min(
                530,
                Math.max(20, penTip.y)
              )})`}
              filter="url(#penShadow)"
            >
              <g transform="rotate(-34)">
                <polygon points="0,0 13,-5 13,5" fill="#18181B" />
                <polygon points="13,-5 24,-9 24,9 13,5" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1" />
                <rect x="24" y="-11" width="64" height="22" rx="4" fill="#5B4DF0" />
                <rect x="24" y="-11" width="64" height="7" rx="3" fill="#7C70FA" opacity="0.5" />
                <rect x="74" y="-11" width="16" height="22" rx="4" fill="#4338CA" />
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* Equal-Grid Answer Tiles ONLY when Question Active (Never Fat/Uneven Chips) */}
      {question && (
        <div className="mt-2 pt-2 border-t border-black/8 space-y-1.5" onClick={(e) => e.stopPropagation()}>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {orderedOptions.map((opt) => {
              const isSelected = question.selectedOptionId === opt.id;
              const showOutcome = !scene.isMock && isSelected && question.lastResult;
              const btnClass = showOutcome
                ? question.lastResult === 'correct'
                  ? 'bg-emerald-100 border-emerald-600 text-emerald-900'
                  : 'bg-rose-100 border-rose-500 text-rose-900'
                : isPaper
                  ? 'bg-white border-slate-300 text-slate-900 hover:bg-slate-50 shadow-xs'
                  : 'bg-[#10243E] border-[#2C466B] text-[#F4F7FF] hover:bg-[#163052]';

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={question.locked}
                  onClick={() => onSubmitAnswer(opt.id, opt.label)}
                  className={`h-11 px-3 rounded-xl border text-sm font-semibold truncate transition-all active:scale-95 ${btnClass}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {question.feedbackCaption && (
            <p
              className={`text-xs font-semibold text-center ${
                question.lastResult === 'correct'
                  ? 'text-emerald-700'
                  : question.lastResult === 'incorrect'
                    ? 'text-rose-600'
                    : 'text-amber-600'
              }`}
            >
              {question.feedbackCaption}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default EktaClassroomBoard;
