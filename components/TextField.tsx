import { EyeIcon, EyeSlashIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type KeyboardTypeOptions,
  type TextInputProps,
} from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { colors, fonts, radii, spacing } from '../theme';

const FOCUS_EASE = Easing.bezier(0.4, 0, 0.2, 1);
const FOCUS_DURATION = 200;

type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  textContentType?: TextInputProps['textContentType'];
  autoComplete?: TextInputProps['autoComplete'];
};

export function TextField({
  label,
  value,
  onChangeText,
  error,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'none',
  textContentType,
  autoComplete,
}: TextFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPasswordField = Boolean(secureTextEntry);
  const focusProgress = useSharedValue(0);

  useEffect(() => {
    if (error) {
      focusProgress.value = withTiming(0, { duration: FOCUS_DURATION, easing: FOCUS_EASE });
    }
  }, [error, focusProgress]);

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: error
      ? colors.danger
      : interpolateColor(focusProgress.value, [0, 1], [colors.border, colors.accent]),
  }));

  return (
    <Animated.View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Animated.View style={[styles.inputRow, borderStyle]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => {
            focusProgress.value = withTiming(1, { duration: FOCUS_DURATION, easing: FOCUS_EASE });
          }}
          onBlur={() => {
            focusProgress.value = withTiming(0, { duration: FOCUS_DURATION, easing: FOCUS_EASE });
          }}
          secureTextEntry={isPasswordField && !isPasswordVisible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          textContentType={textContentType}
          autoComplete={autoComplete}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        {isPasswordField && (
          <Pressable
            onPress={() => setIsPasswordVisible((visible) => !visible)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}>
            {isPasswordVisible ? (
              <EyeSlashIcon size={20} color={colors.textMuted} />
            ) : (
              <EyeIcon size={20} color={colors.textMuted} />
            )}
          </Pressable>
        )}
      </Animated.View>
      {error && <Text style={styles.error}>{error}</Text>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: colors.textSecondary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 52,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    backgroundColor: colors.chipBackground,
  },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.textPrimary,
  },
  error: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.danger,
  },
});
