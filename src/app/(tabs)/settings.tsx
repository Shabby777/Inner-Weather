import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bell,
  Download,
  HeartHandshake,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react-native';
import { AtmosphericButton } from '@/components/AtmosphericButton';
import { GlassCard } from '@/components/GlassCard';
import { SkyBackground } from '@/components/SkyBackground';
import { useAppData } from '@/data/AppDataContext';
import { exportBackupFile, pickAndParseBackupFile } from '@/data/backupIO';
import { syncDailyReminder } from '@/data/reminders';
import { formatReminderTime } from '@/domain/date';
import { NON_DIAGNOSTIC_NOTICE } from '@/domain/resources';
import type { ThemePreference } from '@/domain/types';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';

const THEME_OPTIONS: { id: ThemePreference; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const {
    checkIns,
    journalEntries,
    preferences,
    snapshot,
    latestTodayCheckIn,
    updatePreferences,
    importBackup,
    clearAllData,
  } = useAppData();

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const showInfo = (title: string, message: string) => {
    setStatusMessage(message);
    if (Platform.OS !== 'web') {
      Alert.alert(title, message);
    }
  };

  const handleToggleReminder = async (enabled: boolean) => {
    const nextReminder = { ...preferences.reminder, enabled };
    const result = await syncDailyReminder(nextReminder);
    if (!result.ok && enabled) {
      showInfo('Daily Reminder', result.message ?? 'Notifications are unavailable on this device.');
      return;
    }
    await updatePreferences({ reminder: nextReminder });
    if (enabled) {
      setStatusMessage(
        `Daily reminder set for ${formatReminderTime(nextReminder.hour, nextReminder.minute)}.`
      );
    } else {
      setStatusMessage('Daily reminder turned off.');
    }
  };

  const adjustReminderHour = async (delta: number) => {
    const nextHour = (preferences.reminder.hour + delta + 24) % 24;
    const nextReminder = { ...preferences.reminder, hour: nextHour };
    await updatePreferences({ reminder: nextReminder });
    if (nextReminder.enabled) {
      const result = await syncDailyReminder(nextReminder);
      if (!result.ok && result.message) {
        setStatusMessage(result.message);
      }
    }
  };

  const handleExport = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await exportBackupFile(snapshot);
      if (res.ok) {
        showInfo('Backup exported', `Saved ${res.filename}. Keep it somewhere safe.`);
      } else {
        showInfo('Export failed', res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const picked = await pickAndParseBackupFile();
      if (picked.status === 'cancelled') return;
      if (picked.status === 'error') {
        showInfo('Invalid backup', picked.error);
        return;
      }

      const countMsg = `Found ${picked.backup.checkIns.length} check-ins and ${picked.backup.journalEntries.length} reflections in ${picked.filename}.`;

      if (Platform.OS === 'web') {
        const shouldMerge =
          typeof window !== 'undefined' &&
          window.confirm(`${countMsg}\n\nPress OK to Merge with existing data, or Cancel to skip.`);
        if (shouldMerge) {
          await importBackup(picked.backup, 'merge');
          setStatusMessage('Backup merged with your local entries.');
        }
        return;
      }

      Alert.alert('Import backup', `${countMsg}\n\nHow would you like to restore?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Merge',
          onPress: async () => {
            await importBackup(picked.backup, 'merge');
            setStatusMessage('Backup merged with your local entries.');
          },
        },
        {
          text: 'Replace all',
          style: 'destructive',
          onPress: async () => {
            await importBackup(picked.backup, 'replace');
            setStatusMessage('Local data replaced with backup.');
          },
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const handleClearAll = () => {
    if (Platform.OS === 'web') {
      if (
        typeof window !== 'undefined' &&
        window.confirm('Delete ALL check-ins, reflections, and custom tags from this browser?')
      ) {
        void clearAllData().then(() => setStatusMessage('All local data removed.'));
      }
      return;
    }

    Alert.alert(
      'Delete all local data?',
      'This permanently removes all check-ins, journal reflections, and custom tags from this device. Consider exporting a JSON backup first.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete everything',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you sure?',
              'This action cannot be undone without a backup file.',
              [
                { text: 'Keep data', style: 'cancel' },
                {
                  text: 'Confirm delete',
                  style: 'destructive',
                  onPress: async () => {
                    await clearAllData();
                    setStatusMessage('All local data removed.');
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  return (
    <SkyBackground weather={latestTodayCheckIn?.weather ?? null}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 12) + SPACING.md, paddingBottom: SPACING.xxxl + 28 },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Appearance, gentle reminders, and full control over your local data.
          </Text>
        </View>

        {statusMessage && (
          <GlassCard strong style={styles.statusBanner}>
            <Text style={[styles.statusText, { color: colors.text }]}>{statusMessage}</Text>
          </GlassCard>
        )}

        <GlassCard style={styles.card}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Appearance</Text>
          <View style={[styles.segmented, { backgroundColor: colors.track }]}>
            {THEME_OPTIONS.map((opt) => {
              const active = preferences.theme === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => void updatePreferences({ theme: opt.id })}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.segItem,
                    active && { backgroundColor: colors.surfaceStrong },
                  ]}>
                  <Text
                    style={[
                      styles.segText,
                      { color: active ? colors.text : colors.textSecondary },
                    ]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.surfaceBorder }]} />

          <View style={styles.toggleRow}>
            <View style={styles.toggleCopy}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>Gentle haptics</Text>
              <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                Subtle vibration cues for check-ins and breathing
              </Text>
            </View>
            <Switch
              value={preferences.hapticsEnabled}
              onValueChange={(hapticsEnabled) => void updatePreferences({ hapticsEnabled })}
              trackColor={{ false: colors.track, true: colors.accentCalm }}
            />
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
          <View style={styles.rowHeader}>
            <Bell size={18} color={colors.accentCalm} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Daily check-in reminder</Text>
          </View>
          <View style={styles.toggleRow}>
            <View style={styles.toggleCopy}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                Optional local notification
              </Text>
              <Text style={[styles.rowSub, { color: colors.textMuted }]}>
                {Platform.OS === 'web'
                  ? 'Available on iOS & Android via Expo Go'
                  : 'Off by default · scheduled strictly on-device'}
              </Text>
            </View>
            <Switch
              value={preferences.reminder.enabled}
              onValueChange={(val) => void handleToggleReminder(val)}
              trackColor={{ false: colors.track, true: colors.accentCalm }}
            />
          </View>

          <View style={[styles.timeRow, { backgroundColor: colors.track }]}>
            <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Reminder time</Text>
            <View style={styles.timeStepper}>
              <Pressable
                onPress={() => void adjustReminderHour(-1)}
                accessibilityLabel="Earlier hour"
                style={[styles.stepBtn, { backgroundColor: colors.surfaceStrong }]}>
                <Minus size={15} color={colors.text} />
              </Pressable>
              <Text style={[styles.timeValue, { color: colors.text }]}>
                {formatReminderTime(preferences.reminder.hour, preferences.reminder.minute)}
              </Text>
              <Pressable
                onPress={() => void adjustReminderHour(1)}
                accessibilityLabel="Later hour"
                style={[styles.stepBtn, { backgroundColor: colors.surfaceStrong }]}>
                <Plus size={15} color={colors.text} />
              </Pressable>
            </View>
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
          <View style={styles.rowHeader}>
            <Lock size={18} color={colors.accentCalm} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Your local data</Text>
          </View>
          <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
            {checkIns.length} {checkIns.length === 1 ? 'check-in' : 'check-ins'} ·{' '}
            {journalEntries.length}{' '}
            {journalEntries.length === 1 ? 'reflection' : 'reflections'} stored locally.
          </Text>

          <View style={styles.privacyBadge}>
            <ShieldCheck size={15} color={colors.accentCalm} />
            <Text style={[styles.privacyBadgeText, { color: colors.textSecondary }]}>
              No account · No cloud · No analytics or trackers
            </Text>
          </View>

          <View style={styles.backupButtons}>
            <AtmosphericButton
              label="Export JSON backup"
              variant="secondary"
              icon={<Download size={16} color={colors.text} />}
              onPress={handleExport}
              disabled={busy}
              fullWidth
            />
            <AtmosphericButton
              label="Import JSON backup"
              variant="secondary"
              icon={<Upload size={16} color={colors.text} />}
              onPress={handleImport}
              disabled={busy}
              fullWidth
            />
            <AtmosphericButton
              label="Delete all local data"
              variant="danger"
              icon={<Trash2 size={16} color={colors.danger} />}
              onPress={handleClearAll}
              disabled={busy}
              fullWidth
            />
          </View>
        </GlassCard>

        <GlassCard
          onPress={() => router.push('/support')}
          accessibilityLabel="Open India support helplines"
          style={styles.card}>
          <View style={styles.rowHeader}>
            <HeartHandshake size={18} color={colors.accentCalm} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Support &amp; Helplines (India)
            </Text>
          </View>
          <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
            Tele-MANAS (14416), Vandrevala Foundation, iCALL, and emergency 112.
          </Text>
        </GlassCard>

        <View style={styles.about}>
          <Text style={[styles.aboutTitle, { color: colors.textSecondary }]}>
            Inner Weather · v1.0.0
          </Text>
          <Text style={[styles.disclaimer, { color: colors.textMuted }]}>
            {NON_DIAGNOSTIC_NOTICE}
          </Text>
        </View>
      </ScrollView>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    gap: SPACING.lg,
  },
  header: {
    gap: 4,
  },
  title: {
    fontFamily: FONTS.serifMedium,
    fontSize: 30,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
  },
  statusBanner: {
    paddingVertical: SPACING.md,
  },
  statusText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
  },
  card: {
    gap: SPACING.md,
  },
  cardTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15.5,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  segmented: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: RADII.pill,
  },
  segItem: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  segText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  divider: {
    height: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  toggleCopy: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14.5,
  },
  rowSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADII.md,
  },
  timeStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeValue: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    minWidth: 72,
    textAlign: 'center',
  },
  privacyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  privacyBadgeText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
  },
  backupButtons: {
    gap: SPACING.sm,
  },
  about: {
    alignItems: 'center',
    gap: SPACING.xs + 2,
    paddingVertical: SPACING.md,
  },
  aboutTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  disclaimer: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    maxWidth: 320,
  },
});
