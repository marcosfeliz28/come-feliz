import { AccessibilityInfo } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { undoEntries } from '../../db/repo';
import i18n from '../../i18n';
import { useApp } from '../../store/app';
import { UndoBar } from '../UndoBar';

jest.mock('../../db/repo', () => ({
  ...jest.requireActual('../../db/repo'),
  undoEntries: jest.fn(),
}));
jest.mock('../../theme', () => ({
  font: { body: 16 },
  radius: { lg: 12 },
  spacing: { lg: 16, md: 12, sm: 8 },
  useColors: () => ({ text: '#111111', background: '#ffffff' }),
}));
jest.mock('../typography', () => ({ Text: jest.requireActual('react-native').Text }));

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
    const callbacks: (() => void)[] = [];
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
    expect(text).toContain(i18n.t('common.undoFailed'));
    expect(text).toContain(i18n.t('common.retry'));
  });

  const byLabel = (label: string) =>
    view!.root.findAll((node) => node.props.accessibilityRole === 'button' && node.props.accessibilityLabel === label)[0];

  it('announces a failed undo and can be closed, after a failed retry too', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
    mockedUndo.mockRejectedValueOnce(new Error('undo_delete_failed')).mockRejectedValueOnce(new Error('again'));
    await act(async () => {
      view = create(<UndoBar />);
    });
    expect(byLabel(i18n.t('common.undoDismissA11y'))).toBeUndefined();

    await pressUndo();
    expect(announce).toHaveBeenCalledWith(i18n.t('common.undoFailed'));
    await act(async () => {
      await byLabel(i18n.t('common.retry')).props.onPress();
    });
    expect(mockedUndo).toHaveBeenCalledTimes(2);
    expect(announce).toHaveBeenCalledTimes(2);
    expect(useApp.getState().undo).toEqual({ message: 'Arroz añadido', ids: [303] });

    const close = byLabel(i18n.t('common.undoDismissA11y'));
    expect(close.props.style).toMatchObject({ minHeight: 48, minWidth: 48 });
    act(() => {
      close.props.onPress();
    });
    expect(useApp.getState().undo).toBeNull();
    expect(view!.toJSON()).toBeNull();
  });

  it('does not stay stuck after a failed undo: it goes away by itself', async () => {
    jest.useFakeTimers();
    jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
    mockedUndo.mockRejectedValueOnce(new Error('undo_delete_failed'));
    await act(async () => {
      view = create(<UndoBar />);
    });
    await pressUndo();
    act(() => {
      jest.advanceTimersByTime(15_000);
    });
    // Retry still offered for a while…
    expect(useApp.getState().undo).toEqual({ message: 'Arroz añadido', ids: [303] });
    act(() => {
      jest.advanceTimersByTime(30_000);
    });
    // …but never forever.
    expect(useApp.getState().undo).toBeNull();
  });

  it('closing a failed offer never dismisses a newer one', async () => {
    jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
    mockedUndo.mockRejectedValueOnce(new Error('undo_delete_failed'));
    await act(async () => {
      view = create(<UndoBar />);
    });
    await pressUndo();
    // The handler of A's bar, as a press queued before B arrived would run it.
    const closeA = byLabel(i18n.t('common.undoDismissA11y')).props.onPress as () => void;
    const offerB = { message: 'Lentejas añadidas', ids: [404] };
    act(() => {
      useApp.getState().setUndo(offerB);
    });
    act(() => {
      closeA();
    });
    expect(useApp.getState().undo).toBe(offerB);
  });
});
