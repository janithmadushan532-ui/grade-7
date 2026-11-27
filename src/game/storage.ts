import type {
  AchievementDef,
  CharacterId,
  GameSettings,
  SaveData,
  WorldId,
} from './types';
import {
  createInitialScienceQuizState,
  normalizeScienceQuizState,
} from './questions';

const STORAGE_KEY = 'jungle_quest_lost_kingdom_v1';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_adventure',
    title: 'First Adventure',
    description: 'Complete Level 1-1 in Green Jungle.',
    rewardText: '+1 Explorer Star Badge',
    icon: 'compass',
  },
  {
    id: 'treasure_hunter',
    title: 'Treasure Hunter',
    description: 'Collect 100 total coins across your journeys.',
    rewardText: 'Golden Coin Crest',
    icon: 'gem',
  },
  {
    id: 'mystery_master',
    title: 'Mystery Box Master',
    description: 'Answer 5 Mystery Box questions correctly.',
    rewardText: 'Scholarly Torch Emblem',
    icon: 'box',
  },
  {
    id: 'jungle_explorer',
    title: 'Jungle Explorer',
    description: 'Conquer World 1 and unlock the Ancient Temple.',
    rewardText: 'Temple Key Medallion',
    icon: 'map',
  },
  {
    id: 'boss_slayer',
    title: 'Guardian Challenger',
    description: 'Defeat your first World Boss encounter.',
    rewardText: 'Heroic Shield Seal',
    icon: 'sword',
  },
  {
    id: 'star_collector',
    title: 'Star Collector',
    description: 'Earn 30 adventure stars across all levels.',
    rewardText: 'Celestial Compass',
    icon: 'star',
  },
  {
    id: 'world_champion',
    title: 'World Champion',
    description: 'Defeat the Magic Forest Boss and restore the Lost Kingdom.',
    rewardText: 'Crown of the Lost Kingdom',
    icon: 'crown',
  },
];

export const DEFAULT_SETTINGS: GameSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.45,
  sfxVolume: 0.75,
  controlSensitivity: 1.0,
  fullscreen: false,
};

export function createInitialSaveData(): SaveData {
  return {
    unlockedWorld: 1,
    unlockedLevel: 1,
    selectedCharacter: 'kai',
    levels: {},
    totalCoinsCollected: 0,
    totalGemsCollected: 0,
    totalCorrectQuizzes: 0,
    totalQuestionsAnswered: 0,
    bossesDefeated: [],
    achievements: [],
    questionDeckOrder: [],
    questionDeckIndex: 0,
    scienceQuiz: createInitialScienceQuizState(),
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSaveData();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = createInitialSaveData();
    return {
      ...base,
      ...parsed,
      unlockedLevel: Math.max(1, Math.min(180, parsed.unlockedLevel || 1)),
      settings: {
        ...base.settings,
        ...(parsed.settings || {}),
      },
      levels: parsed.levels || {},
      bossesDefeated: parsed.bossesDefeated || [],
      achievements: parsed.achievements || [],
      questionDeckOrder:
        parsed.questionDeckOrder && parsed.questionDeckOrder.length > 0
          ? parsed.questionDeckOrder
          : base.questionDeckOrder,
      scienceQuiz: normalizeScienceQuizState(parsed.scienceQuiz),
    };
  } catch {
    return createInitialSaveData();
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetSaveData(): SaveData {
  const fresh = createInitialSaveData();
  persistSaveData(fresh);
  return fresh;
}

export function getTotalStars(data: SaveData): number {
  return Object.values(data.levels).reduce((acc, lvl) => acc + (lvl.stars || 0), 0);
}

export function evaluateAchievements(data: SaveData): string[] {
  const newlyUnlocked: string[] = [];
  const grant = (id: string, condition: boolean) => {
    if (condition && !data.achievements.includes(id)) {
      data.achievements.push(id);
      newlyUnlocked.push(id);
    }
  };

  grant('first_adventure', Boolean(data.levels[1]?.completed));
  grant('treasure_hunter', data.totalCoinsCollected >= 100);
  grant('mystery_master', data.totalCorrectQuizzes >= 5);
  grant('jungle_explorer', data.unlockedWorld >= 2);
  grant('boss_slayer', data.bossesDefeated.length >= 1);
  grant('star_collector', getTotalStars(data) >= 30);
  grant('world_champion', data.bossesDefeated.includes(6 as WorldId));

  return newlyUnlocked;
}

export function setSelectedCharacter(
  data: SaveData,
  charId: CharacterId
): SaveData {
  const updated = { ...data, selectedCharacter: charId };
  persistSaveData(updated);
  return updated;
}
