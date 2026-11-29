import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { cleanPdfName } from './chatPdf';

/*
 * Opening and saving the PDFs Marcos sends (docs/CHAT_PLANES_PDF.md). Everything that touches the device is here.
 * Phone: the decrypted file is written to a folder of the cache and handed to the system (share sheet: on iPhone it
 * previews the PDF and «Guardar en Archivos» is in it; on Android it offers the apps that open PDFs). «Guardar» on
 * Android asks for a folder (Descargas, Documentos…) and writes the file there. Web: the browser opens or downloads it.
 * The cache folder is emptied when the person leaves the chat (clearChatPdfCache).
 */

export type PdfAction = 'ok' | 'cancelled' | 'unavailable';

const FOLDER = 'chat-pdf';

function cacheFile(name: string): File {
  const dir = new Directory(Paths.cache, FOLDER);
  if (!dir.exists) dir.create({ intermediates: true });
  const file = new File(dir, cleanPdfName(name));
  if (file.exists) file.delete();
  file.create({ overwrite: true });
  return file;
}

/** The phone's «Ver»: share sheet / system viewer. */
async function share(name: string, bytes: Uint8Array, title: string): Promise<PdfAction> {
  const file = cacheFile(name);
  file.write(bytes);
  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title });
  return 'ok';
}

function webBlobUrl(bytes: Uint8Array): string {
  return URL.createObjectURL(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }));
}

/** Opens the PDF: the system viewer on the phone, a new tab on the web. */
export async function viewChatPdf(name: string, bytes: Uint8Array, title: string): Promise<PdfAction> {
  if (Platform.OS === 'web') {
    const url = webBlobUrl(bytes);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return 'ok';
  }
  return share(name, bytes, title);
}

/** Saves the PDF: a folder the person picks on Android, «Guardar en Archivos» in the share sheet on iPhone, a download on the web. */
export async function saveChatPdf(name: string, bytes: Uint8Array, title: string): Promise<PdfAction> {
  if (Platform.OS === 'web') {
    const url = webBlobUrl(bytes);
    const link = document.createElement('a');
    link.href = url;
    link.download = cleanPdfName(name);
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return 'ok';
  }
  if (Platform.OS === 'android') {
    let dir: Directory;
    try {
      dir = await Directory.pickDirectoryAsync();
    } catch {
      return 'cancelled';
    }
    dir.createFile(cleanPdfName(name).replace(/\.pdf$/i, ''), 'application/pdf').write(bytes);
    return 'ok';
  }
  return share(name, bytes, title);
}

/** Deletes the decrypted copies kept for the viewer. */
export function clearChatPdfCache(): void {
  try {
    const dir = new Directory(Paths.cache, FOLDER);
    if (dir.exists) dir.delete();
  } catch {
    // The system clears the cache anyway.
  }
}
