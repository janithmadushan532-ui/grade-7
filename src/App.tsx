import { useCallback, useEffect, useState } from 'react';
import { AchievementsModal } from './components/AchievementsModal';
import { CharacterSelectModal } from './components/CharacterSelectModal';
import { GameCanvas } from './components/GameCanvas';
import { HowToPlayModal } from './components/HowToPlayModal';
import { LevelResultModal } from './components/LevelResultModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { MainMenu } from './components/MainMenu';
import { PauseModal } from './components/PauseModal';
import { QuizModal } from './components/QuizModal';
import { RotateNotice } from './components/RotateNotice';
import { ScienceUnitSelectModal } from './components/ScienceUnitSelectModal';
import { SettingsModal } from './components/SettingsModal';
import { WorldSelectModal } from './components/WorldSelectModal';
import { audio } from './game/audio';
import {
  enterLandscapeFullscreen,
  isMobileOrTouchViewport,
} from './game/fullscreen';
import { getLevelByGlobalIndex } from './game/levels';
import {
  applySelectedScienceUnits,
  drawScienceMysteryQuestion,
  getScienceHudProgress,
  type DrawnScienceQuestion,
} from './game/questions';
import {
  evaluateAchievements,
  loadSaveData,
  persistSaveData,
  resetSaveData,
  setSelectedCharacter,
} from './game/storage';
import type {
  CharacterId,
  GameSettings,
  LevelResult,
  ModalType,
  PowerType,
  SaveData,
  ScreenState,
  WorldId,
} from './game/types';

