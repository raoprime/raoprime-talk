import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { AssistantActionCard } from '../services/assistantActionEngine';
import BrandLogo from './BrandLogo';
import { ApprovedRoomOutlineIcon, OrigamiBirdSvg, RaoprimeFloatingInput, RaoprimeTopBar } from './RaoprimeDesignKit';

export interface AssistantBubbleMsg {
  id: string;
  isUser: boolean;
  text: string;
  cards?: AssistantActionCard[];
}

interface Props {
  messages: AssistantBubbleMsg[];
  onBack: () => void;
  onOpenSettings: () => void;
  onOpenTools: () => void;
  onStartVoice: () => void;
  onSend: (text: string) => void;
  onAction: (card: AssistantActionCard) => void;
}

export const ApprovedAssistantView: React.FC<Props> = ({
  messages,
  onBack,
  onOpenSettings,
  onOpenTools,
  onStartVoice,
  onSend,
  onAction,
}) => {
  const [input, setInput] = useState('');
  const [pendingConfirm, setPendingConfirm] = useState<AssistantActionCard | null>(null);

  const handleCard = (c: AssistantActionCard) => {
    if (c.requiresConfirmation) setPendingConfirm(c);
    else onAction(c);
  };

  return (
    <div
      className="flex flex-col h-full w-full overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 4% 6%, rgba(220,255,255,0.85), transparent 52%), radial-gradient(circle at 96% 18%, rgba(243,234,251,0.9), transparent 58%), linear-gradient(180deg, #F6F6FE 0%, #F4F4FD 45%, #FFFFFF 100%)',
      }}
    >
      <RaoprimeTopBar onOpenSettings={onOpenSettings} />

      <div className="relative h-[58px] flex items-center px-2 shrink-0">
        <OrigamiBirdSvg className="absolute right-3 top-0 w-[136px] h-[60px] pointer-events-none" />
        <button onClick={onBack} aria-label="Back" className="w-10 h-10 flex items-center justify-center rounded-full text-[#0B0E2B]">
          <ChevronLeft className="w-7 h-7" strokeWidth={1.8} />
        </button>
        <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#0B0E2B]">Assistant</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3">
        {messages.map((m) =>
          m.isUser ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[78%] rounded-[18px] bg-[#D8E5FE] text-[#0B0E2B] px-4 py-2.5 text-[15px] leading-[1.4]">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <BrandLogo size={28} className="mt-0.5" />
                <div className="max-w-[82%] rounded-[18px] bg-white border border-[#EAEFF8] shadow-[0_6px_20px_rgba(66,84,150,0.08)] px-4 py-3 text-[15px] leading-[1.45] text-[#0B0E2B]">
                  {m.text}
                </div>
              </div>
              {m.cards?.map((card) => (
                <div
                  key={card.id}
                  className="flex items-center rounded-[18px] bg-white border border-[#EAEFF8] shadow-[0_7px_22px_rgba(66,84,150,0.09)] px-3 py-2.5 gap-3"
                >
                  <span className="w-10 h-10 rounded-[12px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
                    <ApprovedRoomOutlineIcon iconKey={card.iconKey} className="w-5 h-5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-bold text-[#0B0E2B] truncate">{card.title}</div>
                    {card.subtitle && <div className="text-[12px] text-[#7D8597] truncate">{card.subtitle}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCard(card)}
                    className={`h-9 px-3.5 rounded-full text-[13px] font-semibold whitespace-nowrap transition-transform active:scale-95 ${
                      card.isPrimary
                        ? 'bg-[#0255FB] text-white'
                        : 'bg-white text-[#0255FB] border-[1.2px] border-[#0255FB]'
                    }`}
                  >
                    {card.buttonLabel}
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      <div className="px-4 py-2.5 shrink-0">
        <RaoprimeFloatingInput
          value={input}
          onChange={setInput}
          onPlusClick={onOpenTools}
          onMicClick={onStartVoice}
          onSubmit={() => {
            const q = input.trim();
            if (!q) return;
            setInput('');
            onSend(q);
          }}
        />
      </div>

      {pendingConfirm && (
        <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-5" onClick={() => setPendingConfirm(null)}>
          <div className="w-full max-w-xs bg-white rounded-[20px] p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-[17px] font-bold text-[#0B0E2B]">{pendingConfirm.title}</h3>
            <p className="text-[13.5px] text-[#4B5568] mt-1">
              {pendingConfirm.subtitle ? `${pendingConfirm.subtitle} — confirm to continue.` : 'Confirm this action to continue.'}
            </p>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setPendingConfirm(null)} className="px-3.5 py-2 text-[14px] text-[#4B5568] font-medium">Cancel</button>
              <button
                onClick={() => { const c = pendingConfirm; setPendingConfirm(null); onAction(c); }}
                className="px-4 py-2 rounded-full bg-[#0255FB] text-white text-[14px] font-semibold"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
