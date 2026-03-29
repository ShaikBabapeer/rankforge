import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { palette, spacing } from '../../theme';

export default function LoginScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.brand}>RankForge</Text>
      <Text style={styles.heading}>Mobile-first exam prep</Text>
      <TextInput placeholder="Email" style={styles.input} />
      <TextInput placeholder="Password" secureTextEntry style={styles.input} />
      <Pressable style={styles.button} onPress={() => navigation.replace('MainTabs')}>
        <Text style={styles.buttonText}>Login</Text>
      </Pressable>
      <Pressable onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>Create student account</Text>
      </Pressable>
      <Pressable onPress={() => navigation.navigate('ForgotPassword')}>
        <Text style={styles.link}>Forgot password</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: palette.canvas
  },
  brand: {
    fontSize: 32,
    fontWeight: '800',
    color: palette.primary
  },
  heading: {
    fontSize: 18,
    color: palette.ink,
    marginBottom: spacing.xl
  },
  input: {
    backgroundColor: palette.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
    marginBottom: spacing.sm
  },
  button: {
    marginTop: spacing.sm,
    backgroundColor: palette.primary,
    borderRadius: 16,
    padding: spacing.md,
    alignItems: 'center'
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700'
  },
  link: {
    marginTop: spacing.sm,
    color: palette.accent,
    textAlign: 'center'
  }
});

