/*
 * QA encargo 51: a failed «Guardar» brings the first field in error into view, focuses it when it is a text box and says
 * its message. The pure part (order, offset, words) and the reveal with stand-in scroll views and fields.
 */
import { AccessibilityInfo } from 'react-native';

import { revealError } from '../../components/formErrorFocus';
import { ERROR_BACK_BAR_HEIGHT, ERROR_SCROLL_MARGIN, errorAnnouncement, errorScrollY, firstInvalid } from '../formErrors';

describe('formErrors', () => {
  it('picks the first field in error in the screen order, not the object order', () => {
    expect(firstInvalid(['name', 'kcal', 'fat'] as const, { fat: 'x', kcal: 'y' })).toBe('kcal');
    expect(firstInvalid(['name', 'kcal'] as const, { name: null, kcal: false })).toBeNull();
  });

  it('leaves room for the label and never scrolls above the start', () => {
    expect(errorScrollY(500)).toBe(500 - ERROR_SCROLL_MARGIN);
    expect(errorScrollY(500, 24)).toBe(476);
    expect(errorScrollY(10)).toBe(0);
    expect(500 - errorScrollY(500)).toBeGreaterThanOrEqual(ERROR_BACK_BAR_HEIGHT + 16);
    expect(errorScrollY(Number.NaN)).toBe(0);
  });

  it('names the field unless the message already does', () => {
    expect(errorAnnouncement('Nombre', 'Obligatorio')).toBe('Nombre: Obligatorio');
    expect(errorAnnouncement('Peso', 'Escribe un peso entre 30 y 300 kg')).toBe('Escribe un peso entre 30 y 300 kg');
    expect(errorAnnouncement(undefined, 'Obligatorio')).toBe('Obligatorio');
  });
});

describe('revealError', () => {
  let announce: jest.SpyInstance;
  beforeEach(() => {
    announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
  });
  afterEach(() => announce.mockRestore());

  const scroll = () => ({ scrollTo: jest.fn(), getInnerViewRef: () => 'inner' });

  it('scrolls to the text box, focuses it and says the message', () => {
    const s = scroll();
    const field = { measureLayout: jest.fn((_rel: unknown, ok: (x: number, y: number) => void) => ok(0, 900)), focus: jest.fn(), isFocused: () => true };
    revealError(s, field, 'Obligatorio');
    expect(field.measureLayout).toHaveBeenCalledWith('inner', expect.any(Function), expect.any(Function));
    expect(s.scrollTo).toHaveBeenCalledWith({ y: 900 - ERROR_SCROLL_MARGIN, animated: true });
    // Focused even when it already had the focus (keyboard closed with Back): the scroll above still brings it up.
    expect(field.focus).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith('Obligatorio');
  });

  it('a checkbox or a note is scrolled to, never focused', () => {
    const s = scroll();
    const box = { measureLayout: (_rel: unknown, ok: (x: number, y: number) => void) => ok(0, 300), focus: jest.fn() };
    revealError(s, box, 'Confirma tu edad', false);
    expect(s.scrollTo).toHaveBeenCalledWith({ y: 300 - ERROR_SCROLL_MARGIN, animated: false });
    expect(box.focus).not.toHaveBeenCalled();
  });

  it('without a scroll view or a measurable field it still focuses and announces', () => {
    const field = { focus: jest.fn(), isFocused: () => false };
    revealError(null, field, 'Obligatorio');
    expect(field.focus).toHaveBeenCalledTimes(1);
    const throwing = { measureLayout: () => { throw new Error('not laid out'); }, focus: jest.fn(), isFocused: () => false };
    expect(() => revealError(scroll(), throwing, 'x')).not.toThrow();
    expect(throwing.focus).toHaveBeenCalledTimes(1);
    revealError(scroll(), undefined, 'Solo el mensaje');
    expect(announce).toHaveBeenLastCalledWith('Solo el mensaje');
  });
});
