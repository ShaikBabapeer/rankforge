import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { palette, spacing } from '../../theme';

export default function RegisterScreen({ navigation }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Student Registration</Text>
      <TextInput placeholder="Full name" style={styles.input} />
      <TextInput placeholder="Email" style={styles.input} />
      <TextInput placeholder="Password" secureTextEntry style={styles.input} />
      <TextInput placeholder="College code" style={styles.input} />
      <Pressable style={styles.button} onPress={() => navigation.replace('MainTabs')}>
        <Text style={styles.buttonText}>Register</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    backgroundColor: palette.canvas,
    flexGrow: 1,
    justifyContent: 'center'
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: palette.ink,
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
    backgroundColor: palette.accent,
    borderRadius: 16,
    padding: spacing.md,
    alignItems: 'center'
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700'
  }
});

