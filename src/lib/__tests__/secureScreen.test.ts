/// <reference types="jest" />
/*
 * L3-41 (CL-061): FLAG_SECURE only while a progress-photo screen is in front. The holders are counted, so moving between two
 * protected screens never uncovers the photos, and the flag goes when the last one leaves. Not Android: nothing happens.
 */
import { Platform } from 'react-native';

import { holdSecureScreen, setSecureScreenNativeForTests, type SecureScreenNative } from '../secureScreen';

const fake = () => {
  const calls: string[] = [];
  const n: SecureScreenNative = { enable: jest.fn(async () => void calls.push('on')), disable: jest.fn(async () => void calls.push('off')) };
  return { n, calls };
};

afterEach(() => setSecureScreenNativeForTests(undefined));

it('turns the flag on with the first screen and off only after the last one leaves, whatever the order', () => {
  const { n, calls } = fake();
  setSecureScreenNativeForTests(n);
  const photos = holdSecureScreen();
  const exportScreen = holdSecureScreen(); // focus of the next screen arrives before the blur of the first
  photos();
  expect(calls).toEqual(['on']);
  exportScreen();
  expect(calls).toEqual(['on', 'off']);
});

it('releasing twice counts once', () => {
  const { n, calls } = fake();
  setSecureScreenNativeForTests(n);
  const a = holdSecureScreen();
  const b = holdSecureScreen();
  a();
  a();
  expect(calls).toEqual(['on']);
  b();
  expect(calls).toEqual(['on', 'off']);
});

it('without the native module (iPhone, web, an old build) it does nothing and never throws', () => {
  setSecureScreenNativeForTests(null);
  expect(() => holdSecureScreen()()).not.toThrow();
});

it('a failing native call is swallowed', async () => {
  setSecureScreenNativeForTests({ enable: async () => { throw new Error('no activity'); }, disable: async () => { throw new Error('no activity'); } });
  expect(() => holdSecureScreen()()).not.toThrow();
  await new Promise((r) => setTimeout(r, 0));
});

it('looks for the module only on Android', () => {
  const os = Platform.OS;
  Object.defineProperty(Platform, 'OS', { get: () => 'ios', configurable: true });
  try {
    setSecureScreenNativeForTests(undefined);
    // On iPhone nothing is looked up, so nothing can be turned on.
    expect(() => holdSecureScreen()()).not.toThrow();
  } finally {
    Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
  }
});
