import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { palette, spacing } from '../../theme';

const groups = [
  {
    title: 'Daily Tests',
    items: [
      { id: 1, screen: 'ChapterTest', title: 'EAMCET Daily Drill', meta: '25 min • 12 questions • Auto-generated' }
    ]
  },
  {
    title: 'Weekly Tests',
    items: [
      { id: 2, screen: 'ChapterTest', title: 'Weekly Accuracy Builder', meta: '90 min • 45 questions • Mixed chapters' }
    ]
  },
  {
    title: 'Mock Tests',
    items: [
      { id: 3, screen: 'MockTest', title: 'Grand Mock Simulation', meta: '180 min • Section navigation • Mark for review' }
    ]
  },
  {
    title: 'Chapter Tests',
    items: [
      { id: 4, screen: 'ChapterTest', title: 'Physics: Kinematics', meta: '30 min • 10 questions • Strict mode' },
      { id: 5, screen: 'ChapterTest', title: 'Chemistry: Atomic Structure', meta: '25 min • 10 questions • Strict mode' }
    ]
  }
];

export default function TestsListScreen({ navigation }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Test Center</Text>
      {groups.map((group) => (
        <View key={group.title} style={styles.group}>
          <Text style={styles.groupTitle}>{group.title}</Text>
          {group.items.map((test) => (
            <Pressable key={test.id} style={styles.card} onPress={() => navigation.navigate(test.screen)}>
              <Text style={styles.title}>{test.title}</Text>
              <Text style={styles.meta}>{test.meta}</Text>
            </Pressable>
          ))}
        </View>
      ))}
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
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: palette.ink,
    marginBottom: spacing.md
  },
  group: {
    marginBottom: spacing.lg
  },
  groupTitle: {
    color: palette.slate,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1
  },
  card: {
    backgroundColor: palette.card,
    borderRadius: 22,
    padding: spacing.md,
    marginBottom: spacing.sm
  },
  title: {
    color: palette.ink,
    fontWeight: '700'
  },
  meta: {
    color: palette.slate,
    marginTop: spacing.xs
  }
});
