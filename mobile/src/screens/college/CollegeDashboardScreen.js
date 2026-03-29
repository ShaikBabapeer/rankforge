import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import StatCard from '../../components/StatCard';
import { palette, spacing } from '../../theme';

export default function CollegeDashboardScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>College Admin</Text>
        <Text style={styles.title}>Manage student onboarding, participation, and performance snapshots.</Text>
      </View>
      <StatCard title="Total Students" value="1,280" tone="primary" />
      <StatCard title="Test Participation" value="74%" tone="accent" />
      <StatCard title="Performance Reports" value="83.2%" tone="success" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.canvas
  },
  content: {
    padding: spacing.md
  },
  hero: {
    backgroundColor: palette.accent,
    borderRadius: 28,
    padding: spacing.lg,
    marginBottom: spacing.md
  },
  kicker: {
    color: '#CCFBF1',
    fontWeight: '700',
    marginBottom: spacing.xs
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 30
  }
});

