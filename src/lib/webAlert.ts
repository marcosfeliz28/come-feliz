import { Alert, type AlertButton, Platform } from 'react-native';

type Dialogs = {
  alert: (text: string) => void;
  confirm: (text: string) => boolean;
  /** Runs the chosen button's handler after the dialog closes, as on a phone. */
  later: (run: () => void) => void;
};

/**
 * On the web, React Native's `Alert.alert` does nothing, so every confirmation (delete, restore,
 * leave without saving) would silently do nothing. This maps it to the browser's own dialogs: a
 * message with no choice is `alert`; a choice is one `confirm` per action («Aceptar» runs it), and
 * the cancel button's handler runs when none was chosen.
 */
export function browserAlert(dialogs: Dialogs) {
  return (title: string, message?: string, buttons?: AlertButton[]) => {
    const text = message ? `${title}\n\n${message}` : title;
    const list = buttons ?? [];
    const cancel = list.find((b) => b.style === 'cancel');
    const actions = list.filter((b) => b !== cancel);
    const run = (button: AlertButton | undefined) => {
      const onPress = button?.onPress;
      if (onPress) dialogs.later(() => onPress());
    };
    if (actions.length === 0 || (actions.length === 1 && !cancel)) {
      dialogs.alert(text);
      run(actions[0] ?? cancel);
      return;
    }
    if (actions.length === 1) {
      run(dialogs.confirm(text) ? actions[0] : cancel);
      return;
    }
    run(actions.find((action) => dialogs.confirm(`${text}\n\n${action.text ?? ''}`)) ?? cancel);
  };
}

/** Called once at startup; does nothing outside the browser. */
export function installWebAlert() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  Alert.alert = browserAlert({
    alert: (text) => window.alert(text),
    confirm: (text) => window.confirm(text),
    later: (run) => setTimeout(run, 0),
  });
}
