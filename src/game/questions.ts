import {
  GRADE_7_SCIENCE_BANK,
  GRADE_7_SCIENCE_UNITS,
  getQuestionById,
  getQuestionsByUnit,
  getUnitMeta,
  type ScienceMCQ,
  type ScienceQuizProgressState,
} from './science';

export const QUESTIONS_PER_UNIT = 35;

export function shuffleQuestionIds(ids: string[]): string[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function sanitizeUnitIds(unitIds: number[]): number[] {
  const validSet = new Set(GRADE_7_SCIENCE_UNITS.map((u) => u.unitId));
  const unique = Array.from(new Set(unitIds.filter((id) => validSet.has(id))));
  unique.sort((a, b) => a - b);
  return unique;
}

function buildShuffledQueueForUnit(unitId: number): string[] {
  return shuffleQuestionIds(getQuestionsByUnit(unitId).map((q) => q.questionId));
}

export function createInitialScienceQuizState(): ScienceQuizProgressState {
  return {
    selectedUnitIds: [],
    currentUnitIndex: 0,
    unitQueues: {},
    unitAskedCount: {},
    askedQuestionIds: [],
    completedUnitsInCycle: [],
    cycleNumber: 1,
    correctCount: 0,
    wrongCount: 0,
  };
}

export function normalizeScienceQuizState(
  raw?: Partial<ScienceQuizProgressState> | null
): ScienceQuizProgressState {
  const base = createInitialScienceQuizState();
  if (!raw || typeof raw !== 'object') return base;

  const selectedUnitIds = sanitizeUnitIds(
    Array.isArray(raw.selectedUnitIds) ? raw.selectedUnitIds : []
  );

  const unitQueues: Record<number, string[]> = {};
  const unitAskedCount: Record<number, number> = {};
  const validQIds = new Set(GRADE_7_SCIENCE_BANK.map((q) => q.questionId));

  if (raw.unitQueues && typeof raw.unitQueues === 'object') {
    for (const [k, list] of Object.entries(raw.unitQueues)) {
      const uid = Number(k);
      if (Array.isArray(list)) {
        unitQueues[uid] = list.filter((id) => typeof id === 'string' && validQIds.has(id));
      }
    }
  }

  if (raw.unitAskedCount && typeof raw.unitAskedCount === 'object') {
    for (const [k, count] of Object.entries(raw.unitAskedCount)) {
      const uid = Number(k);
      if (typeof count === 'number' && Number.isFinite(count)) {
        unitAskedCount[uid] = Math.max(0, Math.min(QUESTIONS_PER_UNIT, Math.floor(count)));
      }
    }
  }

  for (const uid of selectedUnitIds) {
    const asked = unitAskedCount[uid] ?? 0;
    unitAskedCount[uid] = asked;
    if (!unitQueues[uid]) {
      unitQueues[uid] = asked >= QUESTIONS_PER_UNIT ? [] : buildShuffledQueueForUnit(uid);
    }
  }

  const completedUnitsInCycle = Array.isArray(raw.completedUnitsInCycle)
    ? Array.from(
        new Set(
          raw.completedUnitsInCycle.filter(
            (id) =>
              selectedUnitIds.includes(id) &&
              (unitAskedCount[id] ?? 0) >= QUESTIONS_PER_UNIT
          )
        )
      )
    : [];

  let currentUnitIndex =
    typeof raw.currentUnitIndex === 'number' && Number.isFinite(raw.currentUnitIndex)
      ? Math.max(0, Math.floor(raw.currentUnitIndex))
      : 0;
  if (selectedUnitIds.length === 0 || currentUnitIndex >= selectedUnitIds.length) {
    currentUnitIndex = 0;
  }

  return {
    selectedUnitIds,
    currentUnitIndex,
    unitQueues,
    unitAskedCount,
    askedQuestionIds: Array.isArray(raw.askedQuestionIds)
      ? raw.askedQuestionIds.filter((id) => typeof id === 'string' && validQIds.has(id))
      : [],
    completedUnitsInCycle,
    cycleNumber:
      typeof raw.cycleNumber === 'number' && raw.cycleNumber >= 1
        ? Math.floor(raw.cycleNumber)
        : 1,
    correctCount:
      typeof raw.correctCount === 'number' && raw.correctCount >= 0
        ? Math.floor(raw.correctCount)
        : 0,
    wrongCount:
      typeof raw.wrongCount === 'number' && raw.wrongCount >= 0
        ? Math.floor(raw.wrongCount)
        : 0,
  };
}

export function applySelectedScienceUnits(
  state: ScienceQuizProgressState,
  nextUnitIdsInput: number[]
): ScienceQuizProgressState {
  const nextUnitIds = sanitizeUnitIds(nextUnitIdsInput);
  const previousActiveUnitId = state.selectedUnitIds[state.currentUnitIndex];

  const nextQueues: Record<number, string[]> = { ...state.unitQueues };
  const nextAskedCount: Record<number, number> = { ...state.unitAskedCount };

  for (const uid of nextUnitIds) {
    const existingAsked = nextAskedCount[uid] ?? 0;
    const existingQueue = nextQueues[uid];
    if (!existingQueue || (existingQueue.length === 0 && existingAsked < QUESTIONS_PER_UNIT)) {
      nextQueues[uid] = buildShuffledQueueForUnit(uid);
      nextAskedCount[uid] = 0;
    } else if (nextAskedCount[uid] === undefined) {
      nextAskedCount[uid] = 0;
    }
  }

  const nextCompleted = nextUnitIds.filter(
    (uid) =>
      state.completedUnitsInCycle.includes(uid) ||
      ((nextAskedCount[uid] ?? 0) >= QUESTIONS_PER_UNIT && (nextQueues[uid]?.length ?? 0) === 0)
  );

  let nextUnitIndex = 0;
  if (nextUnitIds.length > 0) {
    const prevIdxInNext =
      previousActiveUnitId !== undefined ? nextUnitIds.indexOf(previousActiveUnitId) : -1;
    if (prevIdxInNext >= 0 && !nextCompleted.includes(previousActiveUnitId)) {
      nextUnitIndex = prevIdxInNext;
    } else {
      const firstIncompleteIdx = nextUnitIds.findIndex((uid) => !nextCompleted.includes(uid));
      nextUnitIndex = firstIncompleteIdx >= 0 ? firstIncompleteIdx : 0;
    }
  }

  return {
    ...state,
    selectedUnitIds: nextUnitIds,
    currentUnitIndex: nextUnitIndex,
    unitQueues: nextQueues,
    unitAskedCount: nextAskedCount,
    completedUnitsInCycle: nextCompleted,
  };
}

export interface ScienceHudProgress {
  unitId: number;
  unitTitle: string;
  askedInUnit: number;
  totalInUnit: number;
  activeOrdinal: number;
  totalSelected: number;
  cycleNumber: number;
}

export function getScienceHudProgress(
  state: ScienceQuizProgressState
): ScienceHudProgress | null {
  if (state.selectedUnitIds.length === 0) return null;
  const safeIdx =
    state.currentUnitIndex >= 0 && state.currentUnitIndex < state.selectedUnitIds.length
      ? state.currentUnitIndex
      : 0;
  const unitId = state.selectedUnitIds[safeIdx];
  const meta = getUnitMeta(unitId);
  const askedInUnit = Math.min(QUESTIONS_PER_UNIT, state.unitAskedCount[unitId] ?? 0);

  return {
    unitId,
    unitTitle: meta?.unitTitle ?? `ඒකකය ${unitId}`,
    askedInUnit,
    totalInUnit: QUESTIONS_PER_UNIT,
    activeOrdinal: safeIdx + 1,
    totalSelected: state.selectedUnitIds.length,
    cycleNumber: state.cycleNumber,
  };
}

export interface DrawnScienceQuestion {
  question: ScienceMCQ;
  nextState: ScienceQuizProgressState;
  unitPosition: number;
  unitTotal: number;
  activeUnitOrdinal: number;
  totalSelectedUnits: number;
  cycleNumber: number;
  transitionNotice: string | null;
}

export function drawScienceMysteryQuestion(
  rawState: ScienceQuizProgressState
): DrawnScienceQuestion {
  let working = normalizeScienceQuizState(rawState);

  if (working.selectedUnitIds.length === 0) {
    working = applySelectedScienceUnits(working, [1]);
  }

  const selected = working.selectedUnitIds;
  let transitionNotice: string | null = null;
  const unitQueues = { ...working.unitQueues };
  const unitAskedCount = { ...working.unitAskedCount };
  let completedUnits = [...working.completedUnitsInCycle];
  let cycleNumber = working.cycleNumber;
  let currentUnitIndex =
    working.currentUnitIndex >= 0 && working.currentUnitIndex < selected.length
      ? working.currentUnitIndex
      : 0;

  // Check if current unit is already exhausted or all selected units in this cycle are done
  const findNextIncompleteIdx = (startIdx: number): number => {
    for (let offset = 0; offset < selected.length; offset++) {
      const idx = (startIdx + offset) % selected.length;
      const uid = selected[idx];
      if (!completedUnits.includes(uid) && (unitQueues[uid]?.length ?? 0) > 0) {
        return idx;
      }
    }
    return -1;
  };

  let activeIdx = findNextIncompleteIdx(currentUnitIndex);

  if (activeIdx === -1) {
    // Full selected-units cycle completed — reshuffle all selected units and begin next cycle
    cycleNumber += 1;
    completedUnits = [];
    for (const uid of selected) {
      unitQueues[uid] = buildShuffledQueueForUnit(uid);
      unitAskedCount[uid] = 0;
    }
    currentUnitIndex = 0;
    activeIdx = 0;
    const firstUnitMeta = getUnitMeta(selected[0]);
    transitionNotice = `තෝරාගත් සියලුම ඒකකවල ප්‍රශ්න සම්පූර්ණයි! නව ප්‍රශ්න වටය (වටය ${cycleNumber}) – ඒකකය ${selected[0]}: ${firstUnitMeta?.unitTitle ?? ''} ආරම්භ වේ.`;
  } else if (
    (unitAskedCount[selected[activeIdx]] ?? 0) === 0 &&
    completedUnits.length > 0
  ) {
    const unitMeta = getUnitMeta(selected[activeIdx]);
    transitionNotice = `පෙර ඒකකයේ ප්‍රශ්න 35 සම්පූර්ණයි! දැන් ඒකකය ${selected[activeIdx]}: ${unitMeta?.unitTitle ?? ''} ආරම්භ වේ.`;
  }

  const activeUnitId = selected[activeIdx];
  const queue = [...(unitQueues[activeUnitId] ?? buildShuffledQueueForUnit(activeUnitId))];
  const nextQuestionId = queue.shift();
  const fallbackPool = getQuestionsByUnit(activeUnitId);
  const question =
    (nextQuestionId ? getQuestionById(nextQuestionId) : undefined) ??
    fallbackPool[0] ??
    GRADE_7_SCIENCE_BANK[0];

  const askedBefore = unitAskedCount[activeUnitId] ?? 0;
  const unitPosition = Math.min(QUESTIONS_PER_UNIT, askedBefore + 1);
  unitQueues[activeUnitId] = queue;
  unitAskedCount[activeUnitId] = unitPosition;

  let nextUnitIndex = activeIdx;
  if (queue.length === 0 || unitPosition >= QUESTIONS_PER_UNIT) {
    if (!completedUnits.includes(activeUnitId)) {
      completedUnits.push(activeUnitId);
    }
    const nextIncomplete = findNextIncompleteIdx((activeIdx + 1) % selected.length);
    if (nextIncomplete !== -1) {
      nextUnitIndex = nextIncomplete;
    } else {
      nextUnitIndex = 0;
    }
  }

  const askedQuestionIds = working.askedQuestionIds.includes(question.questionId)
    ? working.askedQuestionIds
    : [...working.askedQuestionIds, question.questionId];

  const nextState: ScienceQuizProgressState = {
    ...working,
    currentUnitIndex: nextUnitIndex,
    unitQueues,
    unitAskedCount,
    askedQuestionIds,
    completedUnitsInCycle: completedUnits,
    cycleNumber,
  };

  return {
    question,
    nextState,
    unitPosition,
    unitTotal: QUESTIONS_PER_UNIT,
    activeUnitOrdinal: activeIdx + 1,
    totalSelectedUnits: selected.length,
    cycleNumber,
    transitionNotice,
  };
}
