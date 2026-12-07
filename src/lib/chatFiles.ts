import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { cleanPdfName } from './chatPdf';
import { withHeavyMediaReleased } from './heavyMedia';

/*
 * Opening and saving the PDFs Marcos sends (docs/CHAT_PLANES_PDF.md). Everything that touches the device is here.
 * Phone: the decrypted file is written to a folder of the cache and handed to the system (share sheet: on iPhone it
 * previews the PDF and «Guardar en Archivos» is in it; on Android it offers the apps that open PDFs). «Guardar» on
 * Android asks for a folder (Descargas, Documentos…) and writes the file there. Web: the browser opens or downloads it.
 * The decrypted copy is deleted as soon as the share/preview finishes (iPhone; on Android the viewer may still be
 * reading it, so it goes when the person leaves the chat) and, as a fallback, at the next start of the app
 * (clearChatPdfCache). A clean-up asked while a file is still being handed to the system waits for it to end.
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

/** Files being handed to the system right now, and a clean-up that arrived meanwhile and waits for them. */
let active = 0;
let clearWanted = false;

function sweep(): void {
  try {
    const dir = new Directory(Paths.cache, FOLDER);
    if (dir.exists) dir.delete();
  } catch {
    // The system clears the cache anyway.
  }
}

/** The phone's «Ver»: share sheet / system viewer. The decrypted copy is deleted when the sheet is done. */
async function share(name: string, bytes: Uint8Array, title: string): Promise<PdfAction> {
  active++;
  let file: File | null = null;
  try {
    // Nothing is written if the phone cannot open it.
    if (!(await Sharing.isAvailableAsync())) return 'unavailable';
    file = cacheFile(name);
    file.write(bytes);
    const uri = file.uri;
    await withHeavyMediaReleased(() => Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title }));
    return 'ok';
  } finally {
    // Android's viewer may still be reading the file when the call returns: it is removed on leaving the chat or at the next start.
    if (file && Platform.OS !== 'android') {
      try {
        if (file.exists) file.delete();
      } catch {
        // Swept at the next start.
      }
    }
    active--;
    if (active === 0 && clearWanted) {
      clearWanted = false;
      sweep();
    }
  }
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

/**
 * Deletes the decrypted copies kept for the viewer: on leaving the chat and at the start of the app. If a file is being
 * handed to the system at this moment it is left alone and removed as soon as that ends. Files the person saved on
 * purpose (Android folder, «Guardar en Archivos») are never in this folder.
 */
export function clearChatPdfCache(): void {
  if (active > 0) {
    clearWanted = true;
    return;
  }
  sweep();
}
