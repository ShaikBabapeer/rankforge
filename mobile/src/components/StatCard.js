import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { palette, spacing } from '../theme';

export default function StatCard({ title, value, tone = 'primary' }) {
  return (
    <View style={[styles.card, { borderLeftColor: palette[tone] || palette.primary }]}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.card,
    borderRadius: 22,
    borderLeftWidth: 5,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3
  },
  value: {
    color: palette.ink,
    fontSize: 24,
    fontWeight: '700'
  },
  title: {
    marginTop: spacing.xs,
    color: palette.slate,
    fontSize: 14
  }
});
