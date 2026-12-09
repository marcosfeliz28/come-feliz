import { KEYBOARD_REVEAL_MARGIN, keyboardOverlap, keyboardTop, revealScrollDelta, revealStart, scrollAfterKeyboardHide } from '../keyboardReveal';

// QA encargo 46 on the ZTE: 720 × 1600 px at density 2 = 360 × 800 dp. The app bar ends at 93 dp (186 px), the keyboard
// starts at 545 dp (1090 px in f4-teclado.png), and the window is not resized (edge to edge): the scroll area keeps 93–800.
const VIEWPORT = { viewportTop: 93, viewportBottom: 800 };
const KB_TOP = 545;
const visibleBottom = KB_TOP - KEYBOARD_REVEAL_MARGIN;
const visibleTop = VIEWPORT.viewportTop + KEYBOARD_REVEAL_MARGIN;

describe('keyboardTop', () => {
  it('takes screenY when React Native gives it', () => {
    expect(keyboardTop({ screenY: 545, height: 255 }, 800)).toBe(545);
  });
  it('works it out from the height when screenY is the bottom of the screen or missing', () => {
    expect(keyboardTop({ screenY: 800, height: 255 }, 800)).toBe(545);
    expect(keyboardTop({ height: 255 }, 800)).toBe(545);
    expect(keyboardTop({}, 800)).toBe(800);
  });
});

describe('keyboardOverlap', () => {
  it('is the part of the scroll area under the keyboard when the window is not resized (edge to edge)', () => {
    expect(keyboardOverlap(800, KB_TOP)).toBe(255);
  });
  it('is 0 when the window was resized and the area already ends at the keyboard', () => {
    expect(keyboardOverlap(545, KB_TOP)).toBe(0);
  });
});

describe('revealScrollDelta', () => {
  it('text size Normal: the reps row (under the keyboard, as Maestro leaves it) and «Anotar serie» end above the keyboard', () => {
    // Where flow 4 left them in f4-fallo.png: the fields at 640 dp (75 tall), the button under them (52 dp).
    const region = { regionTop: 640, regionBottom: 779, focusTop: 640, focusBottom: 715 };
    const delta = revealScrollDelta({ ...region, ...VIEWPORT, keyboardTop: KB_TOP });
    expect(delta).toBe(779 - visibleBottom);
    expect(region.regionBottom - delta).toBeLessThanOrEqual(visibleBottom);
    expect(region.focusTop - delta).toBeGreaterThanOrEqual(visibleTop);
  });

  it('text size Muy grande: the taller fields, the long error and the button still fit between the app bar and the keyboard', () => {
    // «Muy grande» is TEXT_SCALES.xlarge = 1.35 (src/theme): label ≈ 27 dp + 4 + input 54 dp (12 + 30 + 12) = an 85 dp row;
    // then the workout.inputError text after a failed save (≈ 5 lines × 27 dp on a 296 dp wide card = 135 dp) and the
    // button (≈ 56 dp), with 12 dp gaps: 85 + 12 + 135 + 12 + 56 = 300 dp, against 545 − 12 − (93 + 12) = 428 dp of room.
    const region = { regionTop: 640, regionBottom: 940, focusTop: 640, focusBottom: 725 };
    const delta = revealScrollDelta({ ...region, ...VIEWPORT, keyboardTop: KB_TOP });
    expect(region.regionBottom - delta).toBe(visibleBottom);
    expect(region.focusTop - delta).toBeGreaterThanOrEqual(visibleTop);
  });

  it('does not move a form that already shows above the keyboard', () => {
    expect(revealScrollDelta({ regionTop: 200, regionBottom: 400, focusTop: 200, focusBottom: 280, ...VIEWPORT, keyboardTop: KB_TOP })).toBe(0);
  });

  it('brings down a form scrolled above the top of the area', () => {
    expect(revealScrollDelta({ regionTop: 40, regionBottom: 180, focusTop: 40, focusBottom: 115, ...VIEWPORT, keyboardTop: KB_TOP })).toBe(40 - visibleTop);
  });

  it('a form taller than the room left: the focused field goes to the top', () => {
    const delta = revealScrollDelta({ regionTop: 400, regionBottom: 1000, focusTop: 700, focusBottom: 800, ...VIEWPORT, keyboardTop: KB_TOP });
    expect(delta).toBe(700 - visibleTop);
  });

  it('a resized window (no overlap) is handled the same way, inside the smaller area', () => {
    const delta = revealScrollDelta({ regionTop: 500, regionBottom: 640, focusTop: 500, focusBottom: 575, viewportTop: 93, viewportBottom: 545, keyboardTop: KB_TOP });
    expect(delta).toBe(640 - visibleBottom);
  });
});

describe('scrollAfterKeyboardHide (QA encargo 51/52: the page jumped to the end when the keyboard closed)', () => {
  it('goes back to where the page was before the reveal when the person has not scrolled since', () => {
    expect(scrollAfterKeyboardHide({ from: 300, to: 515 }, 515)).toBe(300);
    expect(scrollAfterKeyboardHide({ from: 300, to: 515 }, 513)).toBe(300);
  });
  it('leaves the page alone when the person scrolled, or when the reveal did not move it', () => {
    expect(scrollAfterKeyboardHide({ from: 300, to: 515 }, 40)).toBeNull();
    expect(scrollAfterKeyboardHide(null, 515)).toBeNull();
  });
});

describe('revealStart', () => {
  it('keeps the first «before» while the page stays where the reveals leave it', () => {
    expect(revealStart(null, 0)).toBe(0);
    expect(revealStart({ from: 0, to: 100 }, 100)).toBe(0);
  });
  it('after the person scrolls (to 600) and taps a lower field, closing the keyboard goes back to 600, not to the top', () => {
    const second = { from: revealStart({ from: 0, to: 100 }, 600), to: 750 };
    expect(second.from).toBe(600);
    expect(scrollAfterKeyboardHide(second, 750)).toBe(600);
  });
});
