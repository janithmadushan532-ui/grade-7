import { useState } from 'react';
import {
  CheckCircle2,
  Feather,
  HelpCircle,
  Magnet,
  Shield,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import { audio } from '../game/audio';
import { powerLabel } from '../game/engine';
import type { ScienceMCQ } from '../game/science';
import type { PowerType } from '../game/types';

interface QuizModalProps {
  question: ScienceMCQ;
  unitPosition: number;
  unitTotal: number;
  activeUnitOrdinal: number;
  totalSelectedUnits: number;
  cycleNumber: number;
  transitionNotice: string | null;
  onComplete: (correct: boolean, awardedPower: PowerType | null) => void;
}

const POWER_POOL: PowerType[] = ['superJump', 'flying', 'shield', 'magnet'];

function PowerBadge({ power }: { power: PowerType }) {
  const map: Record<PowerType, { desc: string; color: string; Icon: typeof Zap }> = {
    superJump: {
      desc: 'ඉහළ පැනීමේ බලය (12s) – උස් වේදිකා පහසුවෙන් තරණය කරන්න!',
      color: 'from-emerald-500 to-green-700',
      Icon: Zap,
    },
    flying: {
      desc: 'පියාසර පියාපත් බලය (10s) – අහසේ පාවී ගමන් කරන්න!',
      color: 'from-sky-500 to-blue-700',
      Icon: Feather,
    },
    shield: {
      desc: 'ආරක්ෂක පලිහ – සතුරු හා බාධක ගැටීමකින් ආරක්ෂාව ලැබේ!',
      color: 'from-cyan-500 to-teal-700',
      Icon: Shield,
    },
    magnet: {
      desc: 'චුම්බක බලය (14s) – අසල ඇති කාසි සහ මැණික් ස්වයංක්‍රීයව ඇද ගනී!',
      color: 'from-fuchsia-500 to-purple-700',
      Icon: Magnet,
    },
  };
  const info = map[power];
  const Icon = info.Icon;

  return (
    <div
      className={`mt-3 rounded-xl bg-gradient-to-r ${info.color} p-3 flex items-center gap-3 shadow-lg animate-pop-in`}
    >
      <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-white/85">
          Power-Up Unlocked
        </div>
        <div className="font-display text-lg font-bold text-white leading-tight">
          {powerLabel(power)}
        </div>
        <div className="text-xs text-white/95 mt-0.5">{info.desc}</div>
      </div>
    </div>
  );
}

export function QuizModal({
  question,
  unitPosition,
  unitTotal,
  activeUnitOrdinal,
  totalSelectedUnits,
  cycleNumber,
  transitionNotice,
  onComplete,
}: QuizModalProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [awardedPower, setAwardedPower] = useState<PowerType | null>(null);

  const isAnswered = selected !== null;
  const isCorrect = selected === question.correctAnswer;

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelected(idx);
    if (idx === question.correctAnswer) {
      const randomPower =
        POWER_POOL[Math.floor(Math.random() * POWER_POOL.length)];
      setAwardedPower(randomPower);
      audio.playQuizCorrect();
    } else {
      setAwardedPower(null);
      audio.playQuizWrong();
    }
  };

  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/86 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5">
      <div className="adventure-panel w-full max-w-3xl rounded-2xl overflow-hidden animate-pop-in max-h-[94dvh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-slate-950 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-950/20 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-xl font-bold leading-tight font-mono-num">
                UNIT {question.unitId} – QUESTION {unitPosition} / {unitTotal}
              </h2>
              <p className="text-xs font-semibold text-amber-950/90 mt-0.5 truncate">
                ඒකකය {question.unitId}: {question.unitTitle} · {question.lesson}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[11px] font-bold text-amber-950/90 font-mono-num">
              Unit {activeUnitOrdinal}/{totalSelectedUnits} · Cycle {cycleNumber}
            </div>
            <div className="text-[11px] font-bold text-amber-950">
              Win a Power-Up
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto game-scroll space-y-4">
          {transitionNotice && (
            <div className="rounded-xl bg-amber-500/15 border border-amber-400/45 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-200">
              {transitionNotice}
            </div>
          )}

          <p className="font-display text-base sm:text-xl font-semibold text-white leading-relaxed">
            {question.question}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {question.options.map((choice, idx) => {
              let btnStyle =
                'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-100 hover:border-amber-400/60';
              if (isAnswered) {
                if (idx === question.correctAnswer) {
                  btnStyle =
                    'bg-emerald-900/75 border-emerald-400 text-emerald-100';
                } else if (idx === selected) {
                  btnStyle = 'bg-rose-900/75 border-rose-400 text-rose-100';
                } else {
                  btnStyle = 'bg-slate-800/50 border-slate-800 text-slate-400';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelect(idx)}
                  className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border-2 text-left flex items-center gap-3 transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-slate-950/50 font-mono-num text-xs font-bold flex items-center justify-center shrink-0">
                    {letters[idx]}
                  </span>
                  <span className="text-sm sm:text-base font-semibold leading-snug flex-1">
                    {choice}
                  </span>
                  {isAnswered && idx === question.correctAnswer && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                  {isAnswered &&
                    idx === selected &&
                    idx !== question.correctAnswer && (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              className={`rounded-xl p-3.5 border animate-pop-in ${
                isCorrect
                  ? 'bg-emerald-950/60 border-emerald-500/50'
                  : 'bg-rose-950/60 border-rose-500/50'
              }`}
            >
              <div className="flex items-start gap-2 font-display font-bold text-sm sm:text-base">
                {isCorrect ? (
                  <>
                    <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-emerald-300">
                      නිවැරදි පිළිතුරකි! ඔබට Power-Up එකක් හිමි විය!
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    <span className="text-rose-300">
                      වැරදි පිළිතුරකි (Power-Up හිමි නොවේ) — නිවැරදි පිළිතුර{' '}
                      {letters[question.correctAnswer]}:{' '}
                      {question.options[question.correctAnswer]}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
                {question.explanation}
              </p>

              {isCorrect && awardedPower && <PowerBadge power={awardedPower} />}
            </div>
          )}
        </div>

        {/* Footer */}
        {isAnswered && (
          <div className="px-4 sm:px-6 py-3 bg-slate-950/75 border-t border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={() => onComplete(isCorrect, isCorrect ? awardedPower : null)}
              className="adventure-cta px-6 py-2.5 rounded-xl text-slate-950 font-display font-bold text-sm sm:text-base active:scale-95 transition-transform cursor-pointer"
            >
              Continue Adventure
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
