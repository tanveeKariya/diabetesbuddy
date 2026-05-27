import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TextInputProps,
} from 'react-native';
import { Colors, BorderRadius, Shadow, Spacing, TextStyles } from '../theme';

// ─── Primary Button ───────────────────────────────────────────────────────────

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  style,
  fullWidth = true,
}) => {
  const variantStyles = {
    primary: {
      bg: Colors.primary[600],
      text: '#FFFFFF',
      border: 'transparent',
      activeBg: Colors.primary[700],
    },
    secondary: {
      bg: Colors.teal[500],
      text: '#FFFFFF',
      border: 'transparent',
      activeBg: Colors.teal[600],
    },
    outline: {
      bg: 'transparent',
      text: Colors.primary[600],
      border: Colors.primary[300],
      activeBg: Colors.primary[50],
    },
    ghost: {
      bg: Colors.primary[50],
      text: Colors.primary[600],
      border: 'transparent',
      activeBg: Colors.primary[100],
    },
    danger: {
      bg: Colors.error,
      text: '#FFFFFF',
      border: 'transparent',
      activeBg: '#DC2626',
    },
  };

  const sizeStyles = {
    sm: { paddingVertical: 8, paddingHorizontal: 14, fontSize: 13, height: 36 },
    md: { paddingVertical: 12, paddingHorizontal: 20, fontSize: 15, height: 48 },
    lg: { paddingVertical: 16, paddingHorizontal: 24, fontSize: 16, height: 56 },
  };

  const vs = variantStyles[variant];
  const ss = sizeStyles[size];
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.button,
        {
          backgroundColor: vs.bg,
          borderColor: vs.border,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          height: ss.height,
          paddingHorizontal: ss.paddingHorizontal,
          opacity: isDisabled ? 0.6 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        variant !== 'ghost' && variant !== 'outline' && Shadow.blue,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={vs.text} />
      ) : (
        <View style={styles.buttonContent}>
          {icon && iconPosition === 'left' && (
            <View style={styles.buttonIcon}>{icon}</View>
          )}
          <Text style={[styles.buttonText, { color: vs.text, fontSize: ss.fontSize }]}>
            {title}
          </Text>
          {icon && iconPosition === 'right' && (
            <View style={styles.buttonIcon}>{icon}</View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

// ─── Input Field ──────────────────────────────────────────────────────────────

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  containerStyle,
  style,
  ...props
}) => {
  const [focused, setFocused] = React.useState(false);

  const borderColor = error
    ? Colors.error
    : focused
    ? Colors.primary[400]
    : Colors.border;

  return (
    <View style={[styles.inputContainer, containerStyle]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          {
            borderColor,
            backgroundColor: focused ? Colors.primary[50] : Colors.surfaceVariant,
          },
        ]}
      >
        {leftIcon && <View style={styles.inputIconLeft}>{leftIcon}</View>}
        <TextInput
          style={[
            styles.input,
            { paddingLeft: leftIcon ? 0 : Spacing[4] },
            { paddingRight: rightIcon ? 0 : Spacing[4] },
            style as TextStyle,
          ]}
          placeholderTextColor={Colors.textTertiary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {rightIcon && <View style={styles.inputIconRight}>{rightIcon}</View>}
      </View>
      {error && <Text style={styles.inputError}>{error}</Text>}
      {helperText && !error && <Text style={styles.inputHelper}>{helperText}</Text>}
    </View>
  );
};

// ─── Badge ────────────────────────────────────────────────────────────────────

interface BadgeProps {
  label: string;
  color?: string;
  backgroundColor?: string;
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  color = Colors.primary[600],
  backgroundColor,
  size = 'md',
  style,
}) => (
  <View
    style={[
      styles.badge,
      {
        backgroundColor: backgroundColor || color + '15',
        paddingHorizontal: size === 'sm' ? 8 : 12,
        paddingVertical: size === 'sm' ? 2 : 4,
      },
      style,
    ]}
  >
    <Text style={[styles.badgeText, { color, fontSize: size === 'sm' ? 10 : 12 }]}>
      {label}
    </Text>
  </View>
);

// ─── Divider ──────────────────────────────────────────────────────────────────

export const Divider: React.FC<{ style?: ViewStyle; text?: string }> = ({ style, text }) => (
  <View style={[styles.dividerContainer, style]}>
    <View style={styles.dividerLine} />
    {text && <Text style={styles.dividerText}>{text}</Text>}
    {text && <View style={styles.dividerLine} />}
  </View>
);

// ─── Section Header ───────────────────────────────────────────────────────────

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  actionLabel,
  onAction,
  style,
}) => (
  <View style={[styles.sectionHeader, style]}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {actionLabel && onAction && (
      <TouchableOpacity onPress={onAction}>
        <Text style={styles.sectionAction}>{actionLabel}</Text>
      </TouchableOpacity>
    )}
  </View>
);

