import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Colors, BorderRadius, Spacing, Shadow, TextStyles } from '../../src/theme';
import { Button, Input } from '../../src/components/ui';
import { authService } from '../../src/firebase/auth';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
});
type Form = z.infer<typeof schema>;

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: Form) => {
    setLoading(true);
    try {
      await authService.sendPasswordReset(data.email);
      setSent(true);
    } catch {
      Alert.alert('Error', 'Failed to send reset email. Check the email address and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🔑</Text>
        </View>

        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.subtitle}>
          Enter your email and we'll send you a link to reset your password.
        </Text>

        {sent ? (
          <View style={[styles.successCard, Shadow.md]}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successTitle}>Email Sent!</Text>
            <Text style={styles.successText}>
              Check your inbox for a password reset link. It may take a few minutes.
            </Text>
            <Button title="Back to Login" onPress={() => router.replace('/(auth)/login')} style={{ marginTop: Spacing[4] }} />
          </View>
        ) : (
          <View style={[styles.card, Shadow.lg]}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Email Address"
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  error={errors.email?.message}
                  leftIcon={<Text style={{ fontSize: 16 }}>✉️</Text>}
                />
              )}
            />
            <Button title="Send Reset Link" onPress={handleSubmit(onSubmit)} loading={loading} size="lg" />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flexGrow: 1, padding: Spacing[5], paddingTop: Spacing[10] },
  back: { marginBottom: Spacing[6] },
  backText: { fontSize: 16, color: Colors.primary[600], fontWeight: '600' },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius['2xl'],
    backgroundColor: Colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: Spacing[4],
    ...Shadow.blue,
  },
  icon: { fontSize: 36 },
  title: { ...TextStyles.displayMedium, color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing[2] },
  subtitle: { color: Colors.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: Spacing[6] },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius['2xl'], padding: Spacing[6] },
  successCard: {
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius['2xl'],
    padding: Spacing[6],
    alignItems: 'center',
  },
  successIcon: { fontSize: 48, marginBottom: Spacing[3] },
  successTitle: { ...TextStyles.h2, color: Colors.textPrimary, marginBottom: Spacing[2] },
  successText: { color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, fontSize: 14 },
});
