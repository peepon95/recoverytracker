import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function SignIn() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email.';
    if (!password) e.password = 'Password is required.';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    if (mode === 'signup' && password !== confirmPassword) e.confirm = 'Passwords do not match.';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }

    setLoading(true);
    if (mode === 'signin') {
      const { error } = await signIn(email.trim().toLowerCase(), password);
      setLoading(false);
      if (error) Alert.alert('Error', error.message);
    } else {
      const { error, needsConfirmation } = await signUp(email.trim().toLowerCase(), password);
      setLoading(false);
      if (error) {
        Alert.alert('Error', error.message);
      } else if (needsConfirmation) {
        setAwaitingConfirmation(true);
      }
    }
  };

  const switchMode = () => {
    setMode(m => m === 'signin' ? 'signup' : 'signin');
    setErrors({});
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>
            <View style={styles.hero}>
              <View style={styles.iconCircle}>
                <Text style={styles.iconText}>💪</Text>
              </View>
              <Text style={styles.appName}>RecoveryTracker</Text>
              <Text style={styles.tagline}>Your daily recovery companion</Text>
            </View>

            {awaitingConfirmation ? (
              <View style={styles.form}>
                <Text style={styles.sentIcon}>📬</Text>
                <Text style={styles.heading}>Confirm your email</Text>
                <Text style={styles.sub}>
                  We sent a confirmation link to{'\n'}
                  <Text style={styles.emailHighlight}>{email}</Text>
                  {'\n\n'}Click the link in the email, then come back and sign in.
                </Text>
                <Button
                  label="Back to sign in"
                  onPress={() => { setAwaitingConfirmation(false); setMode('signin'); setPassword(''); setConfirmPassword(''); }}
                />
              </View>
            ) : (
            <View style={styles.form}>
              <Text style={styles.heading}>
                {mode === 'signin' ? 'Sign in' : 'Create account'}
              </Text>

              <Input
                label="Email address"
                placeholder="you@example.com"
                value={email}
                onChangeText={t => { setEmail(t); setErrors(e => ({ ...e, email: '' })); }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.email}
              />

              <Input
                label="Password"
                placeholder="••••••••"
                value={password}
                onChangeText={t => { setPassword(t); setErrors(e => ({ ...e, password: '' })); }}
                secureTextEntry
                error={errors.password}
              />

              {mode === 'signup' ? (
                <Input
                  label="Confirm password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChangeText={t => { setConfirmPassword(t); setErrors(e => ({ ...e, confirm: '' })); }}
                  secureTextEntry
                  error={errors.confirm}
                />
              ) : null}

              <Button
                label={mode === 'signin' ? 'Sign in' : 'Create account'}
                onPress={handleSubmit}
                loading={loading}
              />

              <TouchableOpacity onPress={switchMode} style={styles.switchRow}>
                <Text style={styles.switchText}>
                  {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
                  <Text style={styles.switchLink}>
                    {mode === 'signin' ? 'Sign up' : 'Sign in'}
                  </Text>
                </Text>
              </TouchableOpacity>
            </View>
            )}
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    gap: 32,
  },
  hero: { alignItems: 'center', gap: 8 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 40 },
  appName: { fontSize: 26, fontWeight: '800', color: Colors.text },
  tagline: { fontSize: 14, color: Colors.textSecondary },
  form: { gap: 16 },
  heading: { fontSize: 22, fontWeight: '700', color: Colors.text },
  switchRow: { alignItems: 'center', paddingTop: 4 },
  switchText: { fontSize: 14, color: Colors.textSecondary },
  switchLink: { color: Colors.primary, fontWeight: '600' },
  sentIcon: { fontSize: 40 },
  sub: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  emailHighlight: { color: Colors.primary, fontWeight: '600' },
});
