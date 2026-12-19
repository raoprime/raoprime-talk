import React, { useMemo } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { AiGroup, Persona } from '../types';
import { ApprovedRoom, getGroupsForRoom, getPersonasForRoom } from '../services/roomCatalog';
import { ApprovedRoomOutlineIcon, OrigamiBirdSvg, RaoprimeTopBar } from './RaoprimeDesignKit';

interface Props {
  room: ApprovedRoom;
  allPersonas: Persona[];
  groups: AiGroup[];
  onClose: () => void;
  onOpenSettings: () => void;
  onOpenPersona: (p: Persona) => void;
  onOpenGroup: (g: AiGroup) => void;
  onCreateGroup: () => void;
}

const getInitials = (name: string): string => {
  const clean = name.replace(/\([^)]*\)/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (!parts.length) return 'AI';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const TINTS: [string, string][] = [
  ['#E7F5F2', '#0E6F5E'],
  ['#EDEAFE', '#4F46B5'],
  ['#E8F1FE', '#1D5BC8'],
  ['#FDF0E6', '#9A4E1C'],
  ['#EAF3FD', '#2563A6'],
];

const tintForId = (id: string): [string, string] => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return TINTS[Math.abs(h) % TINTS.length];
};

/**
 * PAGES 03, 18 & 93 — Approved Direct Room Model List.
 * Immediately displays EVERY assigned AI model in one scrollable list.
 * One tap opens conversation directly. Zero orbit picker, zero Choose button, zero preselection.
 */
export const ApprovedRoomView: React.FC<Props> = ({
  room,
  allPersonas,
  groups,
  onClose,
  onOpenSettings,
  onOpenPersona,
  onOpenGroup,
  onCreateGroup,
}) => {
  const roomPersonas = useMemo(() => getPersonasForRoom(room, allPersonas), [room, allPersonas]);
  const roomGroups = useMemo(() => getGroupsForRoom(room, groups, allPersonas), [room, groups, allPersonas]);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-white">
      <RaoprimeTopBar onOpenSettings={onOpenSettings} />

      {/* Soft lavender/ice-blue banner header matching Page 03 & Page 18 */}
      <div
        className="relative flex items-center justify-between h-[64px] px-5 pr-2.5 shrink-0 overflow-hidden"
        style={{
          background: 'linear-gradient(90deg, #F6F5FE 0%, #ECEBFE 55%, #E6F0FE 100%)',
        }}
      >
        <OrigamiBirdSvg className="absolute right-11 top-1/2 -translate-y-1/2 w-[108px] h-[50px] pointer-events-none" />
        <h2 className="relative z-10 text-[21px] font-bold tracking-[-0.02em] text-[#0B0E2B] truncate pr-2">
          {room.title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${room.title}`}
          className="relative z-10 w-10 h-10 flex items-center justify-center rounded-full text-[#0B0E2B] hover:bg-black/5 shrink-0"
        >
          <X className="w-6 h-6" strokeWidth={1.85} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pb-7">
        <div className="px-5 pt-4 pb-1.5 text-[14.5px] font-semibold text-[#4B5568]">
          All models
        </div>

        {roomPersonas.length === 0 ? (
          <div className="px-5 py-4 text-[14px] text-[#7D8597]">
            No AI models are assigned to this room yet.
          </div>
        ) : (
          <div className="flex flex-col">
            {roomPersonas.map((p, idx) => {
              const [bg, fg] = tintForId(p.id);
              return (
                <React.Fragment key={p.id}>
                  <button
                    type="button"
                    onClick={() => onOpenPersona(p)}
                    className="flex items-center w-full px-5 py-3 text-left hover:bg-[#0255FB]/[0.04] active:bg-[#0255FB]/[0.08] transition-colors"
                  >
                    {p.avatar ? (
                      <img
                        src={p.avatar}
                        alt={p.name}
                        className="w-11 h-11 rounded-full object-cover shrink-0"
                        style={{ backgroundColor: bg }}
                      />
                    ) : (
                      <span
                        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 text-[14px] font-bold"
                        style={{ backgroundColor: bg, color: fg }}
                      >
                        {getInitials(p.name)}
                      </span>
                    )}
                    <div className="ml-3.5 flex-1 min-w-0">
                      <div className="text-[16px] font-bold tracking-[-0.01em] text-[#0B0E2B] truncate">
                        {p.name}
                      </div>
                      <div className="text-[13.5px] leading-[1.3] text-[#4B5568] line-clamp-2">
                        {p.role}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#7D8597] shrink-0 ml-2" strokeWidth={1.8} />
                  </button>
                  {idx < roomPersonas.length - 1 && (
                    <div className="h-[0.7px] bg-[#E6E9F2] ml-[78px] mr-5" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between px-5 pt-6 pb-2">
          <h3 className="text-[18px] font-bold tracking-[-0.015em] text-[#0B0E2B]">My groups</h3>
          <button
            type="button"
            onClick={onCreateGroup}
            className="text-[14px] font-semibold text-[#0255FB] hover:opacity-80"
          >
            + Create group
          </button>
        </div>

        {roomGroups.length === 0 ? (
          <div className="flex items-center w-full px-5 py-2.5 text-left">
            <span className="w-10 h-10 rounded-[12px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
              <ApprovedRoomOutlineIcon iconKey="group" className="w-[22px] h-[22px]" />
            </span>
            <span className="ml-3.5 flex-1 text-[15px] font-medium text-[#4B5568]">
              No groups yet
            </span>
          </div>
        ) : (
          roomGroups.map((g, idx) => (
            <React.Fragment key={g.id}>
              <button
                type="button"
                onClick={() => onOpenGroup(g)}
                className="flex items-center w-full px-5 py-2.5 text-left hover:bg-[#0255FB]/[0.04]"
              >
                <span className="w-10 h-10 rounded-[12px] bg-[#E7F3FE] text-[#0255FB] flex items-center justify-center shrink-0">
                  <ApprovedRoomOutlineIcon iconKey="group" className="w-[22px] h-[22px]" />
                </span>
                <span className="ml-3.5 flex-1 text-[15.5px] font-semibold text-[#0B0E2B] truncate">
                  {g.name}
                </span>
                <ChevronRight className="w-5 h-5 text-[#7D8597] shrink-0" strokeWidth={1.8} />
              </button>
              {idx < roomGroups.length - 1 && (
                <div className="h-[0.7px] bg-[#E6E9F2] ml-[74px] mr-5" />
              )}
            </React.Fragment>
          ))
        )}
      </div>
    </div>
  );
};
