import { isStorageBusyError, tabBarSidePadding, webThemeColor } from '../webLayout';

describe('tabBarSidePadding', () => {
  it('is 0 on native, whatever the width', () => {
    expect(tabBarSidePadding(1280, 'ios')).toBe(0);
    expect(tabBarSidePadding(1280, 'android')).toBe(0);
  });
  it('is 0 on the web at phone width and up to the content width', () => {
    expect(tabBarSidePadding(390, 'web')).toBe(0);
    expect(tabBarSidePadding(720, 'web')).toBe(0);
  });
  it('centers the bar in a wide browser window', () => {
    expect(tabBarSidePadding(1280, 'web')).toBe(280);
    expect(tabBarSidePadding(1001, 'web')).toBe(140);
  });
});

describe('isStorageBusyError', () => {
  it('recognizes the second-tab storage error', () => {
    const e = new Error(
      "NoModificationAllowedError: Failed to execute 'createSyncAccessHandle' on 'FileSystemFileHandle': Access Handles cannot be created",
    );
    expect(isStorageBusyError(e)).toBe(true);
    expect(isStorageBusyError("Access Handles cannot be created if there is another open Access Handle")).toBe(true);
  });
  it('does not take other failures for it', () => {
    expect(isStorageBusyError(new Error('disk full'))).toBe(false);
    expect(isStorageBusyError(undefined)).toBe(false);
  });
});

describe('webThemeColor', () => {
  it('uses the dark forest in dark mode and the green otherwise', () => {
    expect(webThemeColor('dark')).toBe('#10201B');
    expect(webThemeColor('light')).toBe('#183E33');
    expect(webThemeColor(null)).toBe('#183E33');
  });
});
