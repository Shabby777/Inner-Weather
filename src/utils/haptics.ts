import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export function triggerSelectionHaptic(enabled: boolean): void {
  if (!enabled || Platform.OS === 'web') return;
  void Haptics.selectionAsync().catch(() => {});
}

export function triggerImpactHaptic(
  enabled: boolean,
  style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light
): void {
  if (!enabled || Platform.OS === 'web') return;
  void Haptics.impactAsync(style).catch(() => {});
}

export function triggerSuccessHaptic(enabled: boolean): void {
  if (!enabled || Platform.OS === 'web') return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
