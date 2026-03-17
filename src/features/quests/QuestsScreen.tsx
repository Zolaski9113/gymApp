import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Screen } from '../../core/ui/Screen';
import { GlowCard } from '../../core/ui/GlowCard';
import { useAppStore } from '../../store/useAppStore';
import { QuestTaskRow } from '../../core/ui/QuestTaskRow';
import { theme, typography } from '../../core/theme/theme';
import { StaggerReveal } from '../../core/ui/StaggerReveal';
import { CharacterSpeechBubble } from '../../core/ui/CharacterSpeechBubble';

export const QuestsScreen = () => {
  const quests = useAppStore((state) => state.quests);
  const incrementQuest = useAppStore((state) => state.incrementQuest);

  const allDone = quests.length > 0 && quests.every((quest) => quest.completedToday);

  const [popupVisible, setPopupVisible] = useState(false);
  const prevAllDoneRef = useRef(false);

  useEffect(() => {
    const prev = prevAllDoneRef.current;
    prevAllDoneRef.current = allDone;
    if (!prev && allDone && quests.length > 0) {
      setPopupVisible(true);
    }
  }, [allDone, quests.length]);

  return (
    <Screen title="Daily Quests" subtitle="Complete all missions before reset">
      <CharacterSpeechBubble
        visible={popupVisible}
        message="Toutes les quêtes du jour effacées. C'est ce que j'attendais de toi."
        speakerName="CHAE-IN"
        characterImage={require('../../../assets/besoinDenleverBakground/chae-in.png')}
        onDismiss={() => setPopupVisible(false)}
      />
      <StaggerReveal index={0}>
        <GlowCard>
          <Text style={styles.summaryTitle}>{allDone ? 'Quest Completed' : 'Quest Log Active'}</Text>
          <Text style={styles.summaryBody}>
            {allDone
              ? 'All objectives are complete. You gained bonus XP.'
              : 'Track pushups, situps, running, and burpees through the day.'}
          </Text>
        </GlowCard>
      </StaggerReveal>

      <StaggerReveal index={1}>
        <GlowCard>
          {quests.map((quest) => (
            <QuestTaskRow
              key={quest.id}
              quest={quest}
              onIncrement={(value) => void incrementQuest(quest.id, value)}
            />
          ))}
        </GlowCard>
      </StaggerReveal>
    </Screen>
  );
};

const styles = StyleSheet.create({
  summaryTitle: {
    color: theme.colors.accentPrimary,
    fontFamily: typography.heading,
    fontSize: 18,
    marginBottom: 8,
  },
  summaryBody: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    lineHeight: 20,
  },
});
