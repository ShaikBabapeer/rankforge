import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import StatCard from '../../components/StatCard';
import { palette, spacing } from '../../theme';

const weakChapters = [
  { name: 'Electrostatics', accuracy: '58%' },
  { name: 'Organic Reaction Basics', accuracy: '61%' },
  { name: 'Permutation and Combination', accuracy: '65%' }
];

const leaderboard = [
  { rank: 1, name: 'Sneha Varma', score: '91.4%' },
  { rank: 2, name: 'Akhil Reddy', score: '88.7%' },
  { rank: 3, name: 'Rahul Teja', score: '86.9%' }
];

export default function PerformanceAnalyticsScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Performance Analytics</Text>
        <Text style={styles.title}>Know your score trend, accuracy, rank, and weakest chapters at a glance.</Text>
      </View>

      <StatCard title="Average Score" value="84.6%" tone="primary" />
      <StatCard title="Accuracy" value="79.8%" tone="accent" />
      <StatCard title="Average Time" value="42 min" tone="warning" />
      <StatCard title="Current Rank" value="#12" tone="success" />

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Weak Chapters</Text>
        {weakChapters.map((chapter) => (
          <View style={styles.row} key={chapter.name}>
            <Text style={styles.rowLabel}>{chapter.name}</Text>
            <Text style={styles.rowValue}>{chapter.accuracy}</Text>
          </View>
        ))}
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Leaderboard</Text>
        {leaderboard.map((student) => (
          <View style={styles.row} key={student.rank}>
            <Text style={styles.rowLabel}>
              #{student.rank} {student.name}
            </Text>
            <Text style={styles.rowValue}>{student.score}</Text>
          </View>
        ))}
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
    fontSize: 23,
    lineHeight: 30,
    fontWeight: '700'
  },
  panel: {
    backgroundColor: palette.card,
    borderRadius: 24,
    padding: spacing.lg,
    marginBottom: spacing.md
  },
  panelTitle: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.sm
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.border
  },
  rowLabel: {
    color: palette.ink,
    maxWidth: '70%'
  },
  rowValue: {
    color: palette.primary,
    fontWeight: '700'
  }
});
