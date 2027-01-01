import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import { AtmosphericButton } from '@/components/AtmosphericButton';
import { GlassCard } from '@/components/GlassCard';
import { SkyBackground } from '@/components/SkyBackground';
import { useAppData } from '@/data/AppDataContext';
import { GROUNDING_STEPS } from '@/domain/prompts';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSuccessHaptic } from '@/utils/haptics';

export default function GroundingScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const { preferences, saveJournalEntry } = useAppData();

  const [stepIdx, setStepIdx] = useState(0);
  const [notes, setNotes] = useState<string[]>(GROUNDING_STEPS.map(() => ''));
  const [completed, setCompleted] = useState(false);
  const [savedToJournal, setSavedToJournal] = useState(false);

  const step = GROUNDING_STEPS[stepIdx];

  const handleNext = () => {
    if (stepIdx < GROUNDING_STEPS.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      triggerSuccessHaptic(preferences.hapticsEnabled);
      setCompleted(true);
    }
  };

  const handleSaveAsJournal = async () => {
    const body = GROUNDING_STEPS.map((s, idx) => {
      const value = notes[idx]?.trim();
      return `${s.count} ${s.sense}: ${value || '(noticed quietly)'}`;
    }).join('\n');

    await saveJournalEntry({
      promptId: 'grounding-54321',
      promptText: '5-4-3-2-1 Sensory Grounding',
      body,
    });
    setSavedToJournal(true);
  };

  if (completed) {
    return (
      <SkyBackground weather="foggy">
        <View
          style={[
            styles.doneContainer,
            { paddingTop: insets.top + SPACING.xxxl, paddingBottom: insets.bottom + SPACING.xl },
          ]}>
          <CheckCircle2 size={54} color={colors.accentCalm} strokeWidth={1.5} />
          <Text style={[styles.doneTitle, { color: colors.text }]}>
            You&apos;re back in the room
          </Text>
          <Text style={[styles.doneBody, { color: colors.textSecondary }]}>
            Notice one slow breath before returning to your day.
          </Text>

          <View style={styles.doneActions}>
            {!savedToJournal && notes.some((n) => n.trim().length > 0) && (
              <AtmosphericButton
                label="Save notes to Journal"
                variant="secondary"
                onPress={handleSaveAsJournal}
                fullWidth
              />
            )}
            {savedToJournal && (
              <Text style={[styles.savedNote, { color: colors.accentCalm }]}>
                Saved privately in your Quick Journal.
              </Text>
            )}
            <AtmosphericButton label="Done" onPress={() => router.back()} fullWidth />
          </View>
        </View>
      </SkyBackground>
    );
  }

  return (
    <SkyBackground weather="foggy">
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
          <Pressable
            onPress={() => (stepIdx === 0 ? router.back() : setStepIdx((i) => i - 1))}
            accessibilityRole="button"
            accessibilityLabel={stepIdx === 0 ? 'Back to toolkit' : 'Previous step'}
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
            <ArrowLeft size={20} color={colors.text} />
          </Pressable>
          <View style={styles.dots}>
            {GROUNDING_STEPS.map((s, idx) => (
              <View
                key={s.count}
                style={[
                  styles.dot,
                  {
                    backgroundColor: idx <= stepIdx ? colors.accentCalm : colors.track,
                    width: idx === stepIdx ? 22 : 8,
                  },
                ]}
              />
            ))}
          </View>
          <View style={styles.iconSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={[styles.countBadge, { backgroundColor: colors.accentSoft }]}>
            <Text style={[styles.countNumber, { color: colors.accentCalm }]}>{step.count}</Text>
          </View>
          <Text style={[styles.senseTitle, { color: colors.text }]}>{step.sense}</Text>
          <Text style={[styles.promptText, { color: colors.textSecondary }]}>{step.prompt}</Text>

          <GlassCard style={styles.inputCard}>
            <TextInput
              value={notes[stepIdx]}
              onChangeText={(text) =>
                setNotes((prev) => prev.map((item, i) => (i === stepIdx ? text : item)))
              }
              placeholder={step.hint}
              placeholderTextColor={colors.textMuted}
              multiline
              textAlignVertical="top"
              style={[styles.input, { color: colors.text }]}
            />
          </GlassCard>
          <Text style={[styles.optionalHint, { color: colors.textMuted }]}>
            Typing is optional — noticing quietly works just as well.
          </Text>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, SPACING.lg) },
          ]}>
          <AtmosphericButton
            label={stepIdx === GROUNDING_STEPS.length - 1 ? 'Finish grounding' : 'Next sense'}
            onPress={handleNext}
            fullWidth
          />
        </View>
      </KeyboardAvoidingView>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSpacer: {
    width: 40,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    gap: SPACING.md,
  },
  countBadge: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countNumber: {
    fontFamily: FONTS.serifMedium,
    fontSize: 34,
  },
  senseTitle: {
    fontFamily: FONTS.serifRegular,
    fontSize: 34,
  },
  promptText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 16,
    lineHeight: 24,
  },
  inputCard: {
    marginTop: SPACING.sm,
    padding: SPACING.md,
  },
  input: {
    minHeight: 130,
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 22,
  },
  optionalHint: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
  },
  footer: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
  },
  doneContainer: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  doneTitle: {
    fontFamily: FONTS.serifRegular,
    fontSize: 30,
    textAlign: 'center',
  },
  doneBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 290,
  },
  doneActions: {
    width: '100%',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  savedNote: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    textAlign: 'center',
  },
});
