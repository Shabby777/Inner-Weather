import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import type { TrendPoint } from '@/domain/types';
import { useAppTheme } from '@/theme/ThemeProvider';
import { FONTS, SPACING } from '@/theme/tokens';

interface TrendChartProps {
  points: TrendPoint[];
  showMood: boolean;
  showEnergy: boolean;
  showStress: boolean;
  width: number;
  height?: number;
}

const PAD_LEFT = 24;
const PAD_RIGHT = 12;
const PAD_TOP = 14;
const PAD_BOTTOM = 24;

function buildPath(
  points: TrendPoint[],
  accessor: (p: TrendPoint) => number | null,
  xFor: (i: number) => number,
  yFor: (v: number) => number
): string {
  const segments: string[] = [];
  let inSegment = false;

  points.forEach((p, idx) => {
    const val = accessor(p);
    if (val === null) {
      inSegment = false;
      return;
    }
    const x = xFor(idx);
    const y = yFor(val);
    if (!inSegment) {
      segments.push(`M ${x.toFixed(1)} ${y.toFixed(1)}`);
      inSegment = true;
    } else {
      segments.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
  });

  return segments.join(' ');
}

export function TrendChart({
  points,
  showMood,
  showEnergy,
  showStress,
  width,
  height = 190,
}: TrendChartProps) {
  const { colors } = useAppTheme();
  const safeWidth = Math.max(width, 220);
  const innerWidth = safeWidth - PAD_LEFT - PAD_RIGHT;
  const innerHeight = height - PAD_TOP - PAD_BOTTOM;

  const xFor = (idx: number) => {
    if (points.length <= 1) return PAD_LEFT + innerWidth / 2;
    return PAD_LEFT + (idx / (points.length - 1)) * innerWidth;
  };

  const yFor = (val: number) => {
    const clamped = Math.min(5, Math.max(1, val));
    return PAD_TOP + ((5 - clamped) / 4) * innerHeight;
  };

  const gridLevels = [1, 3, 5];
  const labelIndices =
    points.length <= 7
      ? [0, Math.floor(points.length / 2), points.length - 1]
      : [0, Math.floor((points.length - 1) / 2), points.length - 1];

  const uniqueLabels = Array.from(new Set(labelIndices.filter((i) => i >= 0 && i < points.length)));

  const moodPath = showMood ? buildPath(points, (p) => p.mood, xFor, yFor) : '';
  const energyPath = showEnergy ? buildPath(points, (p) => p.energy, xFor, yFor) : '';
  const stressPath = showStress ? buildPath(points, (p) => p.stress, xFor, yFor) : '';

  const hasAnyPoint = points.some((p) => p.hasData);

  if (!hasAnyPoint) {
    return (
      <View style={[styles.empty, { height }]}>
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
          Check in a few times to watch your rhythm unfold here.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Svg width={safeWidth} height={height}>
        {gridLevels.map((lvl) => (
          <Line
            key={lvl}
            x1={PAD_LEFT}
            x2={safeWidth - PAD_RIGHT}
            y1={yFor(lvl)}
            y2={yFor(lvl)}
            stroke={colors.surfaceBorder}
            strokeWidth={1}
            strokeDasharray={lvl === 3 ? '4 4' : undefined}
          />
        ))}

        {showStress && stressPath.length > 0 && (
          <Path
            d={stressPath}
            fill="none"
            stroke={colors.stressLine}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {showEnergy && energyPath.length > 0 && (
          <Path
            d={energyPath}
            fill="none"
            stroke={colors.energyLine}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {showMood && moodPath.length > 0 && (
          <Path
            d={moodPath}
            fill="none"
            stroke={colors.moodLine}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((p, idx) => {
          const x = xFor(idx);
          const dotRadius = points.length > 14 ? 2.8 : 4;
          return (
            <React.Fragment key={p.localDate}>
              {showStress && p.stress !== null && (
                <Circle cx={x} cy={yFor(p.stress)} r={dotRadius - 0.5} fill={colors.stressLine} />
              )}
              {showEnergy && p.energy !== null && (
                <Circle cx={x} cy={yFor(p.energy)} r={dotRadius - 0.5} fill={colors.energyLine} />
              )}
              {showMood && p.mood !== null && (
                <Circle cx={x} cy={yFor(p.mood)} r={dotRadius} fill={colors.moodLine} />
              )}
            </React.Fragment>
          );
        })}
      </Svg>

      <View style={[StyleSheet.absoluteFill, styles.yLabels]} pointerEvents="none">
        {[5, 3, 1].map((lvl) => (
          <Text
            key={lvl}
            style={[
              styles.axisText,
              {
                color: colors.textMuted,
                position: 'absolute',
                top: yFor(lvl) - 7,
                left: 0,
              },
            ]}>
            {lvl}
          </Text>
        ))}
      </View>

      <View style={[styles.xLabels, { paddingLeft: PAD_LEFT, paddingRight: PAD_RIGHT }]}>
        {uniqueLabels.map((idx) => (
          <Text key={idx} style={[styles.axisText, { color: colors.textMuted }]}>
            {points[idx]?.label ?? ''}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  yLabels: {
    width: PAD_LEFT - 4,
  },
  xLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -18,
  },
  axisText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
