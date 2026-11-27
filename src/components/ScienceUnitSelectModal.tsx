import { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  CheckSquare,
  Play,
  Square,
  X,
} from 'lucide-react';
import { audio } from '../game/audio';
import {
  GRADE_7_SCIENCE_UNITS,
  type ScienceQuizProgressState,
} from '../game/science';

interface ScienceUnitSelectModalProps {
  initialSelectedIds: number[];
  progress: ScienceQuizProgressState;
  requirePlayAfterSave: boolean;
  onSave: (unitIds: number[]) => void;
  onStartAdventure: (unitIds: number[]) => void;
  onClose: () => void;
}

type PartFilter = 'all' | 'part1' | 'part2';

export function ScienceUnitSelectModal({
  initialSelectedIds,
  progress,
  requirePlayAfterSave,
  onSave,
  onStartAdventure,
  onClose,
}: ScienceUnitSelectModalProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    [...initialSelectedIds].sort((a, b) => a - b)
  );
  const [partFilter, setPartFilter] = useState<PartFilter>('all');

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const visibleUnits = useMemo(
    () =>
      GRADE_7_SCIENCE_UNITS.filter((unit) => {
        if (partFilter === 'part1') return unit.part === 1;
        if (partFilter === 'part2') return unit.part === 2;
        return true;
      }),
    [partFilter]
  );

  const toggleUnit = (unitId: number) => {
    audio.playClick();
    setSelectedIds((prev) => {
      if (prev.includes(unitId)) {
        return prev.filter((id) => id !== unitId);
      }
      return [...prev, unitId].sort((a, b) => a - b);
    });
  };

  const handleSelectAll = () => {
    audio.playClick();
    setSelectedIds(GRADE_7_SCIENCE_UNITS.map((u) => u.unitId));
  };

  const handleDeselectAll = () => {
    audio.playClick();
    setSelectedIds([]);
  };

  const totalSelectedQuestions = selectedIds.length * 35;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/88 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5">
      <div className="adventure-panel w-full max-w-5xl max-h-[94dvh] rounded-2xl flex flex-col overflow-hidden animate-pop-in">
        {/* Header */}
        <div className="adventure-header px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/45 text-amber-300 flex items-center justify-center shrink-0">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-2xl font-bold text-amber-300 truncate">
                7 ශ්‍රේණිය විද්‍යාව – ඒකක තෝරන්න
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 truncate">
                Grade 7 Science Textbook · Select units for Mystery Box (?) questions
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audio.playClick();
              onClose();
            }}
            aria-label="Close Science Unit Selection"
            className="w-10 h-10 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-white/15 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar: Part filter + Select All / Deselect All + Metadata Summary */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-950/45 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                ['all', 'All Units (1–19)'],
                ['part1', 'Part I (1–10)'],
                ['part2', 'Part II (11–19)'],
              ] as Array<[PartFilter, string]>
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  audio.playClick();
                  setPartFilter(tab);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  partFilter === tab
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-300 font-semibold font-mono-num mr-1">
              {selectedIds.length} / 19 ඒකක · {totalSelectedQuestions} ප්‍රශ්න
            </span>
            <button
              type="button"
              onClick={handleSelectAll}
              className="px-3 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>SELECT ALL</span>
            </button>
            <button
              type="button"
              onClick={handleDeselectAll}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
              <span>DESELECT ALL</span>
            </button>
          </div>
        </div>

        {/* Unit Grid */}
        <div className="p-3.5 sm:p-5 overflow-y-auto game-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 flex-1">
          {visibleUnits.map((unit) => {
            const isSelected = selectedSet.has(unit.unitId);
            const askedCount = progress.unitAskedCount[unit.unitId] ?? 0;

            return (
              <button
                key={unit.unitId}
                type="button"
                onClick={() => toggleUnit(unit.unitId)}
                className={`text-left rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 transition-colors cursor-pointer min-h-[108px] ${
                  isSelected
                    ? 'bg-emerald-950/60 border-emerald-400 text-white shadow-lg'
                    : 'bg-slate-800/75 hover:bg-slate-800 border-slate-700 text-slate-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="text-xs font-bold tracking-wide text-amber-300 font-mono-num">
                      ඒකකය {String(unit.unitId).padStart(2, '0')} · Unit {unit.unitId}
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-white mt-0.5 leading-snug">
                      {unit.unitTitle}
                    </h3>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide shrink-0 flex items-center gap-1 ${
                      isSelected
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-slate-900 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    <span>{isSelected ? 'SELECTED' : 'SELECT'}</span>
                  </span>
                </div>

                <div className="text-xs text-slate-300 flex items-center gap-2 font-mono-num">
                  <span>{unit.part === 1 ? 'Part I' : 'Part II'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{unit.questionCount} ප්‍රශ්න</span>
                  <span aria-hidden="true">·</span>
                  <span className={askedCount >= 35 ? 'text-emerald-300 font-semibold' : ''}>
                    {askedCount}/35 Asked
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 bg-slate-950/85 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-300">
            {selectedIds.length === 0 ? (
              <span className="text-amber-300 font-semibold">
                ක්‍රීඩාව ආරම්භ කිරීමට අවම වශයෙන් විද්‍යා ඒකක 1ක් තෝරන්න (Select at least 1 unit).
              </span>
            ) : (
              <span>
                Selected units run sequentially (35 questions per unit, no repeats until cycle ends).
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {!requirePlayAfterSave && (
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={() => {
                  audio.playClick();
                  onSave(selectedIds);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-45 disabled:cursor-not-allowed border border-slate-600 text-white font-bold text-xs sm:text-sm whitespace-nowrap cursor-pointer transition-colors"
              >
                Save Units
              </button>
            )}

            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => {
                audio.playClick();
                onStartAdventure(selectedIds);
              }}
              className="adventure-cta px-5 py-2.5 rounded-xl disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-display font-bold text-sm sm:text-base flex items-center gap-2 whitespace-nowrap cursor-pointer active:scale-95 transition-transform"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>START GAME</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
