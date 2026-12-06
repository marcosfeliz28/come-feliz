import { createLibraryPdfQaController, libraryPdfQaEnabled } from '../libraryPdfQa';
import type { LibraryPdfPort } from '../libraryPdf';

const qa = 'com.marcosfeliz.comefeliz.qa';
function setup() {
  const release = jest.fn(async () => undefined);
  const port: LibraryPdfPort = {
    materialize: jest.fn(async () => ({ contentUri: 'content://qa/cache/test.pdf', release })),
    launchView: jest.fn(async () => undefined),
  };
  return { release, port, controller: createLibraryPdfQaController(port) };
}

describe('QA PDF entry', () => {
  it.each(['com.marcosfeliz.comefeliz', 'com.marcosfeliz.comefeliz.dev', null])('is absent outside exact QA package %s', (id) => {
    expect(libraryPdfQaEnabled('android', id)).toBe(false);
  });
  it.each(['ios', 'web'])('is absent on %s', (platform) => {
    expect(libraryPdfQaEnabled(platform, qa)).toBe(false);
  });
  it('does not invoke native operations when disabled', async () => {
    const { controller, port } = setup();
    expect(await controller.open('android', null, 'en')).toEqual({ status: 'disabled' });
    expect(port.materialize).not.toHaveBeenCalled();
  });
  it('retains file until Activity return, blocks double taps, allows reopening', async () => {
    const { port, release, controller } = setup();
    let back!: () => void;
    port.launchView = jest.fn(() => new Promise<void>((resolve) => { back = resolve; }));
    const first = controller.open('android', qa, 'es');
    await Promise.resolve();
    expect(release).not.toHaveBeenCalled();
    expect(await controller.open('android', qa, 'es')).toEqual({ status: 'busy' });
    back();
    expect(await first).toEqual({ status: 'returned' });
    expect(release).toHaveBeenCalledTimes(1);
    port.launchView = jest.fn(async () => undefined);
    expect(await controller.open('android', qa, 'en')).toEqual({ status: 'returned' });
    expect(port.materialize).toHaveBeenCalledTimes(2);
    expect(release).toHaveBeenCalledTimes(2);
  });
  it('cleans on missing viewer and permits retry, preserving fixture selection', async () => {
    const { port, release, controller } = setup();
    port.launchView = jest.fn(async () => { throw new Error('ActivityNotFoundException'); });
    expect((await controller.open('android', qa, 'en')).status).toBe('unavailable');
    expect(release).toHaveBeenCalledTimes(1);
    port.launchView = jest.fn(async () => undefined);
    expect((await controller.open('android', qa, 'en')).status).toBe('returned');
    expect(port.materialize).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'library-fixture-v1' }));
  });
});