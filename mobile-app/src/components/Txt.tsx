import { Text, type TextProps } from 'react-native';
import { colors, fonts } from '@/lib/theme';

type Variant = 'display' | 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'eyebrow' | 'label';

const styles = {
  display: { fontFamily: fonts.serif, fontSize: 38, lineHeight: 42, letterSpacing: -0.6, color: colors.ink },
  h1: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 33, letterSpacing: -0.3, color: colors.ink },
  h2: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 27, color: colors.ink },
  h3: { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 21, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
  eyebrow: { fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' as const, color: colors.brass },
  label: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.ink },
};

export function Txt({ v = 'body', style, ...rest }: TextProps & { v?: Variant }) {
  return <Text {...rest} style={[styles[v], style]} />;
}
