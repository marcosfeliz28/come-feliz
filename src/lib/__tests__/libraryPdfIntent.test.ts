import { startActivityAsync } from 'expo-intent-launcher';
import { launchLibraryPdfView } from '../libraryPdfIntent';

jest.mock('expo-intent-launcher', () => ({ startActivityAsync: jest.fn() }));
jest.mock('../libraryPdfAndroid', () => ({ materializeBundledLibraryPdf: jest.fn() }));

const intent = { action: 'android.intent.action.VIEW', data: 'content://qa/test.pdf', type: 'application/pdf', flags: 1 } as const;
describe('native intent adapter', () => {
  it('passes exact read-only flags/MIME and awaits return', async () => {
    let back!: (value: { resultCode: number }) => void;
    (startActivityAsync as jest.Mock).mockReturnValue(new Promise((resolve) => { back = resolve; }));
    let finished = false;
    const task = launchLibraryPdfView(intent).then(() => { finished = true; });
    await Promise.resolve();
    expect(finished).toBe(false);
    expect(startActivityAsync).toHaveBeenCalledWith(intent.action, { data: intent.data, type: 'application/pdf', flags: 1 });
    back({ resultCode: 0 }); // Android Back: not an opening failure.
    await task;
    expect(finished).toBe(true);
  });
  it('propagates missing-viewer rejection to contract cleanup/fallback', async () => {
    (startActivityAsync as jest.Mock).mockRejectedValue(new Error('ActivityNotFoundException'));
    await expect(launchLibraryPdfView(intent)).rejects.toThrow('ActivityNotFoundException');
  });
});