export default function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<ScreenState>('MENU');
  const [activeModal, setActiveModal] = useState<ModalType>('none');
  const [browseWorld, setBrowseWorld] = useState<WorldId>(() => saveData.unlockedWorld);
  const [currentLevelIdx, setCurrentLevelIdx] = useState<number>(1);
  const [runId, setRunId] = useState<number>(1);
  const [isPortraitBlocked, setIsPortraitBlocked] = useState<boolean>(false);
  const [pendingStartLevel, setPendingStartLevel] = useState<number | null>(null);

  const [activeQuiz, setActiveQuiz] = useState<DrawnScienceQuestion | null>(null);
  const [quizReward, setQuizReward] = useState<{
    key: number;
    correct: boolean;
    power: PowerType | null;
  } | null>(null);
  const [lastResult, setLastResult] = useState<LevelResult | null>(null);

  // Sync audio settings on mount & updates
  useEffect(() => {
    audio.applySettings(saveData.settings);
  }, [saveData.settings]);

  // Unlock Web Audio on first gesture & keep menu/world music aligned
  useEffect(() => {
    const onFirstGesture = () => {
      audio.unlock();
      if (saveData.settings.musicEnabled) {
        if (screen === 'MENU') {
          audio.startMusic('menu');
        } else {
          const lvl = getLevelByGlobalIndex(currentLevelIdx);
          audio.startMusic(lvl.worldId);
        }
      }
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
    window.addEventListener('pointerdown', onFirstGesture);
    window.addEventListener('keydown', onFirstGesture);
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, []);

  const startLevel = useCallback((globalIndex: number) => {
    const level = getLevelByGlobalIndex(globalIndex);
    setCurrentLevelIdx(level.globalIndex);
    setRunId((r) => r + 1);
    setActiveModal('none');
    setActiveQuiz(null);
    setLastResult(null);
    setScreen('PLAYING');
    audio.startMusic(level.worldId);
  }, []);

  const launchAdventureLevel = useCallback(
    (globalIndex: number) => {
      if (saveData.scienceQuiz.selectedUnitIds.length === 0) {
        setPendingStartLevel(globalIndex);
        setActiveModal('scienceSelect');
        return;
      }
      if (isMobileOrTouchViewport()) {
        void enterLandscapeFullscreen();
      }
      startLevel(globalIndex);
    },
    [saveData.scienceQuiz.selectedUnitIds.length, startLevel]
  );

  const handlePlayContinue = useCallback(() => {
    launchAdventureLevel(saveData.unlockedLevel);
  }, [launchAdventureLevel, saveData.unlockedLevel]);

  const handleSaveScienceUnits = useCallback((unitIds: number[]) => {
    setSaveData((prev) => {
      const updated: SaveData = {
        ...prev,
        scienceQuiz: applySelectedScienceUnits(prev.scienceQuiz, unitIds),
      };
      persistSaveData(updated);
      return updated;
    });
    setPendingStartLevel(null);
    setActiveModal('none');
  }, []);

  const handleStartFromScienceModal = useCallback(
    (unitIds: number[]) => {
      if (unitIds.length === 0) return;
      const targetLevel = pendingStartLevel ?? saveData.unlockedLevel;
      setSaveData((prev) => {
        const updated: SaveData = {
          ...prev,
          scienceQuiz: applySelectedScienceUnits(prev.scienceQuiz, unitIds),
        };
        persistSaveData(updated);
        return updated;
      });
      setPendingStartLevel(null);
      if (isMobileOrTouchViewport()) {
        void enterLandscapeFullscreen();
      }
      startLevel(targetLevel);
    },
    [pendingStartLevel, saveData.unlockedLevel, startLevel]
  );

  const handleReturnToMenu = useCallback(() => {
    setActiveQuiz(null);
    setLastResult(null);
    setPendingStartLevel(null);
    setActiveModal('none');
    setScreen('MENU');
    audio.startMusic('menu');
  }, []);

  const handleMysteryBoxTrigger = useCallback(() => {
    setSaveData((prev) => {
      const drawn = drawScienceMysteryQuestion(prev.scienceQuiz);
      const updated: SaveData = {
        ...prev,
        scienceQuiz: drawn.nextState,
      };
      persistSaveData(updated);
      setActiveQuiz(drawn);
      setScreen('QUIZ');
      return updated;
    });
  }, []);

  const handleQuizComplete = useCallback(
    (correct: boolean, awardedPower: PowerType | null) => {
      setSaveData((prev) => {
        const updated: SaveData = {
          ...prev,
          totalQuestionsAnswered: prev.totalQuestionsAnswered + 1,
          totalCorrectQuizzes: prev.totalCorrectQuizzes + (correct ? 1 : 0),
          scienceQuiz: {
            ...prev.scienceQuiz,
            correctCount: prev.scienceQuiz.correctCount + (correct ? 1 : 0),
            wrongCount: prev.scienceQuiz.wrongCount + (correct ? 0 : 1),
          },
          achievements: [...prev.achievements],
        };
        evaluateAchievements(updated);
        persistSaveData(updated);
        return updated;
      });
      setActiveQuiz(null);
      setScreen('PLAYING');
      if (isMobileOrTouchViewport()) {
        void enterLandscapeFullscreen();
      }
      setQuizReward({
        key: Date.now() + Math.random(),
        correct,
        power: correct ? awardedPower : null,
      });
    },
    []
  );

  const handleLevelEnd = useCallback((result: LevelResult) => {
    let unlockedAch: string[] = [];
    setSaveData((prev) => {
      const existing = prev.levels[result.globalIndex];
      const nextLevels = { ...prev.levels };
      let nextUnlockedLevel = prev.unlockedLevel;
      let nextUnlockedWorld = prev.unlockedWorld;
      const nextBosses = [...prev.bossesDefeated];

      if (result.victory) {
        nextLevels[result.globalIndex] = {
          completed: true,
          stars: Math.max(existing?.stars || 0, result.stars),
          bestScore: Math.max(existing?.bestScore || 0, result.score),
          bestCoins: Math.max(existing?.bestCoins || 0, result.coins),
        };
        if (result.globalIndex >= nextUnlockedLevel && result.globalIndex < 180) {
          nextUnlockedLevel = result.globalIndex + 1;
        }
        const nextWorldCandidate = Math.min(
          6,
          Math.ceil(nextUnlockedLevel / 30)
        ) as WorldId;
        if (nextWorldCandidate > nextUnlockedWorld) {
          nextUnlockedWorld = nextWorldCandidate;
        }
        if (result.levelIndex === 30 && !nextBosses.includes(result.worldId)) {
          nextBosses.push(result.worldId);
        }
      }

      const updated: SaveData = {
        ...prev,
        unlockedLevel: nextUnlockedLevel,
        unlockedWorld: nextUnlockedWorld,
        levels: nextLevels,
        totalCoinsCollected: prev.totalCoinsCollected + result.coins,
        totalGemsCollected: prev.totalGemsCollected + result.gems,
        bossesDefeated: nextBosses,
        achievements: [...prev.achievements],
      };

      unlockedAch = evaluateAchievements(updated);
      persistSaveData(updated);
      return updated;
    });

    setLastResult({
      ...result,
      newAchievements: unlockedAch,
    });
    setScreen('RESULT');
  }, []);

  const handleUpdateSettings = useCallback((nextSettings: GameSettings) => {
    setSaveData((prev) => {
      const updated = { ...prev, settings: nextSettings };
      persistSaveData(updated);
      return updated;
    });
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = resetSaveData();
    setSaveData(fresh);
    setBrowseWorld(1);
    setCurrentLevelIdx(1);
    setPendingStartLevel(null);
    setActiveModal('none');
    setScreen('MENU');
  }, []);

  const handleSelectCharacter = useCallback((charId: CharacterId) => {
    setSaveData((prev) => setSelectedCharacter(prev, charId));
  }, []);

  const handlePortraitBlockChange = useCallback((blocked: boolean) => {
    setIsPortraitBlocked(blocked);
  }, []);

  const activeLevel = getLevelByGlobalIndex(currentLevelIdx);
  const scienceHud = getScienceHudProgress(saveData.scienceQuiz);

  return (
    <div className="relative w-screen h-[100dvh] bg-slate-950 overflow-hidden">
      {screen === 'MENU' ? (
        <MainMenu
          saveData={saveData}
          onPlayContinue={handlePlayContinue}
          onOpenModal={(m) => {
            if (m === 'levelSelect') {
              setBrowseWorld(saveData.unlockedWorld);
            }
            if (m === 'scienceSelect') {
              setPendingStartLevel(null);
            }
            setActiveModal(m);
          }}
        />
      ) : (
        <GameCanvas
          key={`${activeLevel.globalIndex}_${runId}`}
          level={activeLevel}
          charId={saveData.selectedCharacter}
          sensitivity={saveData.settings.controlSensitivity}
          paused={screen !== 'PLAYING' || activeModal !== 'none' || isPortraitBlocked}
          quizReward={quizReward}
          scienceHud={scienceHud}
          onPause={() => {
            if (screen === 'PLAYING') {
              audio.playClick();
              setScreen('PAUSED');
            } else if (screen === 'PAUSED' && activeModal === 'none') {
              audio.playClick();
              if (isMobileOrTouchViewport()) {
                void enterLandscapeFullscreen();
              }
              setScreen('PLAYING');
            }
          }}
          onMysteryBoxTrigger={handleMysteryBoxTrigger}
          onLevelEnd={handleLevelEnd}
        />
      )}

      {/* Pause Modal */}
      {screen === 'PAUSED' && activeModal === 'none' && (
        <PauseModal
          levelLabel={`World ${activeLevel.worldId}-${activeLevel.levelIndex} · ${activeLevel.name}`}
          onResume={() => {
            if (isMobileOrTouchViewport()) {
              void enterLandscapeFullscreen();
            }
            setScreen('PLAYING');
          }}
          onRestart={() => startLevel(activeLevel.globalIndex)}
          onOpenSettings={() => setActiveModal('settings')}
          onMainMenu={handleReturnToMenu}
        />
      )}

      {/* Mystery Quiz Modal */}
      {screen === 'QUIZ' && activeQuiz && (
        <QuizModal
          question={activeQuiz.question}
          unitPosition={activeQuiz.unitPosition}
          unitTotal={activeQuiz.unitTotal}
          activeUnitOrdinal={activeQuiz.activeUnitOrdinal}
          totalSelectedUnits={activeQuiz.totalSelectedUnits}
          cycleNumber={activeQuiz.cycleNumber}
          transitionNotice={activeQuiz.transitionNotice}
          onComplete={handleQuizComplete}
        />
      )}

      {/* Level Victory / Defeat Modal */}
      {screen === 'RESULT' && lastResult && (
        <LevelResultModal
          result={lastResult}
          hasNextLevel={lastResult.globalIndex < 180}
          onNextLevel={() => startLevel(lastResult.globalIndex + 1)}
          onReplay={() => startLevel(lastResult.globalIndex)}
          onMainMenu={handleReturnToMenu}
        />
      )}

      {/* Menu Sub-Screens */}
      {activeModal === 'scienceSelect' && (
        <ScienceUnitSelectModal
          initialSelectedIds={saveData.scienceQuiz.selectedUnitIds}
          progress={saveData.scienceQuiz}
          requirePlayAfterSave={pendingStartLevel !== null}
          onSave={handleSaveScienceUnits}
          onStartAdventure={handleStartFromScienceModal}
          onClose={() => {
            setPendingStartLevel(null);
            setActiveModal('none');
          }}
        />
      )}

      {activeModal === 'worldSelect' && (
        <WorldSelectModal
          saveData={saveData}
          onSelectWorld={(worldId) => {
            setBrowseWorld(worldId);
            setActiveModal('levelSelect');
          }}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'levelSelect' && (
        <LevelSelectModal
          saveData={saveData}
          selectedWorld={browseWorld}
          onChangeWorld={setBrowseWorld}
          onPlayLevel={launchAdventureLevel}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'characterSelect' && (
        <CharacterSelectModal
          selectedId={saveData.selectedCharacter}
          onSelect={handleSelectCharacter}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          settings={saveData.settings}
          onUpdate={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'howToPlay' && (
        <HowToPlayModal onClose={() => setActiveModal('none')} />
      )}

      {activeModal === 'achievements' && (
        <AchievementsModal
          saveData={saveData}
          onClose={() => setActiveModal('none')}
        />
      )}

      {/* Portrait Mobile Orientation Lock Overlay */}
      <RotateNotice onPortraitBlockChange={handlePortraitBlockChange} />
    </div>
  );
}
