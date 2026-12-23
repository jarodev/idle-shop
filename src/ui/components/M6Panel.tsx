import { ACHIEVEMENTS, QUESTS } from '../../game/content';
import {
  achievementProgress,
  isAchievementComplete,
  isQuestComplete,
  questProgress,
  tutorialProgress,
  tutorialStep,
} from '../../game/engine';
import { formatMoney, formatNumber } from '../../game/format';
import type {
  AchievementId,
  GameState,
  M6SettingId,
  QuestId,
} from '../../game/types';
import { CollapsiblePanel, PanelSummaryItem } from './CollapsiblePanel';

interface M6PanelProps {
  state: GameState;
  onClaimQuest: (questId: QuestId) => void;
  onClaimAchievement: (achievementId: AchievementId) => void;
  onDismissTutorial: () => void;
  onSetSetting: (setting: M6SettingId, enabled: boolean) => void;
}

export function M6Panel({
  state,
  onClaimQuest,
  onClaimAchievement,
  onDismissTutorial,
  onSetSetting,
}: M6PanelProps) {
  const currentTutorial = tutorialStep(state);
  const tutorialPercent = Math.round(tutorialProgress(state) * 100);
  const completedQuests = QUESTS.filter(
    (quest) => state.m6.claimedQuests[quest.id],
  ).length;
  const completedAchievements = ACHIEVEMENTS.filter(
    (achievement) => state.m6.claimedAchievements[achievement.id],
  ).length;

  return (
    <CollapsiblePanel
      id="m6-heading"
      title="🎯 Quests & Erfolge"
      subtitle="Einstiegshilfe, Aufgaben und Belohnungen für deinen Fortschritt."
      summary={
        <>
          <PanelSummaryItem label="Abgeschlossene Quests" value={`${completedQuests}/${QUESTS.length}`} />
          <PanelSummaryItem
            label="Freigeschaltete Erfolge"
            value={`${completedAchievements}/${ACHIEVEMENTS.length}`}
          />
          <PanelSummaryItem
            label="Tutorial"
            value={currentTutorial ? `${tutorialPercent} %` : 'Abgeschlossen'}
          />
        </>
      }
    >
      {currentTutorial && (
        <div className="tutorial-card">
          <div>
            <span className="tutorial-card__eyebrow">Einstiegshilfe</span>
            <strong>
              {currentTutorial.icon} {currentTutorial.title}
            </strong>
            <p>{currentTutorial.description}</p>
          </div>
          <div
            className="progress"
            role="progressbar"
            aria-label="Tutorial-Fortschritt"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={tutorialPercent}
          >
            <div className="progress__fill" style={{ width: `${tutorialPercent}%` }} />
          </div>
          <button type="button" className="button button--ghost" onClick={onDismissTutorial}>
            Tutorial überspringen
          </button>
        </div>
      )}

      <h3 className="consolidation-title">Quests</h3>
      <div className="card-grid">
        {QUESTS.map((quest) => {
          const progress = questProgress(state, quest.id);
          const complete = isQuestComplete(state, quest.id);
          const claimed = state.m6.claimedQuests[quest.id];
          return (
            <article key={quest.id} className={`card ${complete ? 'card--affordable' : ''}`}>
              <div className="card__head">
                <span className="card__icon" aria-hidden="true">{quest.icon}</span>
                <div className="card__heading">
                  <h4 className="card__title">{quest.name}</h4>
                  <span className="badge">{formatNumber(progress * 100, 0)} %</span>
                </div>
              </div>
              <p className="card__text">{quest.description}</p>
              <div
                className="progress"
                role="progressbar"
                aria-label={`${quest.name} Fortschritt`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
              >
                <div className="progress__fill" style={{ width: `${progress * 100}%` }} />
              </div>
              <button
                type="button"
                className="buy-button"
                disabled={!complete || claimed}
                onClick={() => onClaimQuest(quest.id)}
              >
                <span>{claimed ? 'Belohnung erhalten' : complete ? 'Belohnung holen' : 'In Arbeit'}</span>
                <strong>{formatMoney(quest.reward)}</strong>
              </button>
            </article>
          );
        })}
      </div>

      <h3 className="consolidation-title">Erfolge</h3>
      <div className="card-grid">
        {ACHIEVEMENTS.map((achievement) => {
          const progress = achievementProgress(state, achievement.id);
          const complete = isAchievementComplete(state, achievement.id);
          const claimed = state.m6.claimedAchievements[achievement.id];
          return (
            <article
              key={achievement.id}
              className={`card ${complete ? 'card--affordable' : ''}`}
            >
              <div className="card__head">
                <span className="card__icon" aria-hidden="true">{achievement.icon}</span>
                <div className="card__heading">
                  <h4 className="card__title">{achievement.name}</h4>
                  <span className="badge">{formatNumber(progress * 100, 0)} %</span>
                </div>
              </div>
              <p className="card__text">{achievement.description}</p>
              <button
                type="button"
                className="buy-button"
                disabled={!complete || claimed}
                onClick={() => onClaimAchievement(achievement.id)}
              >
                <span>{claimed ? 'Erfolg freigeschaltet' : complete ? 'Erfolg holen' : 'Noch gesperrt'}</span>
                <strong>{formatMoney(achievement.reward)}</strong>
              </button>
            </article>
          );
        })}
      </div>

      <h3 className="consolidation-title">Darstellung & Audio</h3>
      <div className="m6-settings">
        {(
          [
            ['graphicsEnabled', 'Grafik/Sprites'],
            ['soundEnabled', 'Soundeffekte'],
            ['musicEnabled', 'Musik'],
          ] as const
        ).map(([setting, label]) => (
          <label key={setting} className="m6-toggle">
            <input
              type="checkbox"
              checked={state.m6.settings[setting]}
              onChange={(event) => onSetSetting(setting, event.target.checked)}
            />
            {label}
          </label>
        ))}
      </div>
    </CollapsiblePanel>
  );
}
