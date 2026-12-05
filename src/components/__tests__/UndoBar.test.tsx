import { act, create, type ReactTestRenderer } from 'react-test-renderer';

jest.mock('../../db/repo', () => ({
  ...jest.requireActual('../../db/repo'),
  undoEntries: jest.fn(),
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('../../theme', () => ({
  font: { body: 16 },
  radius: { lg: 12 },
  spacing: { lg: 16, md: 12, sm: 8 },
  useColors: () => ({ text: '#111111', background: '#ffffff' }),
}));
jest.mock('../typography', () => ({ Text: jest.requireActual('react-native').Text }));

import { undoEntries } from '../../db/repo';
import { useApp } from '../../store/app';
import { UndoBar } from '../UndoBar';

const mockedUndo = undoEntries as jest.MockedFunction<typeof undoEntries>;
const initialState = useApp.getState();
let view: ReactTestRenderer | null = null;

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  useApp.setState(initialState, true);
  useApp.setState({ undo: { message: 'Arroz añadido', ids: [303] }, dataVersion: 0 });
});
afterEach(() => {
  act(() => view?.unmount());
  view = null;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const pressUndo = async () => {
  const button = view!.root.find((node) => node.props.accessibilityRole === 'button');
  await act(async () => {
    await button.props.onPress();
  });
};

describe('UndoBar verified result', () => {
  it('closes and refreshes only after the exact delete succeeds', async () => {
    mockedUndo.mockResolvedValueOnce();
    await act(async () => {
      view = create(<UndoBar />);
    });

    await pressUndo();

    expect(mockedUndo).toHaveBeenCalledWith([303]);
    expect(useApp.getState().undo).toBeNull();
    expect(useApp.getState().dataVersion).toBe(1);
  });

  it('does not let an already queued expiry from offer A dismiss newer offer B', async () => {
    const callbacks: Array<() => void> = [];
    jest.spyOn(globalThis, 'setTimeout').mockImplementation(((callback: () => void) => {
      callbacks.push(callback);
      return callbacks.length;
    }) as typeof setTimeout);
    jest.spyOn(globalThis, 'clearTimeout').mockImplementation(() => undefined);

    await act(async () => {
      view = create(<UndoBar />);
    });
    const expireA = callbacks[0];
    const offerB = { message: 'Lentejas añadidas', ids: [404] };

    act(() => {
      useApp.getState().setUndo(offerB);
    });
    act(() => {
      expireA();
    });

    expect(useApp.getState().undo).toBe(offerB);
  });

  it('does not let the offer expire while the exact delete is still pending', async () => {
    jest.useFakeTimers();
    let finish!: () => void;
    mockedUndo.mockImplementationOnce(() => new Promise<void>((resolve) => {
      finish = resolve;
    }));
    await act(async () => {
      view = create(<UndoBar />);
    });

    const button = view!.root.find((node) => node.props.accessibilityRole === 'button');
    let pending!: Promise<void>;
    await act(async () => {
      pending = button.props.onPress();
      await Promise.resolve();
    });
    act(() => {
      jest.advanceTimersByTime(15_000);
    });

    expect(useApp.getState().undo).toEqual({ message: 'Arroz añadido', ids: [303] });

    await act(async () => {
      finish();
      await pending;
    });
    expect(useApp.getState().undo).toBeNull();
  });

  it('keeps the same token and exposes Retry when deletion fails', async () => {
    mockedUndo.mockRejectedValueOnce(new Error('undo_delete_failed'));
    await act(async () => {
      view = create(<UndoBar />);
    });

    await pressUndo();

    expect(useApp.getState().undo).toEqual({ message: 'Arroz añadido', ids: [303] });
    expect(useApp.getState().dataVersion).toBe(0);
    const text = JSON.stringify(view!.toJSON());
    expect(text).toContain('common.error');
    expect(text).toContain('common.retry');
  });
});
