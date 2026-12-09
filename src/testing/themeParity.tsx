/*
 * Test helper (not a test): renders a screen in the light and in the dark theme and returns what a person meets, in order —
 * every text, every element with an accessibility role (role and label) and every text field's label — so a test can check
 * that the theme changes only the colors (owner: light and dark keep the same structure; UI audit of 8 Dec 2026, §4.1).
 */
import type { ReactElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import { applyAppearance } from '../theme';

export type ScreenOutline = { texts: string[]; roles: string[]; inputs: string[] };

const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map(textOf).join(''));

/** Lets pending promises (the screen's loads) settle. */
export const settle = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });

/** What one rendering of `element` shows in `scheme`. */
export async function outlineOf(element: () => ReactElement, scheme: 'light' | 'dark'): Promise<ScreenOutline> {
  applyAppearance(scheme);
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(element());
  });
  await settle();
  await settle();
  const host = (n: ReactTestInstance) => typeof n.type === 'string';
  const texts = r.root.findAll((n) => (n.type as unknown) === 'Text').map(textOf).filter(Boolean);
  const roles = r.root.findAll((n) => host(n) && !!n.props.accessibilityRole).map((n) => `${String(n.props.accessibilityRole)}:${String(n.props.accessibilityLabel ?? '')}`);
  const inputs = r.root.findAll((n) => (n.type as unknown) === 'TextInput').map((n) => String(n.props.accessibilityLabel ?? n.props.placeholder ?? ''));
  await act(async () => r.unmount());
  return { texts, roles, inputs };
}

/** The light and the dark outline of `element`; the theme goes back to «system» after. */
export async function bothThemes(element: () => ReactElement): Promise<{ light: ScreenOutline; dark: ScreenOutline }> {
  try {
    const light = await outlineOf(element, 'light');
    const dark = await outlineOf(element, 'dark');
    return { light, dark };
  } finally {
    applyAppearance('system');
  }
}
