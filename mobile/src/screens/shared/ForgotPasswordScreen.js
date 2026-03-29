import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { palette, spacing } from '../../theme';

export default function ForgotPasswordScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Reset password</Text>
      <Text style={styles.copy}>We collect the email and hand off reset delivery to PHASE 2 messaging services.</Text>
      <TextInput placeholder="Registered email" style={styles.input} />
      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Send reset link</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
    backgroundColor: palette.canvas
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: palette.ink,
    marginBottom: spacing.sm
  },
  copy: {
    color: palette.slate,
    marginBottom: spacing.lg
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
    backgroundColor: palette.primary,
    borderRadius: 16,
    padding: spacing.md,
    alignItems: 'center'
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700'
  }
});

