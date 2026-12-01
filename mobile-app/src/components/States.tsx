import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors, space } from '@/lib/theme';
import { Button } from './Button';
import { Txt } from './Txt';

export function Loading() {
  return (
    <View style={s.center}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={s.center}>
      <Txt v="h2" style={{ textAlign: 'center' }}>Couldn’t load this</Txt>
      <Txt v="small" style={{ textAlign: 'center', marginVertical: space.md }}>{message}</Txt>
      {onRetry ? <Button title="Try again" kind="line" onPress={onRetry} /> : null}
    </View>
  );
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <View style={s.center}>
      <Txt v="h2" style={{ textAlign: 'center' }}>{title}</Txt>
      {body ? <Txt v="small" style={{ textAlign: 'center', marginTop: space.sm, marginBottom: space.lg }}>{body}</Txt> : null}
      {action}
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xxl, backgroundColor: colors.ground, minHeight: 300 },
});