// ─── Empty State ──────────────────────────────────────────────────────────────

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = '📊',
  title,
  description,
  actionLabel,
  onAction,
  style,
}) => (
  <View style={[styles.emptyState, style]}>
    <Text style={styles.emptyIcon}>{icon}</Text>
    <Text style={styles.emptyTitle}>{title}</Text>
    {description && <Text style={styles.emptyDescription}>{description}</Text>}
    {actionLabel && onAction && (
      <TouchableOpacity style={styles.emptyAction} onPress={onAction}>
        <Text style={styles.emptyActionText}>{actionLabel}</Text>
      </TouchableOpacity>
    )}
  </View>
);

// ─── Skeleton Loader ──────────────────────────────────────────────────────────

export const SkeletonCard: React.FC<{ style?: ViewStyle }> = ({ style }) => (
  <View style={[styles.skeleton, style]}>
    <View style={styles.skeletonLine} />
    <View style={[styles.skeletonLine, { width: '60%', height: 32, marginTop: 8 }]} />
    <View style={[styles.skeletonLine, { width: '40%', height: 12, marginTop: 8 }]} />
  </View>
);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Button
  button: {
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
  },
  buttonText: {
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  buttonIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Input
  inputContainer: {
    marginBottom: Spacing[4],
  },
  inputLabel: {
    ...TextStyles.labelLarge,
    color: Colors.textPrimary,
    marginBottom: Spacing[1.5],
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: BorderRadius.lg,
    height: 52,
  },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15,
    paddingVertical: 0,
  },
  inputIconLeft: {
    paddingLeft: Spacing[3],
    paddingRight: Spacing[2],
  },
  inputIconRight: {
    paddingRight: Spacing[3],
    paddingLeft: Spacing[2],
  },
  inputError: {
    color: Colors.error,
    fontSize: 12,
    marginTop: Spacing[1],
    fontWeight: '500',
  },
  inputHelper: {
    color: Colors.textTertiary,
    fontSize: 12,
    marginTop: Spacing[1],
  },

  // Badge
  badge: {
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Divider
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing[4],
    gap: Spacing[3],
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    color: Colors.textTertiary,
    fontSize: 13,
    fontWeight: '500',
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing[3],
  },
  sectionTitle: {
    ...TextStyles.h3,
    color: Colors.textPrimary,
  },
  sectionAction: {
    color: Colors.primary[500],
    fontSize: 13,
    fontWeight: '600',
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    padding: Spacing[8],
    gap: Spacing[3],
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing[2],
  },
  emptyTitle: {
    ...TextStyles.h3,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  emptyDescription: {
    ...TextStyles.body,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 22,
  },
  emptyAction: {
    marginTop: Spacing[2],
    backgroundColor: Colors.primary[600],
    paddingHorizontal: Spacing[6],
    paddingVertical: Spacing[3],
    borderRadius: BorderRadius.xl,
  },
  emptyActionText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },

  // Skeleton
  skeleton: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
    ...Shadow.sm,
  },
  skeletonLine: {
    height: 16,
    backgroundColor: Colors.neutral[100],
    borderRadius: BorderRadius.sm,
    width: '100%',
  },
});
