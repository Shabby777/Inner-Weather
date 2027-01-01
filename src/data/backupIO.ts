import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import {
  parseBackupJson,
  serializeBackup,
  type BackupSnapshot,
  type InnerWeatherBackupV1,
} from '@/domain/backup';
import { toLocalDateString } from '@/domain/date';

export async function exportBackupFile(
  snapshot: BackupSnapshot
): Promise<{ ok: true; filename: string } | { ok: false; error: string }> {
  const filename = `inner-weather-backup-${toLocalDateString()}.json`;
  const json = serializeBackup(snapshot);

  try {
    if (Platform.OS === 'web') {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      return { ok: true, filename };
    }

    const file = new File(Paths.cache, filename);
    file.write(json);

    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      return {
        ok: false,
        error: 'Sharing is not available on this device.',
      };
    }

    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Export Inner Weather backup',
      UTI: 'public.json',
    });

    return { ok: true, filename };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to export backup.',
    };
  }
}

export type PickBackupResult =
  | { status: 'cancelled' }
  | { status: 'error'; error: string }
  | { status: 'ok'; backup: InnerWeatherBackupV1; filename: string };

export async function pickAndParseBackupFile(): Promise<PickBackupResult> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain', '*/*'],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { status: 'cancelled' };
    }

    const asset = result.assets[0];
    let raw: string;

    if (Platform.OS === 'web') {
      if (asset.file) {
        raw = await asset.file.text();
      } else {
        const res = await fetch(asset.uri);
        raw = await res.text();
      }
    } else {
      const file = new File(asset.uri);
      raw = await file.text();
    }

    const parsed = parseBackupJson(raw);
    if (!parsed.ok) {
      return { status: 'error', error: parsed.error };
    }

    return {
      status: 'ok',
      backup: parsed.data,
      filename: asset.name ?? 'backup.json',
    };
  } catch (err) {
    return {
      status: 'error',
      error: err instanceof Error ? err.message : 'Could not read the selected file.',
    };
  }
}
