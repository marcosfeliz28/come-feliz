import { Platform, type View } from 'react-native';
import { saveDietImage } from '../saveDietImage';

const mockCapture = jest.fn();
const mockRelease = jest.fn();
const mockWrite = jest.fn();
const mockDelete = jest.fn();
const mockCreate = jest.fn(() => ({ write: mockWrite, delete: mockDelete }));
const mockPick = jest.fn();
const mockShare = jest.fn();

jest.mock('react-native-view-shot', () => ({
  captureRef: (...args: unknown[]) => mockCapture(...args),
  releaseCapture: (...args: unknown[]) => mockRelease(...args),
}));
jest.mock('expo-file-system', () => ({
  Directory: { pickDirectoryAsync: () => mockPick() },
  File: class { async bytes() { return new Uint8Array([137, 80, 78, 71]); } },
}));
jest.mock('expo-sharing', () => ({ isAvailableAsync: async () => true, shareAsync: (...args: unknown[]) => mockShare(...args) }));
jest.mock('../heavyMedia', () => ({ withHeavyMediaReleased: (fn: () => unknown) => fn() }));

const view = {} as View;
const save = () => saveDietImage(view, '2027-01-01', 'Download');
beforeEach(() => {
  jest.clearAllMocks();
  jest.replaceProperty(Platform, 'OS', 'android');
  mockCapture.mockResolvedValue('file:///temp.png');
  mockPick.mockResolvedValue({ createFile: mockCreate });
});
afterEach(() => jest.restoreAllMocks());

it('writes the selected day as PNG in the chosen folder and never puts a name in the path', async () => {
  await expect(save()).resolves.toBe('saved');
  expect(mockCapture).toHaveBeenCalledWith(view, { format: 'png', result: 'tmpfile', fileName: 'come-feliz-2027-01-01' });
  expect(mockCreate).toHaveBeenCalledWith('come-feliz-2027-01-01', 'image/png');
  expect(mockWrite).toHaveBeenCalledWith(new Uint8Array([137, 80, 78, 71]));
  expect(mockRelease).toHaveBeenCalledWith('file:///temp.png');
  expect(mockShare).not.toHaveBeenCalled();
});

it('releases the temporary image when the folder picker is cancelled', async () => {
  mockPick.mockRejectedValueOnce({ code: 'ERR_PICKER_CANCELLED' });
  await expect(save()).resolves.toBe('cancelled');
  expect(mockCreate).not.toHaveBeenCalled();
  expect(mockRelease).toHaveBeenCalledTimes(1);
});

it('propagates write errors and cleans up the incomplete document', async () => {
  mockWrite.mockImplementationOnce(() => { throw new Error('disk'); });
  await expect(save()).rejects.toThrow('disk');
  expect(mockDelete).toHaveBeenCalledTimes(1);
  expect(mockRelease).toHaveBeenCalledTimes(1);
});

it('does not conflate failure with user cancellation or success', async () => {
  mockPick.mockRejectedValueOnce(new Error('permissions'));
  await expect(save()).rejects.toThrow('permissions');
  expect(mockCreate).not.toHaveBeenCalled();
  expect(mockRelease).toHaveBeenCalledTimes(1);
});

it('offers the system sheet on iOS without claiming it was saved', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  await expect(save()).resolves.toBe('handedOff');
  expect(mockShare).toHaveBeenCalledWith('file:///temp.png', expect.objectContaining({ mimeType: 'image/png', UTI: 'public.png' }));
  expect(mockRelease).toHaveBeenCalledTimes(1);
  expect(mockPick).not.toHaveBeenCalled();
});
