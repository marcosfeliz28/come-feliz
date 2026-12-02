import { AREA_ROUTES, areaEntry, backOrHome, goHome, handleAndroidBack, sanitizeReturnTo } from '../navigation';

describe('global Home navigation contract', () => {
  test('a guest enters contextual setup without mounting the private area', () => {
    expect(areaEntry('movement', false)).toEqual({
      pathname: '/onboarding',
      params: { returnTo: AREA_ROUTES.movement },
    });
  });

  test('a returning person enters the requested area directly', () => {
    expect(areaEntry('macros', true)).toBe('/today');
    expect(areaEntry('plans', true)).toBe('/plans');
  });

  test('returnTo accepts only shell routes', () => {
    expect(sanitizeReturnTo('/log')).toBe('/log');
    expect(sanitizeReturnTo(['/training', '/plans'])).toBe('/training');
    expect(sanitizeReturnTo('/intake?serviceId=private')).toBe('/');
    expect(sanitizeReturnTo('https://example.com')).toBe('/');
    expect(sanitizeReturnTo(undefined)).toBe('/');
  });

  test('header Back uses history and otherwise replaces with Home', () => {
    const back = jest.fn();
    const replace = jest.fn();

    backOrHome({ canGoBack: () => true, back, replace });
    expect(back).toHaveBeenCalledTimes(1);
    expect(replace).not.toHaveBeenCalled();

    backOrHome({ canGoBack: () => false, back, replace });
    expect(replace).toHaveBeenCalledWith('/');
  });

  test('Home dismisses the area stack to the unique root', () => {
    const dismissTo = jest.fn();
    goHome({ dismissTo });
    expect(dismissTo).toHaveBeenCalledWith('/');
  });

  test('Android Back falls back to Home only for a history-less deep link', () => {
    const replace = jest.fn();
    expect(handleAndroidBack('/today', { canGoBack: () => false, replace })).toBe(true);
    expect(replace).toHaveBeenCalledWith('/');

    replace.mockClear();
    expect(handleAndroidBack('/', { canGoBack: () => false, replace })).toBe(false);
    expect(handleAndroidBack('/today', { canGoBack: () => true, replace })).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });
});
