import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { palette, spacing } from '../../theme';

export default function ResultScreen({ route }) {
  const params = route?.params || {};
  const autoSubmitted = Boolean(params.autoSubmitted);
  const scorePercentage = params.scorePercentage ?? 82;
  const correctAnswers = params.correctAnswers ?? 8;
  const wrongAnswers = params.wrongAnswers ?? 1;
  const unanswered = params.unanswered ?? 1;
  const breakdown = Array.isArray(params.breakdown) ? params.breakdown : [];

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <Text style={[styles.score, autoSubmitted && styles.scoreWarning]}>{scorePercentage}%</Text>
        <Text style={styles.heading}>{autoSubmitted ? 'Auto-submitted' : 'Great momentum'}</Text>
        <Text style={styles.meta}>Correct: {correctAnswers} • Wrong: {wrongAnswers} • Unanswered: {unanswered}</Text>
        <Text style={styles.note}>
          {autoSubmitted
            ? `Reason: ${params.reason || 'security event'}`
            : 'Submission completed inside secure mode.'}
        </Text>
        {breakdown.length ? (
          <View style={styles.breakdown}>
            {breakdown.map((section) => (
              <Text key={section.title} style={styles.breakdownText}>
                {section.title}: {section.correctAnswers}/{section.totalQuestions}
              </Text>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.canvas,
    justifyContent: 'center',
    padding: spacing.lg
  },
  card: {
    backgroundColor: palette.card,
    borderRadius: 28,
    padding: spacing.xl,
    alignItems: 'center'
  },
  score: {
    fontSize: 48,
    fontWeight: '800',
    color: palette.success
  },
  scoreWarning: {
    color: palette.warning
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: palette.ink,
    marginTop: spacing.sm
  },
  meta: {
    color: palette.slate,
    marginTop: spacing.sm
  },
  note: {
    color: palette.slate,
    marginTop: spacing.md,
    textAlign: 'center'
  },
  breakdown: {
    marginTop: spacing.md
  },
  breakdownText: {
    color: palette.ink,
    textAlign: 'center',
    marginBottom: spacing.xs
  }
});
