import { Alert, Platform, ToastAndroid } from 'react-native';

/**
 * Visible temporary response for a control whose destination is built in a later step
 * (no control may silently do nothing). Android shows a native toast;
 * iOS (out of scope) falls back to an alert.
 */
export function showPending(message: string): void {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('', message);
  }
}
