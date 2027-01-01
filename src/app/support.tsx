import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ExternalLink,
  HeartHandshake,
  Phone,
  Wind,
  X,
} from 'lucide-react-native';
import { AtmosphericButton } from '@/components/AtmosphericButton';
import { GlassCard } from '@/components/GlassCard';
import { SkyBackground } from '@/components/SkyBackground';
import { INDIA_SUPPORT_RESOURCES, NON_DIAGNOSTIC_NOTICE } from '@/domain/resources';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, RADII, SPACING } from '@/theme/tokens';

export default function SupportScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();

  const dial = (uri: string) => {
    Linking.openURL(uri).catch(() => {});
  };

  const openWeb = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SkyBackground weather="partly_cloudy">
      <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
        <View style={styles.headerBadge}>
          <HeartHandshake size={18} color={colors.accentCalm} />
          <Text style={[styles.headerTag, { color: colors.textSecondary }]}>INDIA HELPLINES</Text>
        </View>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Close support screen"
          style={[styles.closeBtn, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
          <X size={20} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, SPACING.xl) + SPACING.lg },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Text style={[styles.title, { color: colors.text }]}>
            You don&apos;t have to carry this alone
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            If today feels heavy, talking with a trained, confidential listener can help. Every
            service below is free and available in India.
          </Text>
        </View>

        <View style={styles.list}>
          {INDIA_SUPPORT_RESOURCES.map((resource) => (
            <GlassCard
              key={resource.id}
              strong
              style={[
                styles.resourceCard,
                resource.isEmergency && {
                  borderColor: colors.danger,
                  borderWidth: 1.2,
                },
              ]}>
              <View style={styles.cardTop}>
                <Text style={[styles.resourceName, { color: colors.text }]}>
                  {resource.name}
                </Text>
                <Text
                  style={[
                    styles.hoursBadge,
                    {
                      color: resource.isEmergency ? colors.danger : colors.accentCalm,
                      backgroundColor: resource.isEmergency ? colors.dangerSoft : colors.accentSoft,
                    },
                  ]}>
                  {resource.hours}
                </Text>
              </View>

              <Text style={[styles.org, { color: colors.textMuted }]}>
                {resource.organization}
              </Text>
              <Text style={[styles.desc, { color: colors.textSecondary }]}>
                {resource.description}
              </Text>

              {resource.languages && (
                <Text style={[styles.metaNote, { color: colors.textMuted }]}>
                  Languages: {resource.languages}
                </Text>
              )}
              {resource.whatsappNote && (
                <Text style={[styles.metaNote, { color: colors.textMuted }]}>
                  {resource.whatsappNote}
                </Text>
              )}

              <View style={styles.actions}>
                <AtmosphericButton
                  label={`Call ${resource.primaryPhone}`}
                  variant={resource.isEmergency ? 'danger' : 'primary'}
                  icon={
                    <Phone
                      size={16}
                      color={resource.isEmergency ? colors.danger : colors.primaryText}
                    />
                  }
                  onPress={() => dial(resource.primaryTelUri)}
                  style={styles.callBtn}
                />
                {resource.secondaryPhone && resource.secondaryTelUri && (
                  <AtmosphericButton
                    label={resource.secondaryPhone}
                    variant="secondary"
                    onPress={() => dial(resource.secondaryTelUri!)}
                  />
                )}
              </View>

              {resource.website && (
                <Pressable
                  onPress={() => openWeb(resource.website!)}
                  style={styles.linkRow}>
                  <ExternalLink size={13} color={colors.accentCalm} />
                  <Text style={[styles.linkText, { color: colors.accentCalm }]}>
                    Visit official website
                  </Text>
                </Pressable>
              )}
            </GlassCard>
          ))}
        </View>

        <GlassCard style={styles.groundingRowCard}>
          <Text style={[styles.groundingTitle, { color: colors.text }]}>
            Need a quiet minute right now?
          </Text>
          <AtmosphericButton
            label="Open Breathing Space"
            variant="secondary"
            icon={<Wind size={16} color={colors.text} />}
            onPress={() => router.replace('/toolkit/breathing')}
            fullWidth
          />
        </GlassCard>

        <Text style={[styles.disclaimer, { color: colors.textMuted }]}>
          {NON_DIAGNOSTIC_NOTICE}
        </Text>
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
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTag: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11.5,
    letterSpacing: 0.9,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.xl,
    gap: SPACING.lg,
  },
  intro: {
    gap: SPACING.xs + 2,
  },
  title: {
    fontFamily: FONTS.serifRegular,
    fontSize: 30,
    lineHeight: 36,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 22,
  },
  list: {
    gap: SPACING.md,
  },
  resourceCard: {
    gap: SPACING.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  resourceName: {
    fontFamily: FONTS.serifMedium,
    fontSize: 20,
    flexShrink: 1,
  },
  hoursBadge: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    overflow: 'hidden',
  },
  org: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
  },
  desc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  metaNote: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  callBtn: {
    flexGrow: 1,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  linkText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
  },
  groundingRowCard: {
    gap: SPACING.md,
  },
  groundingTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  disclaimer: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: SPACING.sm,
  },
});
