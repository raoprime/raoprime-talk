import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

export interface LiveBoardSlide {
  topLabel?: string;
  sentenceParts: Array<{ text: string; highlight?: 'blue' | 'emerald' }>;
  changes?: Array<{ from: string; to: string; tone: 'blue' | 'emerald' }>;
  answerLabel?: string;
  answerParts?: Array<{ text: string; highlight?: 'blue' | 'emerald' }>;
  hint?: string;
  quiz?: {
    prompt: string;
    options: string[];
    correct: string;
    successCaption: string;
    retryCaption: string;
  };
  caption: string;
}

export interface LiveBoardLesson {
  id: string;
  title: string;
  slides: LiveBoardSlide[];
}

export const EKTA_LIVE_LESSONS: LiveBoardLesson[] = [
  {
    id: 'direct_indirect',
    title: 'Direct → Indirect Speech',
    slides: [
      {
        topLabel: 'DIRECT SPEECH',
        sentenceParts: [
          { text: 'Monika said, “' },
          { text: 'I', highlight: 'blue' },
          { text: ' ' },
          { text: 'am writing', highlight: 'emerald' },
          { text: ' a novel.”' },
        ],
        hint: 'Quotation marks show Monika’s exact words.',
        caption: 'Monika said, “I am writing a novel.” ये मोनिका के अपने शब्द हैं।',
      },
      {
        topLabel: 'DIRECT SPEECH',
        sentenceParts: [
          { text: 'Monika said, “' },
          { text: 'I', highlight: 'blue' },
          { text: ' ' },
          { text: 'am writing', highlight: 'emerald' },
          { text: ' a novel.”' },
        ],
        changes: [{ from: 'I', to: 'she', tone: 'blue' }],
        hint: 'Who is speaking? Monika. We are reporting her words.',
        caption: 'यहाँ “I” कौन है? मोनिका। इसलिए हम उसकी बात बताते समय “she” लिखेंगे।',
      },
      {
        topLabel: 'DIRECT SPEECH',
        sentenceParts: [
          { text: 'Monika said, “' },
          { text: 'I', highlight: 'blue' },
          { text: ' ' },
          { text: 'am writing', highlight: 'emerald' },
          { text: ' a novel.”' },
        ],
        changes: [
          { from: 'I', to: 'she', tone: 'blue' },
          { from: 'am', to: 'was', tone: 'emerald' },
        ],
        hint: 'Present continuous → Past continuous. Keep the -ing form of the verb.',
        caption: 'यहाँ “said” past में है। इस example में “am writing” बदलकर “was writing” हो जाएगा।',
      },
      {
        topLabel: 'DIRECT SPEECH',
        sentenceParts: [
          { text: 'Monika said, “' },
          { text: 'I', highlight: 'blue' },
          { text: ' ' },
          { text: 'am writing', highlight: 'emerald' },
          { text: ' a novel.”' },
        ],
        changes: [
          { from: 'I', to: 'she', tone: 'blue' },
          { from: 'am', to: 'was', tone: 'emerald' },
        ],
        answerLabel: 'INDIRECT SPEECH',
        answerParts: [
          { text: 'Monika said that ' },
          { text: 'she', highlight: 'blue' },
          { text: ' ' },
          { text: 'was writing', highlight: 'emerald' },
          { text: ' a novel.' },
        ],
        caption: 'अब पूरा जवाब सुनो। Monika said that she was writing a novel.',
      },
      {
        topLabel: 'YOUR TURN',
        sentenceParts: [{ text: 'Riya said, “I am reading.”' }],
        quiz: {
          prompt: 'Riya said that she ___ reading.',
          options: ['is', 'was'],
          correct: 'was',
          successCaption: 'बिल्कुल सही! Riya said that she was reading.',
          retryCaption: 'याद करो, पिछले example में “am” का past form क्या था? फिर से चुनो।',
        },
        hint: 'Use the same tense change as before.',
        caption: 'अब तुम्हारी बारी। वही tense change लगाओ। खाली जगह में “is” आएगा या “was”?',
      },
    ],
  },
  {
    id: 'do_does',
    title: 'Simple Present: Do vs Does',
    slides: [
      {
        topLabel: 'POSITIVE',
        sentenceParts: [
          { text: 'She ', highlight: 'blue' },
          { text: 'goes', highlight: 'emerald' },
          { text: ' to college.' },
        ],
        hint: 'With he / she / it, the verb takes -s / -es.',
        caption: '“She goes to college.” यहाँ subject “She” है, इसलिए go में “-es” लगा।',
      },
      {
        topLabel: 'NEGATIVE RULE',
        sentenceParts: [
          { text: 'She ', highlight: 'blue' },
          { text: 'does not go', highlight: 'emerald' },
          { text: ' to college.' },
        ],
        changes: [
          { from: 'goes', to: 'does not go', tone: 'emerald' },
        ],
        hint: 'Does carries the -es, so the main verb returns to base form (go).',
        caption: '“does” आते ही main verb अपनी base form “go” में लौट आती है — “does not goes” कभी नहीं लिखते।',
      },
      {
        topLabel: 'YOUR TURN',
        sentenceParts: [{ text: 'He plays cricket.' }],
        quiz: {
          prompt: 'He does not ___ cricket.',
          options: ['plays', 'play'],
          correct: 'play',
          successCaption: 'बहुत बढ़िया! He does not play cricket.',
          retryCaption: 'ध्यान दो, “does” पहले ही लग चुका है — base form चुनो।',
        },
        hint: 'Never add -s after does.',
        caption: 'अब तुम बताओ: “He does not ___ cricket.” में “plays” आएगा या “play”?',
      },
    ],
  },
  {
    id: 'active_passive',
    title: 'Active → Passive Voice',
    slides: [
      {
        topLabel: 'ACTIVE VOICE',
        sentenceParts: [
          { text: 'Aarav ', highlight: 'blue' },
          { text: 'writes', highlight: 'emerald' },
          { text: ' a letter.' },
        ],
        hint: 'Subject (Aarav) does the action on the object (a letter).',
        caption: 'Active voice में काम करने वाला (Aarav) सबसे आगे होता है।',
      },
      {
        topLabel: 'TRANSFORMATION',
        sentenceParts: [
          { text: 'Aarav ', highlight: 'blue' },
          { text: 'writes', highlight: 'emerald' },
          { text: ' a letter.' },
        ],
        changes: [
          { from: 'a letter', to: 'subject', tone: 'blue' },
          { from: 'writes', to: 'is written', tone: 'emerald' },
        ],
        answerLabel: 'PASSIVE VOICE',
        answerParts: [
          { text: 'A letter ', highlight: 'blue' },
          { text: 'is written', highlight: 'emerald' },
          { text: ' by Aarav.' },
        ],
        caption: 'Object आगे आता है और verb हमेशा be + V3 (is written) बनती है।',
      },
      {
        topLabel: 'YOUR TURN',
        sentenceParts: [{ text: 'She cleans the room.' }],
        quiz: {
          prompt: 'The room ___ cleaned by her.',
          options: ['is', 'are'],
          correct: 'is',
          successCaption: 'बिल्कुल सही! The room is cleaned by her.',
          retryCaption: '“The room” singular है — इसलिए “is” या “are” में से सही चुनो।',
        },
        hint: 'Match be-verb with the new singular subject.',
        caption: 'अब तुम try करो: “The room ___ cleaned by her.”',
      },
    ],
  },
];

