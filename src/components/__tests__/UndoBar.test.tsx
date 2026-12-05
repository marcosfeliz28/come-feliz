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
  useApp.setState(initialState, true);
  useApp.setState({ undo: { message: 'Arroz añadido', ids: [303] }, dataVersion: 0 });
});
afterEach(() => {
  act(() => view?.unmount());
  view = null;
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
