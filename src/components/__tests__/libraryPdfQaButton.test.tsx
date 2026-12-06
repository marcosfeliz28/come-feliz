import { Alert } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { LibraryPdfViewerBusyError, type LibraryPdfPort } from '../../lib/libraryPdf';
import { LibraryPdfQaButton } from '../LibraryPdfQaButton';

jest.mock('expo-application', () => ({ applicationId: 'com.marcosfeliz.comefeliz.qa' }));
jest.mock('react-native/Libraries/Utilities/Platform', () => ({ __esModule: true, default: { OS: 'android', select: (o: Record<string, unknown>) => o.android ?? o.default } }));
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
const mockRelease = jest.fn(async () => undefined);
let mockLaunch: () => Promise<void> = async () => undefined;
const port: LibraryPdfPort = {
  materialize: async () => ({ contentUri: 'content://qa/cache/test.pdf', release: mockRelease }),
  launchView: () => mockLaunch(),
};

function button(tree: ReactTestRenderer) {
  return tree.root.find((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function');
}
function busy(tree: ReactTestRenderer) {
  return !!button(tree).props.accessibilityState?.busy || !!button(tree).props.disabled;
}

describe('LibraryPdfQaButton (D1)', () => {
  it('drops «ocupado» without any alert once the port settles after an unknown viewer result', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    let settle!: () => void;
    mockLaunch = () => new Promise<void>((resolve) => { settle = resolve; });
    let tree!: ReactTestRenderer;
    await act(async () => { tree = create(<LibraryPdfQaButton loadPort={async () => port} />); });
    await act(async () => { button(tree).props.onPress(); });
    expect(busy(tree)).toBe(true);
    await act(async () => { settle(); }); // What the adapter does on foreground return or timeout.
    expect(busy(tree)).toBe(false);
    expect(mockRelease).toHaveBeenCalledTimes(1);
    expect(alert).not.toHaveBeenCalled();
  });

  it('asks to close a viewer that still holds the native slot (not the missing-viewer alert)', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    alert.mockClear();
    mockLaunch = async () => { throw new LibraryPdfViewerBusyError(); };
    let tree!: ReactTestRenderer;
    await act(async () => { tree = create(<LibraryPdfQaButton loadPort={async () => port} />); });
    await act(async () => { button(tree).props.onPress(); });
    expect(busy(tree)).toBe(false);
    expect(alert).toHaveBeenCalledWith('diagnostics.pdfQaViewerOpen');
  });
});
