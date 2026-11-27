import { SCIENCE_BANK_PART_1 } from './bankPart1';
import { SCIENCE_BANK_PART_2 } from './bankPart2';
import { SCIENCE_BANK_PART_2B } from './bankPart2b';
import { SCIENCE_BANK_PART_3 } from './bankPart3';
import { SCIENCE_BANK_PART_3B } from './bankPart3b';
import { SCIENCE_BANK_PART_4 } from './bankPart4';
import type { ScienceMCQ } from './types';
import { GRADE_7_SCIENCE_UNITS, getUnitMeta } from './units';

export type { ScienceMCQ, ScienceQuizProgressState, ScienceUnitMeta } from './types';
export { GRADE_7_SCIENCE_UNITS, getUnitMeta };

export const GRADE_7_SCIENCE_BANK: ScienceMCQ[] = [
  ...SCIENCE_BANK_PART_1,
  ...SCIENCE_BANK_PART_2,
  ...SCIENCE_BANK_PART_2B,
  ...SCIENCE_BANK_PART_3,
  ...SCIENCE_BANK_PART_3B,
  ...SCIENCE_BANK_PART_4,
];

export const SCIENCE_QUESTION_MAP: Record<string, ScienceMCQ> = Object.fromEntries(
  GRADE_7_SCIENCE_BANK.map((q) => [q.questionId, q])
);

export function getQuestionsByUnit(unitId: number): ScienceMCQ[] {
  return GRADE_7_SCIENCE_BANK.filter((q) => q.unitId === unitId);
}

export function getQuestionById(questionId: string): ScienceMCQ | undefined {
  return SCIENCE_QUESTION_MAP[questionId];
}
