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
import {
  ArrowLeft,
  Check,
  HeartHandshake,
  Minus,
  Plus,
  Wind,
  X,
} from 'lucide-react-native';
import { AtmosphericButton } from '@/components/AtmosphericButton';
import { GlassCard } from '@/components/GlassCard';
import { RatingControl } from '@/components/RatingControl';
import { SkyBackground } from '@/components/SkyBackground';
import { WeatherGlyph } from '@/components/WeatherGlyph';
import { useAppData } from '@/data/AppDataContext';
import type { CheckInDraft, WeatherCondition } from '@/domain/types';
import {
  ENERGY_LABELS,
  MOOD_LABELS,
  STRESS_LABELS,
  WEATHER_BY_ID,
  WEATHER_LIST,
} from '@/domain/weather';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic, triggerSuccessHaptic } from '@/utils/haptics';

const TOTAL_STEPS = 4;

export default function CheckInModal() {
  const insets = useSafeAreaInsets();
  const { colors, getSkyPalette } = useAppTheme();
  const { tags, preferences, saveCheckIn, createTag } = useAppData();

  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newTagText, setNewTagText] = useState('');
  const [showAddTag, setShowAddTag] = useState(false);

  const [draft, setDraft] = useState<CheckInDraft>({
    weather: 'partly_cloudy',
    mood: 3,
    energy: 3,
    stress: 2,
    sleepHours: null,
    tagIds: [],
    note: '',
  });

  const activeMeta = WEATHER_BY_ID[draft.weather];
  const palette = getSkyPalette(draft.weather);
  const showGentleSupport = activeMeta.needsGentleCare || draft.stress >= 5;

  const selectWeather = (weather: WeatherCondition) => {
    triggerSelectionHaptic(preferences.hapticsEnabled);
    setDraft((prev) => ({ ...prev, weather }));
  };

  const toggleTag = (tagId: string) => {
    triggerSelectionHaptic(preferences.hapticsEnabled);
    setDraft((prev) => {
      const exists = prev.tagIds.includes(tagId);
      return {
        ...prev,
        tagIds: exists ? prev.tagIds.filter((id) => id !== tagId) : [...prev.tagIds, tagId],
      };
    });
  };

  const handleCreateTag = async () => {
    const trimmed = newTagText.trim();
    if (!trimmed) return;
    const created = await createTag(trimmed);
    if (created) {
      setDraft((prev) => ({
        ...prev,
        tagIds: prev.tagIds.includes(created.id) ? prev.tagIds : [...prev.tagIds, created.id],
      }));
    }
    setNewTagText('');
    setShowAddTag(false);
  };

  const adjustSleep = (delta: number) => {
    triggerSelectionHaptic(preferences.hapticsEnabled);
    setDraft((prev) => {
      const base = prev.sleepHours ?? 7;
      const next = Math.min(16, Math.max(0, Math.round((base + delta) * 2) / 2));
      return { ...prev, sleepHours: next };
    });
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await saveCheckIn(draft);
      triggerSuccessHaptic(preferences.hapticsEnabled);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    router.back();
  };

  if (saved) {
    return (
      <SkyBackground weather={draft.weather}>
        <View
          style={[
            styles.savedContainer,
            { paddingTop: insets.top + SPACING.xxxl, paddingBottom: insets.bottom + SPACING.xl },
          ]}>
          <View style={[styles.savedHalo, { backgroundColor: palette.accentSoft }]}>
            <WeatherGlyph weather={draft.weather} size={54} strokeWidth={1.5} />
          </View>
          <Text style={[styles.savedTitle, { color: colors.text }]}>
            Forecast gently noted
          </Text>
          <Text style={[styles.savedSubtitle, { color: colors.textSecondary }]}>
            Thank you for taking a moment to check in with yourself. Your entry is saved only on this device.
          </Text>

          {showGentleSupport && (
            <GlassCard strong style={styles.supportCard}>
              <Text style={[styles.supportCardTitle, { color: colors.text }]}>
                A little extra care right now
              </Text>
              <Text style={[styles.supportCardBody, { color: colors.textSecondary }]}>
                When the sky feels heavy or tense, you do not have to carry it alone.
              </Text>
              <View style={styles.supportActions}>
                <AtmosphericButton
                  label="Try breathing"
                  variant="secondary"
                  icon={<Wind size={16} color={colors.text} />}
                  onPress={() => {
                    router.replace('/toolkit/breathing');
                  }}
                  style={styles.supportActionBtn}
                />
                <AtmosphericButton
                  label="India helplines"
                  variant="secondary"
                  icon={<HeartHandshake size={16} color={colors.accentCalm} />}
                  onPress={() => {
                    router.replace('/support');
                  }}
                  style={styles.supportActionBtn}
                />
              </View>
            </GlassCard>
          )}

          <View style={styles.savedFooter}>
            <AtmosphericButton label="Back to Today" onPress={handleClose} fullWidth />
          </View>
        </View>
      </SkyBackground>
    );
  }

  return (
    <SkyBackground weather={draft.weather}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View
          style={[
            styles.header,
            { paddingTop: insets.top + SPACING.md },
          ]}>
          <Pressable
            onPress={() => (step === 0 ? handleClose() : setStep((s) => s - 1))}
            accessibilityRole="button"
            accessibilityLabel={step === 0 ? 'Close check-in' : 'Previous step'}
            style={[styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
            {step === 0 ? (
              <X size={20} color={colors.text} />
            ) : (
              <ArrowLeft size={20} color={colors.text} />
            )}
          </Pressable>

          <View style={styles.progressTrack}>
            {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.progressSegment,
                  {
                    backgroundColor: idx <= step ? palette.accent : colors.track,
                  },
                ]}
              />
            ))}
          </View>

          <Pressable
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Dismiss check-in"
            style={[styles.iconButton, { opacity: step === 0 ? 0 : 1 }]}
            disabled={step === 0}>
            <X size={20} color={colors.textSecondary} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {step === 0 && (
            <View style={styles.stepBlock}>
              <Text style={[styles.stepEyebrow, { color: colors.textMuted }]}>STEP 1 OF 4</Text>
              <Text style={[styles.stepTitle, { color: colors.text }]}>
                What is your inner sky like right now?
              </Text>
              <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
                Choose the weather that feels closest to this moment.
              </Text>

              <View style={styles.weatherGrid}>
                {WEATHER_LIST.map((item) => {
                  const selected = draft.weather === item.id;
                  const itemPalette = getSkyPalette(item.id);
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => selectWeather(item.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      accessibilityLabel={`${item.label}: ${item.description}`}
                      style={({ pressed }) => [
                        styles.weatherTile,
                        {
                          backgroundColor: selected ? colors.surfaceStrong : colors.surface,
                          borderColor: selected ? itemPalette.accent : colors.surfaceBorder,
                          borderWidth: selected ? 1.8 : 1,
                          opacity: pressed ? 0.85 : 1,
                        },
                      ]}>
                      <View
                        style={[
                          styles.tileIconWrap,
                          { backgroundColor: itemPalette.accentSoft },
                        ]}>
                        <WeatherGlyph weather={item.id} size={24} />
                      </View>
                      <Text style={[styles.tileLabel, { color: colors.text }]}>
                        {item.label}
                      </Text>
                      <Text
                        numberOfLines={2}
                        style={[styles.tileDesc, { color: colors.textMuted }]}>
                        {item.description}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {step === 1 && (
            <View style={styles.stepBlock}>
              <Text style={[styles.stepEyebrow, { color: colors.textMuted }]}>STEP 2 OF 4</Text>
              <Text style={[styles.stepTitle, { color: colors.text }]}>
                How are your levels sitting?
              </Text>
              <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
                There are no good or bad numbers — just honest readings.
              </Text>

              <GlassCard style={styles.controlsCard}>
                <RatingControl
                  title="Mood"
                  value={draft.mood}
                  labels={MOOD_LABELS}
                  accentColor={colors.moodLine}
                  onChange={(mood) => {
                    triggerSelectionHaptic(preferences.hapticsEnabled);
                    setDraft((prev) => ({ ...prev, mood }));
                  }}
                />
                <View style={[styles.divider, { backgroundColor: colors.surfaceBorder }]} />
                <RatingControl
                  title="Energy"
                  value={draft.energy}
                  labels={ENERGY_LABELS}
                  accentColor={colors.energyLine}
                  onChange={(energy) => {
                    triggerSelectionHaptic(preferences.hapticsEnabled);
                    setDraft((prev) => ({ ...prev, energy }));
                  }}
                />
                <View style={[styles.divider, { backgroundColor: colors.surfaceBorder }]} />
                <RatingControl
                  title="Stress"
                  value={draft.stress}
                  labels={STRESS_LABELS}
                  accentColor={colors.stressLine}
                  onChange={(stress) => {
                    triggerSelectionHaptic(preferences.hapticsEnabled);
                    setDraft((prev) => ({ ...prev, stress }));
                  }}
                />
              </GlassCard>

              <GlassCard style={styles.sleepCard}>
                <View style={styles.sleepHeader}>
                  <View>
                    <Text style={[styles.sleepTitle, { color: colors.text }]}>
                      Sleep last night
                    </Text>
                    <Text style={[styles.sleepSubtitle, { color: colors.textMuted }]}>
                      Optional · helps spot rest patterns
                    </Text>
                  </View>
                  {draft.sleepHours !== null && (
                    <Pressable
                      onPress={() => setDraft((prev) => ({ ...prev, sleepHours: null }))}
                      hitSlop={8}>
                      <Text style={[styles.clearText, { color: colors.textMuted }]}>Clear</Text>
                    </Pressable>
                  )}
                </View>

                <View style={styles.sleepStepper}>
                  <Pressable
                    onPress={() => adjustSleep(-0.5)}
                    accessibilityRole="button"
                    accessibilityLabel="Decrease sleep hours"
                    style={[styles.stepperBtn, { backgroundColor: colors.track }]}>
                    <Minus size={18} color={colors.text} />
                  </Pressable>
                  <Text style={[styles.sleepValue, { color: colors.text }]}>
                    {draft.sleepHours === null ? 'Not logged' : `${draft.sleepHours.toFixed(1).replace(/\.0$/, '')} hrs`}
                  </Text>
                  <Pressable
                    onPress={() => adjustSleep(0.5)}
                    accessibilityRole="button"
                    accessibilityLabel="Increase sleep hours"
                    style={[styles.stepperBtn, { backgroundColor: colors.track }]}>
                    <Plus size={18} color={colors.text} />
                  </Pressable>
                </View>
              </GlassCard>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepBlock}>
              <Text style={[styles.stepEyebrow, { color: colors.textMuted }]}>STEP 3 OF 4</Text>
              <Text style={[styles.stepTitle, { color: colors.text }]}>
                What has shaped your day?
              </Text>
              <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
                Select as many tags as feel relevant, or add your own.
              </Text>

              <View style={styles.tagsWrap}>
                {tags.map((tag) => {
                  const selected = draft.tagIds.includes(tag.id);
                  return (
                    <Pressable
                      key={tag.id}
                      onPress={() => toggleTag(tag.id)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: selected }}
                      accessibilityLabel={tag.label}
                      style={[
                        styles.tagPill,
                        {
                          backgroundColor: selected ? colors.primary : colors.surface,
                          borderColor: selected ? colors.primary : colors.surfaceBorder,
                        },
                      ]}>
                      {selected && <Check size={14} color={colors.primaryText} strokeWidth={2.4} />}
                      <Text
                        style={[
                          styles.tagPillText,
                          { color: selected ? colors.primaryText : colors.text },
                        ]}>
                        {tag.label}
                      </Text>
                    </Pressable>
                  );
                })}

                <Pressable
                  onPress={() => setShowAddTag((v) => !v)}
                  accessibilityRole="button"
                  accessibilityLabel="Add custom tag"
                  style={[
                    styles.tagPill,
                    styles.addTagPill,
                    { borderColor: colors.surfaceBorder, backgroundColor: colors.surface },
                  ]}>
                  <Plus size={14} color={colors.textSecondary} />
                  <Text style={[styles.tagPillText, { color: colors.textSecondary }]}>
                    Add tag
                  </Text>
                </Pressable>
              </View>

              {showAddTag && (
                <GlassCard style={styles.addTagCard}>
                  <TextInput
                    value={newTagText}
                    onChangeText={setNewTagText}
                    placeholder="e.g. Commute, Reading, Music"
                    placeholderTextColor={colors.textMuted}
                    maxLength={28}
                    autoFocus
                    onSubmitEditing={handleCreateTag}
                    style={[styles.input, { color: colors.text, borderColor: colors.surfaceBorder }]}
                  />
                  <AtmosphericButton
                    label="Add"
                    onPress={handleCreateTag}
                    disabled={newTagText.trim().length === 0}
                  />
                </GlassCard>
              )}
            </View>
          )}

          {step === 3 && (
            <View style={styles.stepBlock}>
              <Text style={[styles.stepEyebrow, { color: colors.textMuted }]}>STEP 4 OF 4</Text>
              <Text style={[styles.stepTitle, { color: colors.text }]}>
                Anything you&apos;d like to put into words?
              </Text>
              <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>
                {activeMeta.promptHint}
              </Text>

              <GlassCard style={styles.noteCard}>
                <TextInput
                  value={draft.note}
                  onChangeText={(note) => setDraft((prev) => ({ ...prev, note }))}
                  placeholder="Optional reflection — write a sentence or leave it blank…"
                  placeholderTextColor={colors.textMuted}
                  multiline
                  textAlignVertical="top"
                  style={[styles.noteInput, { color: colors.text }]}
                />
              </GlassCard>

              <GlassCard style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                  <WeatherGlyph weather={draft.weather} size={22} />
                  <Text style={[styles.summaryLabel, { color: colors.text }]}>
                    {activeMeta.label}
                  </Text>
                  <Text style={[styles.summaryMeta, { color: colors.textSecondary }]}>
                    M {draft.mood} · E {draft.energy} · S {draft.stress}
                    {draft.sleepHours !== null ? ` · ${draft.sleepHours}h` : ''}
                  </Text>
                </View>
              </GlassCard>
            </View>
          )}
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, SPACING.lg) },
          ]}>
          {step < TOTAL_STEPS - 1 ? (
            <AtmosphericButton
              label="Continue"
              onPress={() => setStep((s) => s + 1)}
              fullWidth
            />
          ) : (
            <AtmosphericButton
              label={saving ? 'Saving…' : 'Save check-in'}
              onPress={handleSave}
              disabled={saving}
              fullWidth
            />
          )}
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
    gap: SPACING.md,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xxl,
  },
  stepBlock: {
    gap: SPACING.md,
  },
  stepEyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1,
  },
  stepTitle: {
    fontFamily: FONTS.serifRegular,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.2,
  },
  stepSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: SPACING.xs,
  },
  weatherGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.xs,
  },
  weatherTile: {
    width: '47.6%',
    borderRadius: RADII.lg,
    padding: SPACING.md + 2,
    gap: SPACING.xs + 2,
  },
  tileIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  tileLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  tileDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 16,
  },
  controlsCard: {
    gap: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  divider: {
    height: 1,
  },
  sleepCard: {
    gap: SPACING.md,
  },
  sleepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sleepTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  sleepSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    marginTop: 2,
  },
  clearText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  sleepStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sleepValue: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 17,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm + 2,
    marginTop: SPACING.xs,
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.lg,
    minHeight: 42,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  addTagPill: {
    borderStyle: 'dashed',
  },
  tagPillText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
  },
  addTagCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.sm + 2,
  },
  input: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
  },
  noteCard: {
    padding: SPACING.md,
  },
  noteInput: {
    minHeight: 170,
    fontFamily: FONTS.sansRegular,
    fontSize: 15.5,
    lineHeight: 23,
  },
  summaryCard: {
    paddingVertical: SPACING.md,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  summaryLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    flex: 1,
  },
  summaryMeta: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  footer: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
  },
  savedContainer: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  savedHalo: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  savedTitle: {
    fontFamily: FONTS.serifRegular,
    fontSize: 30,
    textAlign: 'center',
  },
  savedSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 310,
  },
  supportCard: {
    width: '100%',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  supportCardTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  supportCardBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 19,
  },
  supportActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  supportActionBtn: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  savedFooter: {
    width: '100%',
    marginTop: SPACING.xl,
  },
});
