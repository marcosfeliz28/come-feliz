/// <reference types="jest" />
import { redirectSystemPath } from '../../app/+native-intent';
import { inAppPath, noteStartupLink, resetStartupLinkForTests, samePath, takeStartupLink } from '../startupLink';

beforeEach(() => resetStartupLinkForTests());

describe('inAppPath', () => {
  it('reads the triple-slash form the QA build receives', () => {
    expect(inAppPath('comefeliz-qa:///workout-exercise?id=squat')).toBe('/workout-exercise?id=squat');
  });
  it('reads the host form and plain paths', () => {
    expect(inAppPath('comefeliz://workout-exercise?id=squat')).toBe('/workout-exercise?id=squat');
    expect(inAppPath('/food?id=1#x')).toBe('/food?id=1');
  });
  it('never holds a URL that is not one of the app’s own links', () => {
    expect(inAppPath('exp+come-feliz://expo-development-client/?url=http%3A%2F%2F10.0.0.2%3A8081')).toBeNull();
    expect(inAppPath('com.googleusercontent.apps.123-abc:/oauth2redirect')).toBeNull();
    expect(inAppPath('https://example.com/supplement?id=zma')).toBeNull();
    expect(inAppPath('exp://192.168.0.2:8081/--/routines')).toBeNull();
    expect(inAppPath('workout-exercise')).toBeNull();
    noteStartupLink('com.googleusercontent.apps.123-abc:/oauth2redirect');
    expect(takeStartupLink()).toBeNull();
  });
  it('ignores the root and empty links', () => {
    expect(inAppPath('comefeliz-qa:///')).toBeNull();
    expect(inAppPath('comefeliz://')).toBeNull();
    expect(inAppPath('')).toBeNull();
  });
});

describe('startup link queue (QA 40 D1)', () => {
  it('holds a link that arrives during startup and gives it back exactly once', () => {
    noteStartupLink('comefeliz-qa:///workout-exercise?id=squat');
    expect(takeStartupLink()).toBe('/workout-exercise?id=squat');
    expect(takeStartupLink()).toBeNull();
  });
  it('keeps the latest link when several arrive', () => {
    noteStartupLink('comefeliz:///routines');
    noteStartupLink('comefeliz:///weight');
    expect(takeStartupLink()).toBe('/weight');
  });
  it('stops holding links once the app has started: expo-router handles them', () => {
    expect(takeStartupLink()).toBeNull();
    noteStartupLink('comefeliz:///routines');
    expect(takeStartupLink()).toBeNull();
  });
  it('does not hold a link to the root', () => {
    noteStartupLink('comefeliz-qa:///');
    expect(takeStartupLink()).toBeNull();
  });
  it('+native-intent notes the link and passes it on unchanged, without waiting', () => {
    const url = 'comefeliz-qa:///workout-exercise?id=squat';
    expect(redirectSystemPath({ path: url, initial: true })).toBe(url);
    expect(takeStartupLink()).toBe('/workout-exercise?id=squat');
  });
  it('samePath ignores the query and a trailing slash, so a link that survived is not pushed twice', () => {
    expect(samePath('/workout-exercise?id=squat', '/workout-exercise')).toBe(true);
    expect(samePath('/workout-exercise/', '/workout-exercise')).toBe(true);
    expect(samePath('/workout-exercise?id=squat', '/')).toBe(false);
  });
});
