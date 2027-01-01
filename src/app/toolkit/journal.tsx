import React, { useState } from 'react';
import {
  Alert,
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
import { ArrowLeft, Shuffle, Trash2 } from 'lucide-react-native';
import { AtmosphericButton } from '@/components/AtmosphericButton';
import { GlassCard } from '@/components/GlassCard';
import { SkyBackground } from '@/components/SkyBackground';
import { useAppData } from '@/data/AppDataContext';
import { formatTime, formatWeekdayDay } from '@/domain/date';
import { JOURNAL_PROMPTS } from '@/domain/prompts';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic, triggerSuccessHaptic } from '@/utils/haptics';

export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const { journalEntries, preferences, saveJournalEntry, deleteJournalEntry } = useAppData();

  const [promptIndex, setPromptIndex] = useState(0);
  const [freeForm, setFreeForm] = useState(false);
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);

  const prompt = JOURNAL_PROMPTS[promptIndex];

  const shufflePrompt = () => {
    triggerSelectionHaptic(preferences.hapticsEnabled);
    setFreeForm(false);
    setPromptIndex((idx) => (idx + 1) % JOURNAL_PROMPTS.length);
  };

  const handleSave = async () => {
    if (!body.trim() || saving) return;
    setSaving(true);
    try {
      await saveJournalEntry({
        promptId: freeForm ? null : prompt.id,
        promptText: freeForm ? null : prompt.text,
        body,
      });
      triggerSuccessHaptic(preferences.hapticsEnabled);
      setBody('');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm('Delete this reflection?')) {
        void deleteJournalEntry(id);
      }
      return;
    }
    Alert.alert('Delete reflection', 'Remove this reflection from your device?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void deleteJournalEntry(id) },
    ]);
  };

  return (
    <SkyBackground weather="sunny">
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Back to toolkit"
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
            <ArrowLeft size={20} color={colors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Quick Journal</Text>
          <View style={styles.iconSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, SPACING.xl) + SPACING.xl },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <GlassCard style={styles.promptCard}>
            <View style={styles.promptTop}>
              <Text style={[styles.category, { color: colors.accentWarm }]}>
                {freeForm ? 'OPEN SPACE' : prompt.category.toUpperCase()}
              </Text>
              <View style={styles.promptControls}>
                <Pressable
                  onPress={() => setFreeForm((v) => !v)}
                  style={[styles.miniPill, { backgroundColor: colors.track }]}>
                  <Text style={[styles.miniPillText, { color: colors.textSecondary }]}>
                    {freeForm ? 'Use prompt' : 'Blank'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={shufflePrompt}
                  accessibilityLabel="Next prompt"
                  style={[styles.miniPill, { backgroundColor: colors.track }]}>
                  <Shuffle size={13} color={colors.textSecondary} />
                  <Text style={[styles.miniPillText, { color: colors.textSecondary }]}>Shuffle</Text>
                </Pressable>
              </View>
            </View>

            <Text style={[styles.promptText, { color: colors.text }]}>
              {freeForm ? 'Write whatever feels ready to come out.' : prompt.text}
            </Text>

            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder="Take your time…"
              placeholderTextColor={colors.textMuted}
              multiline
              textAlignVertical="top"
              style={[
                styles.editor,
                { color: colors.text, borderColor: colors.surfaceBorder },
              ]}
            />

            <AtmosphericButton
              label={saving ? 'Saving…' : 'Save reflection'}
              onPress={handleSave}
              disabled={body.trim().length === 0 || saving}
              fullWidth
            />
          </GlassCard>

          <View style={styles.listSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Past reflections</Text>
            {journalEntries.length === 0 ? (
              <GlassCard>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  Your saved reflections stay strictly on this device.
                </Text>
              </GlassCard>
            ) : (
              journalEntries.map((entry) => (
                <GlassCard key={entry.id} style={styles.entryCard}>
                  <View style={styles.entryHeader}>
                    <Text style={[styles.entryDate, { color: colors.textMuted }]}>
                      {formatWeekdayDay(entry.localDate)} · {formatTime(entry.createdAt)}
                    </Text>
                    <Pressable
                      onPress={() => handleDelete(entry.id)}
                      accessibilityLabel="Delete reflection"
                      hitSlop={8}>
                      <Trash2 size={15} color={colors.textMuted} />
                    </Pressable>
                  </View>
                  {entry.promptText && (
                    <Text style={[styles.entryPrompt, { color: colors.textSecondary }]}>
                      {entry.promptText}
                    </Text>
                  )}
                  <Text style={[styles.entryBody, { color: colors.text }]}>{entry.body}</Text>
                </GlassCard>
              ))
            )}
          </View>
        </ScrollView>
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
  headerTitle: {
    fontFamily: FONTS.serifMedium,
    fontSize: 20,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    gap: SPACING.xl,
  },
  promptCard: {
    gap: SPACING.md,
  },
  promptTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  category: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.8,
  },
  promptControls: {
    flexDirection: 'row',
    gap: SPACING.xs + 2,
  },
  miniPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  miniPillText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  promptText: {
    fontFamily: FONTS.serifRegular,
    fontSize: 22,
    lineHeight: 29,
  },
  editor: {
    minHeight: 150,
    borderTopWidth: 1,
    paddingTop: SPACING.md,
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 23,
  },
  listSection: {
    gap: SPACING.md,
  },
  sectionTitle: {
    fontFamily: FONTS.serifMedium,
    fontSize: 21,
  },
  emptyText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
  },
  entryCard: {
    gap: SPACING.xs + 2,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  entryDate: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  entryPrompt: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
    fontStyle: 'italic',
  },
  entryBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 21,
  },
});
