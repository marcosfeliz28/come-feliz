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
  it('drops «ocupado» without any alert once the launch settles, and keeps the copied file', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    let settle!: () => void;
    mockLaunch = () => new Promise<void>((resolve) => { settle = resolve; });
    let tree!: ReactTestRenderer;
    await act(async () => { tree = create(<LibraryPdfQaButton loadPort={async () => port} />); });
    await act(async () => { button(tree).props.onPress(); });
    expect(busy(tree)).toBe(true);
    await act(async () => { settle(); }); // New-task launch: Android answers RESULT_CANCELED at once.
    expect(busy(tree)).toBe(false);
    expect(mockRelease).not.toHaveBeenCalled();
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
    // The sentence is the alert message, not its title (Android cut the title: «Ciérralo y vue…», QA 35).
    expect(alert).toHaveBeenCalledWith('diagnostics.pdfQaOpen', 'diagnostics.pdfQaViewerOpen');
  });
});
