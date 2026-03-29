import React, { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { palette, spacing } from '../../theme';

const MAX_WARNINGS = 3;
const EXAM_DURATION_SECONDS = 30 * 60;
const DISPLAY_KEYS = ['A', 'B', 'C', 'D'];

const QUESTION_BANK = [
  {
    id: 1,
    questionText: 'Which quantity has SI unit m/s^2?',
    options: {
      A: 'Velocity',
      B: 'Acceleration',
      C: 'Momentum',
      D: 'Force'
    },
    correctKey: 'B'
  },
  {
    id: 2,
    questionText: 'The value of sin 90 degrees is:',
    options: {
      A: '0',
      B: '1/2',
      C: '1',
      D: 'root 2'
    },
    correctKey: 'C'
  },
  {
    id: 3,
    questionText: 'Which branch of chemistry studies carbon compounds?',
    options: {
      A: 'Organic chemistry',
      B: 'Inorganic chemistry',
      C: 'Physical chemistry',
      D: 'Analytical chemistry'
    },
    correctKey: 'A'
  }
];

function shuffle(items) {
  const next = [...items];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }

  return next;
}

function buildSession() {
  return shuffle(QUESTION_BANK).map((question, index) => {
    const options = shuffle(
      DISPLAY_KEYS.map((key) => ({
        originalKey: key,
        value: question.options[key]
      }))
    ).map((option, optionIndex) => ({
      key: DISPLAY_KEYS[optionIndex],
      value: option.value,
      originalKey: option.originalKey
    }));

    return {
      id: question.id,
      serial: index + 1,
      questionText: question.questionText,
      correctKey: options.find((option) => option.originalKey === question.correctKey)?.key,
      options
    };
  });
}

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export default function ChapterTestScreen({ navigation }) {
  const [session] = useState(() => buildSession());
  const [activeIndex, setActiveIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [warningCount, setWarningCount] = useState(0);
  const [securityMessage, setSecurityMessage] = useState('Secure mode active. Leaving the app three times will auto-submit the test.');
  const appStateRef = useRef(AppState.currentState);
  const answersRef = useRef({});
  const warningCountRef = useRef(0);
  const submittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    warningCountRef.current = warningCount;
  }, [warningCount]);

  const submitExam = (reason, finalWarningCount = warningCountRef.current) => {
    if (submittedRef.current) {
      return;
    }

    submittedRef.current = true;

    const totalQuestions = session.length;
    const attempted = Object.keys(answersRef.current).length;
    const correctAnswers = session.reduce((total, question) => {
      return answersRef.current[question.id] === question.correctKey ? total + 1 : total;
    }, 0);
    const wrongAnswers = Math.max(attempted - correctAnswers, 0);
    const unanswered = Math.max(totalQuestions - attempted, 0);
    const scorePercentage = totalQuestions ? Number(((correctAnswers / totalQuestions) * 100).toFixed(2)) : 0;

    navigation.replace('Result', {
      autoSubmitted: reason !== 'manual_submit',
      reason,
      warningCount: finalWarningCount,
      totalQuestions,
      correctAnswers,
      wrongAnswers,
      unanswered,
      scorePercentage
    });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          clearInterval(interval);
          submitExam('timer_expired');
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const previousState = appStateRef.current;

      if (previousState === 'active' && nextState !== 'active' && !submittedRef.current) {
        setWarningCount((current) => {
          const next = current + 1;

          if (next >= MAX_WARNINGS) {
            submitExam('tab_limit', next);
          } else if (next === 2) {
            setSecurityMessage('Final warning. One more app switch will auto-submit the test.');
          } else {
            setSecurityMessage('Warning 1 of 3. App switch detected.');
          }

          return next;
        });
      }

      appStateRef.current = nextState;
    });

    return () => subscription.remove();
  }, []);

  const activeQuestion = session[activeIndex];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.warningBanner}>
        <Text style={styles.warningText}>{securityMessage}</Text>
      </View>
      <View style={styles.timerStrip}>
        <Text style={styles.timer}>{formatTime(secondsLeft)} left</Text>
        <Text style={styles.progress}>Warnings {warningCount}/{MAX_WARNINGS}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.progress}>
          Question {activeQuestion.serial}/{session.length}
        </Text>
        <Text style={styles.question}>{activeQuestion.questionText}</Text>
        {activeQuestion.options.map((option) => (
          <Pressable
            key={`${activeQuestion.id}-${option.key}`}
            onPress={() =>
              setAnswers((current) => ({
                ...current,
                [activeQuestion.id]: option.key
              }))
            }
            style={[styles.option, answers[activeQuestion.id] === option.key && styles.optionActive]}
          >
            <Text style={[styles.optionText, answers[activeQuestion.id] === option.key && styles.optionTextActive]}>
              {option.key}. {option.value}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.jumpRow}>
        {session.map((question, index) => (
          <Pressable
            key={question.id}
            onPress={() => setActiveIndex(index)}
            style={[styles.jumpPill, activeIndex === index && styles.jumpPillActive]}
          >
            <Text style={[styles.jumpPillText, activeIndex === index && styles.jumpPillTextActive]}>
              {index + 1}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.actions}>
        <Pressable style={styles.secondaryAction} onPress={() => setActiveIndex((current) => Math.max(current - 1, 0))}>
          <Text style={styles.secondaryText}>Previous</Text>
        </Pressable>
        <Pressable style={styles.secondaryAction} onPress={() => setActiveIndex((current) => Math.min(current + 1, session.length - 1))}>
          <Text style={styles.secondaryText}>Next</Text>
        </Pressable>
      </View>
      <Pressable style={styles.submit} onPress={() => submitExam('manual_submit')}>
        <Text style={styles.submitText}>Submit test</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.canvas
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl
  },
  warningBanner: {
    backgroundColor: '#FFF7ED',
    borderRadius: 18,
    padding: spacing.md
  },
  warningText: {
    color: palette.warning,
    fontWeight: '600'
  },
  timerStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md
  },
  timer: {
    color: palette.primary,
    fontWeight: '700'
  },
  progress: {
    color: palette.slate
  },
  card: {
    backgroundColor: palette.card,
    borderRadius: 24,
    padding: spacing.lg,
    marginBottom: spacing.md
  },
  question: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: spacing.md
  },
  option: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.sm
  },
  optionActive: {
    backgroundColor: '#FFF7ED',
    borderColor: palette.primary
  },
  optionText: {
    color: palette.ink
  },
  optionTextActive: {
    color: palette.primary,
    fontWeight: '700'
  },
  jumpRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.md
  },
  jumpPill: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E2E8F0',
    marginRight: spacing.xs,
    marginBottom: spacing.xs
  },
  jumpPillActive: {
    backgroundColor: palette.accent
  },
  jumpPillText: {
    color: palette.ink,
    fontWeight: '700'
  },
  jumpPillTextActive: {
    color: '#fff'
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md
  },
  secondaryAction: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    borderRadius: 18,
    padding: spacing.md,
    alignItems: 'center'
  },
  secondaryText: {
    color: palette.ink,
    fontWeight: '700'
  },
  submit: {
    backgroundColor: palette.accent,
    borderRadius: 18,
    padding: spacing.md,
    alignItems: 'center'
  },
  submitText: {
    color: '#fff',
    fontWeight: '700'
  }
});
