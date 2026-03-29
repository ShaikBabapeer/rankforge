import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import StatCard from '../../components/StatCard';
import { palette, spacing } from '../../theme';

export default function SuperAdminDashboardScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Super Admin</Text>
        <Text style={styles.title}>Watch college growth, system activity, and global readiness.</Text>
      </View>
      <StatCard title="Total Colleges" value="42" tone="primary" />
      <StatCard title="Active Students" value="12,480" tone="accent" />
      <StatCard title="System Statistics" value="1,820 Tests" tone="warning" />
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
    color: '#FCD34D',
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

