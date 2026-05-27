import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, BorderRadius, Spacing, Shadow, TextStyles } from '../../theme';
import { useAuthStore, useReminderStore, useAppStore } from '../../store';
import { authService } from '../../firebase/auth';
import { applyReminderSettings } from '../../notifications';
import { authenticateWithBiometrics, isBiometricAvailable } from '../../services/security';

// ─── Settings Screen ──────────────────────────────────────────────────────────

export default function SettingsScreen() {
  const router = useRouter();
  const { user, biometricEnabled, setBiometricEnabled, logout } = useAuthStore();
  const { settings, updateSettings } = useReminderStore();
  const { isDarkMode, toggleDarkMode } = useAppStore();

  const [biometricAvailable, setBiometricAvailable] = React.useState(false);

  React.useEffect(() => {
    isBiometricAvailable().then(setBiometricAvailable);
  }, []);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await authService.logout();
          logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      const success = await authenticateWithBiometrics('Verify your identity to enable biometric login');
      if (success) {
        setBiometricEnabled(true);
      }
    } else {
      setBiometricEnabled(false);
    }
  };

  const handleReminderToggle = async (key: keyof typeof settings, value: boolean) => {
    updateSettings({ [key]: value });
    await applyReminderSettings({ ...settings, [key]: value }).catch(console.warn);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={[styles.section, Shadow.sm]}>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(user?.displayName || 'U')[0].toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.displayName}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              {user?.diabetesType && (
                <Text style={styles.profileType}>
                  {user.diabetesType.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())} Diabetes
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Appearance */}
        <SectionLabel title="Appearance" />
        <View style={[styles.section, Shadow.sm]}>
          <SettingRow
            icon="🌙"
            title="Dark Mode"
            subtitle="Switch to dark theme"
            right={<Switch value={isDarkMode} onValueChange={toggleDarkMode} trackColor={{ true: Colors.primary[600] }} />}
          />
        </View>

        {/* Security */}
        <SectionLabel title="Security" />
        <View style={[styles.section, Shadow.sm]}>
          {biometricAvailable && (
            <SettingRow
              icon="👆"
              title="Biometric Login"
              subtitle="Use fingerprint or Face ID"
              right={<Switch value={biometricEnabled} onValueChange={handleBiometricToggle} trackColor={{ true: Colors.primary[600] }} />}
              border
            />
          )}
          <SettingRow
            icon="🔒"
            title="Change Password"
            subtitle="Update your password"
            onPress={() => router.push('/(auth)/forgot-password')}
            chevron
          />
        </View>

        {/* Notifications */}
        <SectionLabel title="Reminders" />
        <View style={[styles.section, Shadow.sm]}>
          <SettingRow
            icon="🩸"
            title="Glucose Reminders"
            subtitle={`Every ${settings.glucoseIntervalHours} hours`}
            right={
              <Switch
                value={settings.glucoseReminders}
                onValueChange={(v) => handleReminderToggle('glucoseReminders', v)}
                trackColor={{ true: Colors.primary[600] }}
              />
            }
            border
          />
          <SettingRow
            icon="💉"
            title="Insulin Reminders"
            subtitle="Morning & evening"
            right={
              <Switch
                value={settings.insulinReminders}
                onValueChange={(v) => handleReminderToggle('insulinReminders', v)}
                trackColor={{ true: Colors.primary[600] }}
              />
            }
            border
          />
          <SettingRow
            icon="💧"
            title="Water Reminders"
            subtitle={`Every ${settings.waterIntervalHours} hours`}
            right={
              <Switch
                value={settings.waterReminders}
                onValueChange={(v) => handleReminderToggle('waterReminders', v)}
                trackColor={{ true: Colors.primary[600] }}
              />
            }
          />
        </View>

        {/* Health Profile */}
        <SectionLabel title="Health Profile" />
        <View style={[styles.section, Shadow.sm]}>
          <SettingRow
            icon="🎯"
            title="Target Glucose Range"
            subtitle={`${user?.targetGlucoseMin || 70} – ${user?.targetGlucoseMax || 180} mg/dL`}
            chevron
          />
          <SettingRow
            icon="👨‍⚕️"
            title="Doctor Information"
            subtitle={user?.doctorName || 'Not set'}
            chevron
            border
          />
        </View>

        {/* Data */}
        <SectionLabel title="Data" />
        <View style={[styles.section, Shadow.sm]}>
          <SettingRow icon="☁️" title="Sync to Cloud" subtitle="Last synced: Just now" chevron border />
          <SettingRow icon="📤" title="Export All Data" subtitle="CSV export of all records" chevron border />
          <SettingRow
            icon="🗑️"
            title="Clear Local Data"
            subtitle="Remove offline data cache"
            onPress={() => Alert.alert('Clear Data', 'This will clear locally cached data. Cloud data is safe.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Clear', style: 'destructive', onPress: () => {} },
            ])}
            danger
          />
        </View>

        {/* About */}
        <SectionLabel title="About" />
        <View style={[styles.section, Shadow.sm]}>
          <SettingRow icon="ℹ️" title="App Version" subtitle="1.0.0" border />
          <SettingRow icon="📄" title="Privacy Policy" chevron border />
          <SettingRow icon="📋" title="Terms of Service" chevron />
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={[styles.signOutBtn, Shadow.md]} onPress={handleLogout}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const SectionLabel: React.FC<{ title: string }> = ({ title }) => (
  <Text style={styles.sectionLabel}>{title}</Text>
);

const SettingRow: React.FC<{
  icon: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  chevron?: boolean;
  border?: boolean;
  onPress?: () => void;
  danger?: boolean;
}> = ({ icon, title, subtitle, right, chevron, border, onPress, danger }) => (
  <TouchableOpacity
    style={[styles.row, border && styles.rowBorder]}
    onPress={onPress}
    disabled={!onPress && !chevron}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={styles.rowIcon}>
      <Text style={styles.rowEmoji}>{icon}</Text>
    </View>
    <View style={styles.rowContent}>
      <Text style={[styles.rowTitle, danger && { color: Colors.error }]}>{title}</Text>
      {subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
    </View>
    {right || (chevron && <Text style={styles.chevron}>›</Text>)}
  </TouchableOpacity>
);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing[4], paddingTop: Spacing[2] },
  title: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5 },
  scroll: { flex: 1, paddingHorizontal: Spacing[4] },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
    padding: Spacing[4],
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary[600],
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#fff' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  profileEmail: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  profileType: { fontSize: 12, color: Colors.primary[600], fontWeight: '600', marginTop: 4 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: Spacing[4],
    marginBottom: Spacing[2],
    paddingHorizontal: Spacing[1],
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing[2],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[3],
    gap: Spacing[3],
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowEmoji: { fontSize: 18 },
  rowContent: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  rowSubtitle: { fontSize: 12, color: Colors.textTertiary, marginTop: 2 },
  chevron: { fontSize: 22, color: Colors.textTertiary, fontWeight: '300' },
  signOutBtn: {
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.xl,
    padding: Spacing[4],
    alignItems: 'center',
    marginTop: Spacing[4],
    borderWidth: 1.5,
    borderColor: Colors.error + '40',
  },
  signOutText: { color: Colors.error, fontSize: 16, fontWeight: '700' },
});
