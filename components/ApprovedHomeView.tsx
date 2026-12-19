import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { AiGroup } from '../types';
import { APPROVED_ROOMS, ApprovedRoom } from '../services/roomCatalog';
import { ApprovedRoomOutlineIcon, OrigamiBirdSvg, RaoprimeFloatingInput, RaoprimeTopBar } from './RaoprimeDesignKit';

interface Props {
  groups: AiGroup[];
  onOpenSettings: () => void;
  onOpenAssistant: (query?: string, startVoice?: boolean) => void;
  onOpenTools: () => void;
  onOpenRoom: (room: ApprovedRoom) => void;
  onOpenGroup: (group: AiGroup) => void;
  onOpenCreateGroup: () => void;
}

export const ApprovedHomeView: React.FC<Props> = ({
  groups,
  onOpenSettings,
  onOpenAssistant,
  onOpenTools,
  onOpenRoom,
  onOpenGroup,
  onOpenCreateGroup,
}) => {
  const [draft, setDraft] = useState('');
  return (
    <div
      className="flex flex-col h-full w-full overflow-hidden relative"
      style={{
        background:
          'radial-gradient(circle at 4% 6%, rgba(222,255,248,0.85), transparent 52%), radial-gradient(circle at 96% 22%, rgba(243,234,253,0.9), transparent 60%), radial-gradient(circle at 50% 24%, rgba(220,235,255,0.42), transparent 58%), #FFFFFF',
      }}
    >
      <RaoprimeTopBar onOpenSettings={onOpenSettings} />
      <div className="flex-1 overflow-y-auto pb-6">
        <div className="relative px-5 pt-3 pb-3">
          <OrigamiBirdSvg className="absolute right-4 bottom-[-12px] w-[144px] h-[90px] pointer-events-none" />
          <h1 className="relative z-10 text-[31px] leading-[1.12] font-bold tracking-[-0.025em] text-[#0B0E2B] pr-20">
            What do you need<br />help with?
          </h1>
        </div>

        <div className="px-[18px] py-1.5 relative z-10">
          <RaoprimeFloatingInput
            value={draft}
            onChange={setDraft}
            readOnlyOnClick={() => onOpenAssistant(draft.trim() || undefined)}
            onPlusClick={onOpenTools}
            onMicClick={() => onOpenAssistant(undefined, true)}
            onSubmit={() => {
              const q = draft.trim();
              setDraft('');
              onOpenAssistant(q || undefined);
            }}
          />
        </div>

        <div className="flex items-center justify-between px-5 pt-5 pb-2">
          <h2 className="text-[18px] font-bold tracking-[-0.015em] text-[#0B0E2B]">Rooms</h2>
          <button
            type="button"
            onClick={onOpenCreateGroup}
            className="text-[14px] font-semibold text-[#0255FB] hover:opacity-80"
          >
            + Create group
          </button>
        </div>

        <div className="flex flex-col">
          {APPROVED_ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => onOpenRoom(room)}
              className="flex items-center w-full px-5 py-2 text-left hover:bg-[#0255FB]/[0.04] active:bg-[#0255FB]/[0.08] transition-colors"
            >
              <span className="w-10 h-10 rounded-[12px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
                <ApprovedRoomOutlineIcon iconKey={room.iconKey} className="w-[21px] h-[21px]" />
              </span>
              <span className="ml-3.5 flex-1 text-[15.5px] font-semibold tracking-[-0.01em] text-[#0B0E2B] truncate">
                {room.title}
              </span>
              <ChevronRight className="w-5 h-5 text-[#7D8597] shrink-0" strokeWidth={1.8} />
            </button>
          ))}
        </div>

        <div className="px-5 pt-5 pb-2">
          <h2 className="text-[18px] font-bold tracking-[-0.015em] text-[#0B0E2B]">My groups</h2>
        </div>

        {groups.length === 0 ? (
          <button
            type="button"
            onClick={onOpenCreateGroup}
            className="flex items-center w-full px-5 py-2 text-left hover:bg-[#0255FB]/[0.04]"
          >
            <span className="w-10 h-10 rounded-[12px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
              <ApprovedRoomOutlineIcon iconKey="group" className="w-[22px] h-[22px]" />
            </span>
            <div className="ml-3.5 flex-1 min-w-0">
              <div className="text-[15px] font-medium text-[#0B0E2B]">No groups yet</div>
              <div className="text-[12.5px] text-[#7D8597]">Tap to create a group with AI experts</div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#7D8597] shrink-0" strokeWidth={1.8} />
          </button>
        ) : (
          groups.map((grp) => (
            <button
              key={grp.id}
              type="button"
              onClick={() => onOpenGroup(grp)}
              className="flex items-center w-full px-5 py-2 text-left hover:bg-[#0255FB]/[0.04]"
            >
              <span className="w-10 h-10 rounded-[12px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
                <ApprovedRoomOutlineIcon iconKey="group" className="w-[22px] h-[22px]" />
              </span>
              <span className="ml-3.5 flex-1 text-[15.5px] font-semibold text-[#0B0E2B] truncate">{grp.name}</span>
              <ChevronRight className="w-5 h-5 text-[#7D8597] shrink-0" strokeWidth={1.8} />
            </button>
          ))
        )}
      </div>
    </div>
  );
};
