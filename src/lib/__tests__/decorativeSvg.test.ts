import { decorativeSvgProps } from '../decorativeSvg';

describe('decorativeSvg', () => {
  it('exports decorativeSvgProps object', () => {
    expect(decorativeSvgProps).toBeDefined();
    expect(typeof decorativeSvgProps).toBe('object');
  });

  it('has accessible or aria-hidden property', () => {
    const props = decorativeSvgProps;
    // En web: aria-hidden: true; en native: accessible: false
    const hasAccessible = 'accessible' in props;
    const hasAriaHidden = 'aria-hidden' in props;
    expect(hasAccessible || hasAriaHidden).toBe(true);
  });
});