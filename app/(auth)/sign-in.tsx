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
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function SignIn() {
  const { signInWithMagicLink } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!email.trim()) { Alert.alert('Enter your email'); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { Alert.alert('Enter a valid email'); return; }

    setLoading(true);
    const { error } = await signInWithMagicLink(email.trim().toLowerCase());
    setLoading(false);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setSent(true);
    }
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

            {!sent ? (
              <View style={styles.form}>
                <Text style={styles.heading}>Sign in</Text>
                <Text style={styles.sub}>
                  We'll send a magic link to your email — no password needed.
                </Text>
                <Input
                  label="Email address"
                  placeholder="you@example.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Button label="Send Magic Link" onPress={handleSend} loading={loading} />
              </View>
            ) : (
              <View style={styles.form}>
                <Text style={styles.sentIcon}>📬</Text>
                <Text style={styles.heading}>Check your email</Text>
                <Text style={styles.sub}>
                  We sent a magic link to{'\n'}
                  <Text style={styles.emailHighlight}>{email}</Text>
                  {'\n\n'}Tap the link to sign in. You can close this screen.
                </Text>
                <Button
                  label="Use a different email"
                  variant="ghost"
                  onPress={() => setSent(false)}
                />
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
  sub: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  emailHighlight: { color: Colors.primary, fontWeight: '600' },
  sentIcon: { fontSize: 40 },
});
