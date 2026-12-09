/*
 * Test-only helper: renders a screen in light and in dark and returns what a person can read and use (texts, buttons and
 * fields, in order), so a test can check that the theme changes only the colors (UI audit of 8 Dec 2026, §4.1 and §4.6).
 *
 *   const light = await themeOutline(() => <Screen />, 'light');
 *   expect(await themeOutline(() => <Screen />, 'dark')).toEqual(light);
 */
import type { ReactElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import { applyAppearance } from '../theme';

export type ThemeOutline = { texts: string[]; controls: string[]; inputs: string[] };

const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map(textOf).join(''));

/** Renders `element()` under `scheme`, lets its effects settle, and lists its texts, controls (role and label) and fields. */
export async function themeOutline(element: () => ReactElement, scheme: 'light' | 'dark'): Promise<ThemeOutline> {
  applyAppearance(scheme);
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(element());
  });
  // Two more turns for loads that chain promises (read, then a second read with the result).
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  const texts = r.root.findAll((n) => (n.type as unknown) === 'Text').map(textOf).filter(Boolean);
  const controls = r.root
    .findAll((n) => typeof n.type === 'string' && ['button', 'switch', 'checkbox', 'radio', 'tab', 'link'].includes(String(n.props.accessibilityRole)))
    .map((n) => `${String(n.props.accessibilityRole)}:${String(n.props.accessibilityLabel ?? '')}`);
  const inputs = r.root.findAll((n) => (n.type as unknown) === 'TextInput').map((n) => String(n.props.accessibilityLabel ?? n.props.placeholder ?? ''));
  await act(async () => r.unmount());
  applyAppearance('system');
  return { texts, controls, inputs };
}

/** Light first, then dark: both outlines, for `expect(dark).toEqual(light)`. */
export async function bothThemes(element: () => ReactElement): Promise<{ light: ThemeOutline; dark: ThemeOutline }> {
  const light = await themeOutline(element, 'light');
  const dark = await themeOutline(element, 'dark');
  return { light, dark };
}
