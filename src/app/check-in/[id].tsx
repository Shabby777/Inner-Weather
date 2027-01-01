import React, { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Check, Trash2 } from 'lucide-react-native';
import { AtmosphericButton } from '@/components/AtmosphericButton';
import { GlassCard } from '@/components/GlassCard';
import { RatingControl } from '@/components/RatingControl';
import { SkyBackground } from '@/components/SkyBackground';
import { WeatherGlyph } from '@/components/WeatherGlyph';
import { useAppData } from '@/data/AppDataContext';
import { formatTime, formatWeekdayDay } from '@/domain/date';
import type { WeatherCondition } from '@/domain/types';
import {
  ENERGY_LABELS,
  MOOD_LABELS,
  STRESS_LABELS,
  WEATHER_LIST,
} from '@/domain/weather';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic, triggerSuccessHaptic } from '@/utils/haptics';

export default function CheckInDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { colors, getSkyPalette } = useAppTheme();
  const { checkIns, tags, preferences, saveCheckIn, deleteCheckIn } = useAppData();

  const record = useMemo(() => checkIns.find((c) => c.id === id) ?? null, [checkIns, id]);

  const [weather, setWeather] = useState<WeatherCondition>(record?.weather ?? 'partly_cloudy');
  const [mood, setMood] = useState(record?.mood ?? 3);
  const [energy, setEnergy] = useState(record?.energy ?? 3);
  const [stress, setStress] = useState(record?.stress ?? 2);
  const [sleepHours, setSleepHours] = useState<number | null>(record?.sleepHours ?? null);
  const [tagIds, setTagIds] = useState<string[]>(record?.tagIds ?? []);
  const [note, setNote] = useState(record?.note ?? '');
  const [saving, setSaving] = useState(false);

  if (!record) {
    return (
      <SkyBackground>
        <View style={[styles.missing, { paddingTop: insets.top + SPACING.xxl }]}>
          <Text style={[styles.missingTitle, { color: colors.text }]}>Entry not found</Text>
          <AtmosphericButton label="Go back" onPress={() => router.back()} variant="secondary" />
        </View>
      </SkyBackground>
    );
  }

  const toggleTag = (tagId: string) => {
    triggerSelectionHaptic(preferences.hapticsEnabled);
    setTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((item) => item !== tagId) : [...prev, tagId]
    );
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await saveCheckIn(
        { weather, mood, energy, stress, sleepHours, tagIds, note },
        record.id
      );
      triggerSuccessHaptic(preferences.hapticsEnabled);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    const performDelete = async () => {
      await deleteCheckIn(record.id);
      router.back();
    };

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm('Delete this check-in permanently?')) {
        void performDelete();
      }
      return;
    }

    Alert.alert('Delete check-in', 'This entry will be removed from this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void performDelete() },
    ]);
  };

  return (
    <SkyBackground weather={weather}>
      <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
          <ArrowLeft size={20} color={colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {formatWeekdayDay(record.localDate)}
          </Text>
          <Text style={[styles.headerSub, { color: colors.textMuted }]}>
            {formatTime(record.createdAt)}
          </Text>
        </View>
        <Pressable
          onPress={confirmDelete}
          accessibilityRole="button"
          accessibilityLabel="Delete check-in"
          style={[styles.iconBtn, { backgroundColor: colors.dangerSoft, borderColor: 'transparent' }]}>
          <Trash2 size={18} color={colors.danger} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, SPACING.xl) + SPACING.xl },
        ]}
        showsVerticalScrollIndicator={false}>
        <GlassCard style={styles.card}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Weather</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.weatherStrip}>
            {WEATHER_LIST.map((item) => {
              const selected = item.id === weather;
              const palette = getSkyPalette(item.id);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    triggerSelectionHaptic(preferences.hapticsEnabled);
                    setWeather(item.id);
                  }}
                  style={[
                    styles.weatherChip,
                    {
                      backgroundColor: selected ? palette.accentSoft : colors.track,
                      borderColor: selected ? palette.accent : 'transparent',
                    },
                  ]}>
                  <WeatherGlyph weather={item.id} size={18} />
                  <Text style={[styles.weatherChipText, { color: colors.text }]}>
                    {item.shortLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </GlassCard>

        <GlassCard style={[styles.card, styles.ratingsGap]}>
          <RatingControl
            title="Mood"
            value={mood}
            labels={MOOD_LABELS}
            accentColor={colors.moodLine}
            onChange={setMood}
          />
          <View style={[styles.divider, { backgroundColor: colors.surfaceBorder }]} />
          <RatingControl
            title="Energy"
            value={energy}
            labels={ENERGY_LABELS}
            accentColor={colors.energyLine}
            onChange={setEnergy}
          />
          <View style={[styles.divider, { backgroundColor: colors.surfaceBorder }]} />
          <RatingControl
            title="Stress"
            value={stress}
            labels={STRESS_LABELS}
            accentColor={colors.stressLine}
            onChange={setStress}
          />
          <View style={[styles.divider, { backgroundColor: colors.surfaceBorder }]} />
          <View style={styles.sleepRow}>
            <Text style={[styles.sectionLabel, { color: colors.text }]}>Sleep hours</Text>
            <View style={styles.sleepControls}>
              <Pressable
                onPress={() => setSleepHours((s) => Math.max(0, (s ?? 7) - 0.5))}
                style={[styles.miniBtn, { backgroundColor: colors.track }]}>
                <Text style={[styles.miniBtnText, { color: colors.text }]}>-</Text>
              </Pressable>
              <Text style={[styles.sleepVal, { color: colors.text }]}>
                {sleepHours === null ? '—' : `${sleepHours}h`}
              </Text>
              <Pressable
                onPress={() => setSleepHours((s) => Math.min(16, (s ?? 7) + 0.5))}
                style={[styles.miniBtn, { backgroundColor: colors.track }]}>
                <Text style={[styles.miniBtnText, { color: colors.text }]}>+</Text>
              </Pressable>
            </View>
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Context tags</Text>
          <View style={styles.tagsWrap}>
            {tags.map((tag) => {
              const selected = tagIds.includes(tag.id);
              return (
                <Pressable
                  key={tag.id}
                  onPress={() => toggleTag(tag.id)}
                  style={[
                    styles.tagChip,
                    {
                      backgroundColor: selected ? colors.primary : colors.track,
                    },
                  ]}>
                  {selected && <Check size={13} color={colors.primaryText} />}
                  <Text
                    style={[
                      styles.tagChipText,
                      { color: selected ? colors.primaryText : colors.textSecondary },
                    ]}>
                    {tag.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Reflection</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Write a quiet note…"
            placeholderTextColor={colors.textMuted}
            multiline
            textAlignVertical="top"
            style={[styles.noteInput, { color: colors.text }]}
          />
        </GlassCard>

        <AtmosphericButton
          label={saving ? 'Saving…' : 'Save changes'}
          onPress={handleUpdate}
          disabled={saving}
          fullWidth
        />
      </ScrollView>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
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
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  headerSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    gap: SPACING.md,
  },
  card: {
    gap: SPACING.md,
  },
  ratingsGap: {
    gap: SPACING.lg,
  },
  divider: {
    height: 1,
  },
  sectionLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
  weatherStrip: {
    gap: SPACING.sm,
  },
  weatherChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    minHeight: 40,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
  },
  weatherChipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  sleepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sleepControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  miniBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 18,
  },
  sleepVal: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
    minWidth: 42,
    textAlign: 'center',
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    minHeight: 36,
    borderRadius: RADII.pill,
  },
  tagChipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  noteInput: {
    minHeight: 110,
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 22,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  missingTitle: {
    fontFamily: FONTS.serifRegular,
    fontSize: 22,
  },
});
