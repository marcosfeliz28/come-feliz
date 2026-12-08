/*
 * L3-33 (decision of 8 Dec 2026): the name the coaches see is «Central Come Feliz». Only the visible texts use it.
 * The package identity (package.json `name`/`productName` «Central de Marcos») stays as it was, because Electron
 * derives the data folder (userData: keys.bin, settings.bin, drafts.bin) from it: renaming it would leave the key behind.
 * The key backup's default file name stays too, so the copies already made still match the instructions.
 */
export const CENTRAL_NAME = 'Central Come Feliz';
/** The folder name Electron uses for the data (from package.json productName). Never change it. */
export const CENTRAL_DATA_FOLDER = 'Central de Marcos';
