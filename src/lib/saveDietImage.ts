import { Directory, File } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { Platform, type View } from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import { withHeavyMediaReleased } from './heavyMedia';

export type DietExport = 'saved' | 'cancelled' | 'handedOff';

/** Capture just the measured document, not the screen, keyboard, text field or controls.
 * Leave the native aspect ratio intact even on the largest text setting. */
export async function saveDietImage(view: View, date: string, title: string, size?: { width: number; height: number }): Promise<DietExport> {
  const name = 'come-feliz-' + date;
  const web = Platform.OS === 'web';
  // `size`: a fixed output in pixels (the coach-plan diet sheet asks for 1260 px wide on every phone), same proportion.
  const uri = await captureRef(view, { format: 'png', result: web ? 'data-uri' : 'tmpfile', fileName: name, ...(size ?? {}) });
  try {
    if (web) {
      const link = document.createElement('a');
      link.href = uri;
      link.download = name + '.png';
      link.click();
      return 'handedOff';
    }
    if (Platform.OS === 'android') {
      let dir: Directory;
      try {
        dir = await withHeavyMediaReleased(() => Directory.pickDirectoryAsync());
      } catch (error) {
        if ((error as { code?: string } | null)?.code === 'ERR_PICKER_CANCELLED') return 'cancelled';
        throw error;
      }
      const bytes = await new File(uri).bytes();
      // Android's document provider appends the extension from the MIME type and disambiguates names.
      const output = dir.createFile(name, 'image/png');
      try {
        output.write(bytes);
      } catch (error) {
        try { output.delete(); } catch { /* The provider can revoke permission after the picker closes. */ }
        throw error;
      }
      return 'saved';
    }
    if (!(await isAvailableAsync())) throw new Error('sharing_unavailable');
    await shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: title });
    return 'handedOff';
  } finally {
    if (!web) releaseCapture(uri);
  }
}
