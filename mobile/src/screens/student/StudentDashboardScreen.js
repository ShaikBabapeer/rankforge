import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import StatCard from '../../components/StatCard';
import { palette, spacing } from '../../theme';

export default function StudentDashboardScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>EAMCET First Priority</Text>
        <Text style={styles.title}>Track today, improve weekly, peak for mocks, and watch your rank rise.</Text>
      </View>
      <StatCard title="Daily Test" value="1 Live" tone="primary" />
      <StatCard title="Weekly Test" value="2 Queued" tone="accent" />
      <StatCard title="Mock Tests" value="5 Ready" tone="success" />
      <StatCard title="Performance Summary" value="82.4%" tone="warning" />
      <View style={styles.highlight}>
        <Text style={styles.highlightTitle}>Phase 3 Active</Text>
        <Text style={styles.highlightCopy}>
          Daily and weekly drills are now scheduled, mock exams support section navigation, and analytics track weak chapters and rank.
        </Text>
      </View>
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
    backgroundColor: palette.ink,
    borderRadius: 28,
    padding: spacing.lg,
    marginBottom: spacing.md
  },
  kicker: {
    color: '#FDBA74',
    fontWeight: '700',
    marginBottom: spacing.xs
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 30
  },
  highlight: {
    backgroundColor: '#FFF7ED',
    borderRadius: 22,
    padding: spacing.lg,
    marginTop: spacing.sm
  },
  highlightTitle: {
    color: palette.primary,
    fontWeight: '700',
    marginBottom: spacing.xs
  },
  highlightCopy: {
    color: palette.slate,
    lineHeight: 22
  }
});