interface EktaLiveBoardProps {
  compact?: boolean;
  onCaptionChange?: (caption: string, statusLabel: string) => void;
}

const EktaLiveBoard: React.FC<EktaLiveBoardProps> = ({
  compact = false,
  onCaptionChange,
}) => {
  const [lessonIdx, setLessonIdx] = useState(0);
  const lesson = EKTA_LIVE_LESSONS[lessonIdx] || EKTA_LIVE_LESSONS[0];
  const [slideIdx, setSlideIdx] = useState(() => Math.min(3, lesson.slides.length - 1));
  const [playing, setPlaying] = useState(false);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [statusLabel, setStatusLabel] = useState('Preview');

  const timerRef = useRef<number | null>(null);
  const tokenRef = useRef(0);

  const slide = lesson.slides[slideIdx] || lesson.slides[0];
  const isLastSlide = slideIdx >= lesson.slides.length - 1;

  const stopPlayback = () => {
    tokenRef.current += 1;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPlaying(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
  };

  useEffect(() => {
    return () => stopPlayback();
  }, []);

  useEffect(() => {
    if (onCaptionChange) {
      const cap =
        quizState === 'correct' && slide.quiz
          ? slide.quiz.successCaption
          : quizState === 'wrong' && slide.quiz
          ? slide.quiz.retryCaption
          : slide.caption;
      onCaptionChange(cap, statusLabel);
    }
  }, [slideIdx, lessonIdx, quizState, statusLabel, onCaptionChange, slide]);

  const selectLesson = (idx: number) => {
    stopPlayback();
    const nextLesson = EKTA_LIVE_LESSONS[idx] || EKTA_LIVE_LESSONS[0];
    setLessonIdx(idx);
    setSlideIdx(0);
    setPickedOption(null);
    setQuizState('idle');
    setStatusLabel('Preview');
    void nextLesson;
  };

  const runSlideAudio = (targetIdx: number) => {
    stopPlayback();
    const target = lesson.slides[targetIdx];
    if (!target) return;
    setSlideIdx(targetIdx);
    setPickedOption(null);
    setQuizState('idle');
    setPlaying(true);

    const runToken = tokenRef.current;

    const advance = () => {
      if (runToken !== tokenRef.current) return;
      if (targetIdx >= lesson.slides.length - 1) {
        setPlaying(false);
        setStatusLabel('Your turn');
        return;
      }
      timerRef.current = window.setTimeout(() => {
        runSlideAudio(targetIdx + 1);
      }, 550);
    };

    const scheduleFallbackTimer = () => {
      if (runToken !== tokenRef.current) return;
      setStatusLabel('Timed captions');
      timerRef.current = window.setTimeout(advance, 5500);
    };

    if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
      const utter = new SpeechSynthesisUtterance(target.caption);
      utter.lang = 'hi-IN';
      utter.rate = 0.94;
      utter.onstart = () => {
        if (runToken !== tokenRef.current) return;
        if (timerRef.current) clearTimeout(timerRef.current);
        setStatusLabel('Playing');
        timerRef.current = window.setTimeout(advance, 18000);
      };
      utter.onend = advance;
      utter.onerror = () => {
        utter.onend = null;
        scheduleFallbackTimer();
      };
      timerRef.current = window.setTimeout(() => {
        if (runToken !== tokenRef.current) return;
        try { window.speechSynthesis.cancel(); } catch {}
        scheduleFallbackTimer();
      }, 2800);
      try {
        window.speechSynthesis.speak(utter);
      } catch {
        scheduleFallbackTimer();
      }
    } else {
      scheduleFallbackTimer();
    }
  };

  const handleMove = (delta: number) => {
    stopPlayback();
    const next = Math.max(0, Math.min(lesson.slides.length - 1, slideIdx + delta));
    setSlideIdx(next);
    setPickedOption(null);
    setQuizState('idle');
    setStatusLabel(next === lesson.slides.length - 1 ? 'Your turn' : 'Preview');
  };

  const handlePickOption = (opt: string) => {
    if (!slide.quiz) return;
    stopPlayback();
    setPickedOption(opt);
    if (opt === slide.quiz.correct) {
      setQuizState('correct');
      setStatusLabel('Correct');
    } else {
      setQuizState('wrong');
      setStatusLabel('Try again');
    }
  };

  const renderSpanParts = (parts: LiveBoardSlide['sentenceParts']) =>
    parts.map((part, i) => {
      if (part.highlight === 'blue') {
        return (
          <span
            key={i}
            className="rounded px-1 py-0.5 font-semibold bg-[#183965] text-[#93c5ff]"
          >
            {part.text}
          </span>
        );
      }
      if (part.highlight === 'emerald') {
        return (
          <span
            key={i}
            className="rounded px-1 py-0.5 font-semibold bg-[#0c3b34] text-[#63e4c4]"
          >
            {part.text}
          </span>
        );
      }
      return <React.Fragment key={i}>{part.text}</React.Fragment>;
    });

  return (
    <div className="w-full space-y-2.5 text-left" data-testid="ekta-live-board">
      {/* Topic Selector Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
        {EKTA_LIVE_LESSONS.map((item, idx) => {
          const active = idx === lessonIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectLesson(idx)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-colors ${
                active
                  ? 'bg-[#162d53] text-white border-[#346abe]'
                  : 'bg-[#0b1220] text-[#98a8bd] border-[#303745] hover:text-white'
              }`}
            >
              {item.title}
            </button>
          );
        })}
      </div>

      {/* Header Row */}
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-display text-[19px] sm:text-[22px] font-bold text-[#f5f8ff] tracking-tight leading-tight">
          {lesson.title}
        </h3>
        <span className="text-[11.5px] font-mono-tabular text-[#9aacbf] shrink-0">
          Step {slideIdx + 1} / {lesson.slides.length}
        </span>
      </div>

      {/* Board Card */}
      <div
        className={`rounded-[20px] border border-[#2b405f] bg-gradient-to-br from-[#121f35] to-[#0c1320] ${
          compact ? 'p-3.5 space-y-2.5 min-h-[175px]' : 'p-4 space-y-3.5 min-h-[225px]'
        } flex flex-col justify-center`}
      >
        {slide.topLabel && (
          <div>
            <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#9cbfff] uppercase mb-1">
              {slide.topLabel}
            </span>
            <p className={`${compact ? 'text-[16.5px]' : 'text-[18.5px]'} font-semibold text-[#f5f8ff] leading-[1.45]`}>
              {renderSpanParts(slide.sentenceParts)}
            </p>
          </div>
        )}

        {slide.changes && slide.changes.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 py-2 border-y border-[#273445] text-[14px]">
            {slide.changes.map((ch, idx) => (
              <span
                key={idx}
                className={`inline-flex items-center gap-1.5 ${
                  idx > 0 ? 'pl-3 border-l border-[#354355]' : ''
                }`}
              >
                <span
                  className={`rounded px-1.5 py-0.5 font-semibold ${
                    ch.tone === 'blue'
                      ? 'bg-[#183965] text-[#93c5ff]'
                      : 'bg-[#0c3b34] text-[#63e4c4]'
                  }`}
                >
                  {ch.from}
                </span>
                <span className="text-[#758da9]">→</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-semibold ${
                    ch.tone === 'blue'
                      ? 'bg-[#183965] text-[#93c5ff]'
                      : 'bg-[#0c3b34] text-[#63e4c4]'
                  }`}
                >
                  {ch.to}
                </span>
              </span>
            ))}
          </div>
        )}

        {slide.answerParts && (
          <div>
            <span className="block text-[10.5px] font-bold tracking-[0.14em] text-[#64d9bf] uppercase mb-1">
              {slide.answerLabel || 'ANSWER'}
            </span>
            <p className={`${compact ? 'text-[16.5px]' : 'text-[18.5px]'} font-semibold text-[#f5f8ff] leading-[1.45]`}>
              {renderSpanParts(slide.answerParts)}
            </p>
          </div>
        )}

        {slide.quiz && (
          <div className="space-y-2.5">
            <p className="text-[16px] font-semibold text-[#f5f8ff]">{slide.quiz.prompt}</p>
            <div className="grid grid-cols-2 gap-2">
              {slide.quiz.options.map((opt) => {
                const picked = pickedOption === opt;
                const isCorrect = opt === slide.quiz!.correct;
                const btnStyle =
                  picked && quizState === 'correct'
                    ? 'border-[#5be1be] bg-[#113932] text-white'
                    : picked && quizState === 'wrong'
                    ? 'border-[#ffab94] bg-[#46281e] text-white'
                    : 'border-[#304059] bg-[#101c2e] text-white hover:bg-[#162740]';
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={quizState === 'correct'}
                    onClick={() => handlePickOption(opt)}
                    className={`min-h-[42px] rounded-xl border font-semibold text-[15px] transition-all ios-press ${btnStyle} ${
                      quizState === 'correct' && !isCorrect ? 'opacity-45' : ''
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {slide.hint && (
          <p className="text-[13.5px] text-[#afc1d6] leading-relaxed">
            {quizState === 'correct' && slide.quiz
              ? slide.quiz.successCaption
              : slide.hint}
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={slideIdx === 0}
          onClick={() => handleMove(-1)}
          className="h-10 px-3 rounded-xl border border-[#304059] bg-[#101c2e] text-white disabled:opacity-35 flex items-center justify-center ios-press"
          aria-label="Previous step"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            if (playing) {
              stopPlayback();
              setStatusLabel('Paused');
            } else {
              runSlideAudio(isLastSlide ? 0 : slideIdx);
            }
          }}
          className="flex-1 h-10 rounded-xl bg-[#c4ddff] hover:bg-[#d5e7ff] text-[#071831] font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 ios-press"
        >
          {playing ? (
            <>
              <Pause className="w-4 h-4 fill-current" />
              <span>Pause</span>
            </>
          ) : isLastSlide ? (
            <>
              <RotateCcw className="w-4 h-4" />
              <span>Replay lesson</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Play lesson</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={isLastSlide}
          onClick={() => handleMove(1)}
          className="h-10 px-3 rounded-xl border border-[#304059] bg-[#101c2e] text-white disabled:opacity-35 flex items-center justify-center ios-press"
          aria-label="Next step"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default EktaLiveBoard;
